"""Accounts. The session is a signed cookie holding only an id."""
import re
import secrets

from bson import ObjectId
from flask import Blueprint, jsonify, request, session
from pymongo.errors import DuplicateKeyError
from werkzeug.security import check_password_hash, generate_password_hash

from . import db

bp = Blueprint("auth", __name__, url_prefix="/api/auth")
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
# Checked when the email is unknown, so response time does not reveal which emails have accounts.
DUMMY_HASH = generate_password_hash(secrets.token_hex(16))


def current_user():
    user_id = session.get("user_id")
    return db.get().users.find_one({"_id": ObjectId(user_id)}) if user_id else None


def owner():
    """Filter matching the scans this visitor may see: their account's, or this guest browser's."""
    user = current_user()
    if user:
        return {"user_id": user["_id"]}
    if "guest_id" not in session:
        session["guest_id"] = secrets.token_urlsafe(24)
    return {"guest_id": session["guest_id"]}


def sign_in(user):
    guest_id = session.get("guest_id")
    session.clear()
    session["user_id"] = str(user["_id"])
    session.permanent = True
    if guest_id:  # Scans taken before signing in move to the account and stop expiring.
        db.get().scans.update_many(
            {"guest_id": guest_id},
            {"$set": {"user_id": user["_id"]}, "$unset": {"guest_id": "", "expires_at": ""}},
        )


def public(user):
    return {"first_name": user["first_name"], "email": user["email"]} if user else None


def fields():
    data = request.get_json(silent=True)
    data = data if isinstance(data, dict) else {}
    # str() matters: a JSON object here could otherwise become a MongoDB query operator.
    return (
        str(data.get("first_name") or "").strip()[:60],
        str(data.get("email") or "").strip().lower()[:250],
        str(data.get("password") or "")[:200],
    )


@bp.get("/me")
def me():
    return jsonify(user=public(current_user()))


@bp.post("/register")
def register():
    first_name, email, password = fields()
    if not first_name:
        return jsonify(error="Enter your first name."), 400
    if not EMAIL.match(email):
        return jsonify(error="Enter a full email address, like you@example.com."), 400
    if len(password) < 8:
        return jsonify(error="Use a password with at least 8 characters."), 400
    user = {
        "first_name": first_name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "created_at": db.now(),
    }
    try:
        user["_id"] = db.get().users.insert_one(user).inserted_id
    except DuplicateKeyError:
        return jsonify(error="That email already has an account. Log in instead."), 409
    sign_in(user)
    return jsonify(user=public(user)), 201


@bp.post("/login")
def login():
    _, email, password = fields()
    if not db.allow(f"login:{email}", 10, 900):
        return jsonify(error="Too many tries. Wait 15 minutes, then log in again."), 429
    user = db.get().users.find_one({"email": email})
    correct = check_password_hash(user["password_hash"] if user else DUMMY_HASH, password)
    if not user or not correct:
        return jsonify(error="That email and password don't match."), 401
    sign_in(user)
    return jsonify(user=public(user))


@bp.post("/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


@bp.delete("/account")
def delete_account():
    user = current_user()
    if not user:
        return jsonify(error="Log in first."), 401
    db.get().scans.delete_many({"user_id": user["_id"]})
    db.get().saved_doctors.delete_many({"user_id": user["_id"]})
    db.get().users.delete_one({"_id": user["_id"]})
    session.clear()
    return jsonify(ok=True)
