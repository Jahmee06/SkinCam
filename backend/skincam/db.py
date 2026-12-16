"""MongoDB access. Collections: users, scans, saved_doctors, limits."""
from datetime import datetime, timedelta, timezone

from flask import current_app
from pymongo import ReturnDocument


def now():
    return datetime.now(timezone.utc)


def init(app, database):
    app.extensions["mongo"] = database
    database.users.create_index("email", unique=True)
    database.scans.create_index([("user_id", 1), ("created_at", -1)])
    database.saved_doctors.create_index([("user_id", 1), ("npi", 1)], unique=True)
    # TTL indexes: MongoDB deletes a document itself once its expires_at has passed.
    database.scans.create_index("expires_at", expireAfterSeconds=0)
    database.limits.create_index("expires_at", expireAfterSeconds=0)


def get():
    return current_app.extensions["mongo"]


def allow(key, limit, seconds):
    """Count one use of `key`. Returns False once it passes `limit` in this time window."""
    window = int(now().timestamp() // seconds)
    row = get().limits.find_one_and_update(
        {"_id": f"{key}:{window}"},
        {"$inc": {"count": 1}, "$setOnInsert": {"expires_at": now() + timedelta(seconds=seconds * 2)}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return row["count"] <= limit
