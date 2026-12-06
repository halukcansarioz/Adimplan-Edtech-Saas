import hashlib
import hmac
import json

from fastapi import FastAPI
from fastapi.testclient import TestClient

try:
    import v26_routes as v26
except ImportError:
    from backend import v26_routes as v26

app = FastAPI()
app.include_router(v26.router)
client = TestClient(app)


def test_analyze_wrong_question_requires_gemini_key(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("ENV", raising=False)
    monkeypatch.delenv("RENDER", raising=False)
    resp = client.post(
        "/api/v1/ai/analyze-wrong-question",
        json={"subject": "TYT Matematik", "note": "Turev"},
    )
    assert resp.status_code == 503


def test_whatsapp_parent_queue_preview_mode(monkeypatch):
    monkeypatch.delenv("WHATSAPP_CLOUD_TOKEN", raising=False)
    monkeypatch.delenv("WHATSAPP_PHONE_NUMBER_ID", raising=False)
    monkeypatch.delenv("ENV", raising=False)
    monkeypatch.delenv("RENDER", raising=False)
    resp = client.post(
        "/api/v1/whatsapp/parent-queue",
        json={
            "student_id": "stu-1",
            "parent_phone": "05551234567",
            "summary_text": "Bugun 60 soru cozuldu.",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["ok"] is True
    assert data["mode"] == "preview"


def test_iyzico_webhook_hmac_verification(monkeypatch):
    secret = "test-iyzico-secret"
    monkeypatch.setenv("IYZICO_SECRET_KEY", secret)
    body = json.dumps({"iyziEventType": "subscription.order.success"}).encode("utf-8")

    bad = client.post(
        "/api/v1/billing/iyzico-webhook",
        content=body,
        headers={"X-IYZ-SIGNATURE-V3": "invalid", "Content-Type": "application/json"},
    )
    assert bad.status_code == 401

    sig = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    good = client.post(
        "/api/v1/billing/iyzico-webhook",
        content=body,
        headers={"X-IYZ-SIGNATURE-V3": sig, "Content-Type": "application/json"},
    )
    assert good.status_code == 200
    assert good.json()["received_event"] == "subscription.order.success"
