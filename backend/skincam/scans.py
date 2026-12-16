"""Create, read and delete scans. Photos are analyzed in memory and never saved."""
from datetime import timedelta

from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, current_app, jsonify, request

from . import analysis, auth, db

bp = Blueprint("scans", __name__, url_prefix="/api/scans")

SYMPTOMS = {"Itching", "Redness", "Dry or flaky", "Swelling", "Blisters", "Burning", "Pain",
            "Oozing", "Color change"}
AREAS = {"Face", "Scalp", "Neck", "Arms", "Hands", "Torso", "Back", "Legs", "Feet"}
DURATIONS = {"Days", "Weeks", "Months", "Years"}


def public(scan):
    return {
        "id": str(scan["_id"]),
        "created_at": scan["created_at"].isoformat(),
        "saved": "user_id" in scan,
        "details": scan["details"],
        "report": scan["report"],
    }


def find(scan_id):
    """Look up by id AND owner, so guessing another person's scan id returns nothing."""
    try:
        return db.get().scans.find_one({"_id": ObjectId(scan_id), **auth.owner()})
    except InvalidId:
        return None


@bp.post("")
def create():
    photo = request.files.get("photo")
    if not photo:
        return jsonify(error="Add a photo first."), 400
    owner = auth.owner()
    try:
        jpeg = analysis.prepare(photo.read())
    except analysis.BadPhoto as error:
        return jsonify(error=str(error)), 400

    # Each scan costs money, so cap it per person and for the whole site per day.
    if not db.allow(f"scan:{next(iter(owner.values()))}", 10, 3600):
        return jsonify(error="You've reached 10 scans this hour. Try again later."), 429
    if not db.allow("scan:everyone", current_app.config["DAILY_SCAN_LIMIT"], 86400):
        return jsonify(error="SkinCam has reached today's scan limit. Try again tomorrow."), 429

    # Only known choices are kept, so nobody can slip their own instructions into the prompt.
    details = {
        "symptoms": ", ".join(s for s in request.form.getlist("symptoms") if s in SYMPTOMS),
        "area": ", ".join(a for a in request.form.getlist("area") if a in AREAS),
        "duration": next((d for d in request.form.getlist("duration") if d in DURATIONS), ""),
    }
    try:
        report = analysis.analyze(jpeg, details)
    except analysis.AnalysisFailed as error:
        current_app.logger.error("Analysis failed: %s", error)
        return jsonify(error="The analysis didn't finish. Your photo wasn't saved. Try again."), 502

    scan = {**owner, "created_at": db.now(), "details": details, "report": report}
    if "guest_id" in scan:
        scan["expires_at"] = db.now() + timedelta(hours=24)
    if report["status"] != "ok":
        return jsonify(scan={"id": None, "report": report}), 200
    scan["_id"] = db.get().scans.insert_one(scan).inserted_id
    return jsonify(scan=public(scan)), 201


@bp.get("")
def history():
    if not auth.current_user():
        return jsonify(error="Log in to see your history."), 401
    rows = db.get().scans.find(auth.owner()).sort("created_at", -1).limit(100)
    return jsonify(scans=[public(row) for row in rows])


@bp.get("/<scan_id>")
def read(scan_id):
    scan = find(scan_id)
    return jsonify(scan=public(scan)) if scan else (jsonify(error="We can't find that scan."), 404)


@bp.delete("/<scan_id>")
def delete(scan_id):
    scan = find(scan_id)
    if not scan:
        return jsonify(error="We can't find that scan."), 404
    db.get().scans.delete_one({"_id": scan["_id"]})
    return jsonify(ok=True)
