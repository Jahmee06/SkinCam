"""Builds the Flask app. Start reading here: every other file is plugged in below."""
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from pymongo import MongoClient
from werkzeug.exceptions import HTTPException

from . import auth, db, doctors, scans

FRONTEND = Path(os.environ.get("FRONTEND_DIST", Path(__file__).parents[2] / "frontend" / "dist"))


def create_app(database=None):
    load_dotenv()
    app = Flask(__name__, static_folder=None)
    app.logger.setLevel(logging.INFO)

    secret = os.environ.get("FLASK_SECRET_KEY")
    if not secret:
        # Failing at startup beats running with a guessable key that lets anyone forge a login.
        raise RuntimeError("FLASK_SECRET_KEY is not set. See .env.example.")

    app.config.update(
        SECRET_KEY=secret,
        MAX_CONTENT_LENGTH=10 * 1024 * 1024,
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.environ.get("COOKIE_SECURE", "true").lower() == "true",
        DAILY_SCAN_LIMIT=int(os.environ.get("DAILY_SCAN_LIMIT", "200")),
    )

    if database is None:
        uri = os.environ.get("MONGODB_URI")
        if not uri:
            raise RuntimeError("MONGODB_URI is not set. See .env.example.")
        client = MongoClient(uri, serverSelectionTimeoutMS=8000, tz_aware=True)
        database = client[os.environ.get("MONGODB_DB", "skincam")]
    db.init(app, database)

    app.register_blueprint(auth.bp)
    app.register_blueprint(scans.bp)
    app.register_blueprint(doctors.bp)

    @app.before_request
    def require_app_header():
        """Other websites cannot add this header, so they cannot act as a signed-in user (CSRF)."""
        if request.path.startswith("/api/") and request.method not in ("GET", "HEAD", "OPTIONS"):
            if request.headers.get("X-SkinCam") != "1":
                return jsonify(error="This request did not come from the SkinCam site."), 403

    @app.after_request
    def security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "same-origin"
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(Exception)
    def api_errors(error):
        status = error.code if isinstance(error, HTTPException) else 500
        if status == 413:
            return jsonify(error="That photo is over 10 MB. Choose a smaller one."), 413
        if status == 500:
            app.logger.exception("Unhandled error on %s", request.path)
            return jsonify(error="Something broke on our side. Try again in a minute."), 500
        return jsonify(error=getattr(error, "description", "Request failed.")), status

    @app.get("/api/health")
    def health():
        database.command("ping")
        return jsonify(ok=True)

    @app.get("/")
    @app.get("/<path:path>")
    def frontend(path="index.html"):
        """Serve React's built files. Unknown paths get index.html so React can route them."""
        if path.startswith("api/"):
            return jsonify(error="Not found."), 404
        if (FRONTEND / path).is_file():
            return send_from_directory(FRONTEND, path)
        return send_from_directory(FRONTEND, "index.html")

    return app
