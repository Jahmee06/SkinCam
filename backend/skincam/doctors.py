"""Real dermatologists from the U.S. government's NPI registry. Free, and needs no API key."""
import re

import requests
from flask import Blueprint, current_app, jsonify, request

from . import auth, db

bp = Blueprint("doctors", __name__, url_prefix="/api/doctors")
REGISTRY = "https://npiregistry.cms.hhs.gov/api/"


def tidy(text):
    return " ".join(word.capitalize() for word in (text or "").split())


def shape(record, zip_code):
    """Reduce one registry record to what we show, or None if it has no office in this area."""
    office = next((a for a in record.get("addresses", [])
                   if a.get("address_purpose") == "LOCATION"
                   and a.get("postal_code", "").startswith(zip_code[:3])), None)
    is_derm = any(t.get("desc", "").startswith("Dermatology") for t in record.get("taxonomies", []))
    basic = record.get("basic", {})
    if not office or not is_derm or basic.get("status") != "A":
        return None
    return {
        "npi": str(record["number"]),
        "name": f"{tidy(basic.get('first_name'))} {tidy(basic.get('last_name'))}",
        "credential": (basic.get("credential") or "").replace(".", ""),
        "address": ", ".join(tidy(office.get(k)) for k in ("address_1", "address_2") if office.get(k)),
        "city": tidy(office.get("city")),
        "state": office.get("state"),
        "zip": office.get("postal_code", "")[:5],
        "phone": office.get("telephone_number"),
    }


@bp.get("")
def search():
    zip_code = request.args.get("zip", "")
    if not re.fullmatch(r"\d{5}", zip_code):
        return jsonify(error="Enter a 5-digit ZIP code."), 400
    try:
        reply = requests.get(REGISTRY, timeout=10, params={
            "version": "2.1", "enumeration_type": "NPI-1", "taxonomy_description": "dermatology",
            "postal_code": f"{zip_code[:3]}*", "address_purpose": "LOCATION", "limit": 200,
        })
        reply.raise_for_status()
        records = reply.json().get("results", [])
    except (requests.RequestException, ValueError) as error:
        current_app.logger.warning("NPI registry failed: %s", error)
        return jsonify(error="The doctor directory isn't responding. Try again in a minute."), 502
    found = [d for d in (shape(r, zip_code) for r in records) if d]
    # Same ZIP first, then numerically close ZIPs: a rough stand-in for distance.
    found.sort(key=lambda d: (abs(int(d["zip"]) - int(zip_code)), d["name"]))
    return jsonify(doctors=found[:24])


FIELDS = ("npi", "name", "credential", "address", "city", "state", "zip", "phone")


@bp.get("/saved")
def saved():
    user = auth.current_user()
    if not user:
        return jsonify(error="Log in to see your saved doctors."), 401
    rows = db.get().saved_doctors.find({"user_id": user["_id"]}).sort("saved_at", -1)
    return jsonify(doctors=[{f: row[f] for f in FIELDS} for row in rows])


@bp.post("/saved")
def save():
    user = auth.current_user()
    if not user:
        return jsonify(error="Log in to save a doctor."), 401
    data = request.get_json(silent=True)
    data = data if isinstance(data, dict) else {}
    doctor = {f: str(data.get(f) or "")[:200] for f in FIELDS}
    if not re.fullmatch(r"\d{10}", doctor["npi"]) or not doctor["name"]:
        return jsonify(error="We couldn't save that doctor."), 400
    key = {"user_id": user["_id"], "npi": doctor["npi"]}
    saved_doctors = db.get().saved_doctors
    if not saved_doctors.find_one(key) and saved_doctors.count_documents({"user_id": user["_id"]}) >= 50:
        return jsonify(error="You can save up to 50 doctors. Remove one first."), 400
    saved_doctors.update_one(key, {"$set": {**doctor, "saved_at": db.now()}}, upsert=True)
    return jsonify(doctor=doctor), 201


@bp.delete("/saved/<npi>")
def unsave(npi):
    user = auth.current_user()
    if not user:
        return jsonify(error="Log in first."), 401
    db.get().saved_doctors.delete_one({"user_id": user["_id"], "npi": npi})
    return jsonify(ok=True)
