"""Checks the exact request we send to Claude, without calling the real API."""
import json
from types import SimpleNamespace as NS

import pytest

from skincam import analysis
from conftest import REPORT


def fake(monkeypatch, sent, stop="end_turn"):
    def create(**kwargs):
        sent.update(kwargs)
        return NS(stop_reason=stop, content=[NS(type="thinking"), NS(type="text", text=json.dumps(REPORT))])
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test-only")
    monkeypatch.setattr(analysis.anthropic, "Anthropic", lambda **_: NS(messages=NS(create=create)))


def test_request_and_reply(monkeypatch):
    sent = {}
    fake(monkeypatch, sent)
    assert analysis.analyze(b"jpeg", {"symptoms": "Itching", "area": ""}) == REPORT
    assert sent["output_config"]["format"]["type"] == "json_schema"
    assert "symptoms: Itching" in sent["messages"][0]["content"][1]["text"]


def test_cut_off_reply_is_an_error(monkeypatch):
    fake(monkeypatch, {}, stop="max_tokens")
    with pytest.raises(analysis.AnalysisFailed):
        analysis.analyze(b"jpeg", {})
