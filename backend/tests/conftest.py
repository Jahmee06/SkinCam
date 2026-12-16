import io
import sys
from pathlib import Path

import mongomock
import pytest
from PIL import Image

sys.path.insert(0, str(Path(__file__).parents[1]))

REPORT = {
    "status": "ok", "summary": "Small raised bumps on the cheek.",
    "conditions": [{"name": "Acne", "match": "medium", "why": "Clustered bumps.", "contagious": "no"}],
    "severity": "mild", "self_care": ["Wash gently twice a day."],
    "urgency": "routine", "urgency_reason": "Nothing here looks urgent.",
}


@pytest.fixture
def app(monkeypatch):
    monkeypatch.setenv("FLASK_SECRET_KEY", "test-only")
    monkeypatch.setenv("COOKIE_SECURE", "false")
    from skincam import analysis, create_app
    monkeypatch.setattr(analysis, "analyze", lambda jpeg, details: dict(REPORT))
    return create_app(mongomock.MongoClient(tz_aware=True).skincam)


@pytest.fixture
def make_client(app):
    def build():
        client = app.test_client()
        client.environ_base["HTTP_X_SKINCAM"] = "1"
        return client
    return build


@pytest.fixture
def client(make_client):
    return make_client()


@pytest.fixture
def photo():
    def build(fmt="JPEG", **save):
        out = io.BytesIO()
        Image.new("RGB", (60, 40), (170, 120, 90)).save(out, fmt, **save)
        return out.getvalue()
    return build
