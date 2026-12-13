import hashlib
import hmac
import json
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from fastapi.testclient import TestClient

try:
    import main
    import v23_routes as v23
except ImportError:
    from backend import main
    from backend import v23_routes as v23

app = main.app

client = TestClient(app)


def test_billing_check_quota_and_trial_lock():
    ok_res = client.post(
        "/api/v1/billing/check-quota",
        json={"plan_code": "baslangic", "active_students": 10},
    )
    assert ok_res.status_code == 200
    ok_data = ok_res.json()
    assert ok_data["can_add_student"] is True
    assert ok_data["remaining_quota"] == 5
    assert ok_data["read_only"] is False

    full_res = client.post(
        "/api/v1/billing/check-quota",
        json={"plan_code": "trial", "active_students": 5},
    )
    assert full_res.status_code == 200
    full_data = full_res.json()
    assert full_data["can_add_student"] is False
    assert full_data["remaining_quota"] == 0
    assert full_data["read_only"] is False

    expired_at = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
    expired_res = client.post(
        "/api/v1/billing/check-quota",
        json={"plan_code": "trial", "active_students": 1, "trial_ends_at": expired_at},
    )
    assert expired_res.status_code == 200
    expired_data = expired_res.json()
    assert expired_data["read_only"] is True
    assert expired_data["can_add_student"] is False


def test_billing_webhook_dry_run_and_hmac(monkeypatch):
    monkeypatch.delenv("BILLING_WEBHOOK_SECRET", raising=False)
    tenant_id = "a18d6eb9-2fd7-4ca6-8876-b376d81ae8b0"
    payload = {
        "tenant_id": tenant_id,
        "event_id": "evt_test_123",
        "plan_code": "orta",
        "status": "active",
    }

    dry_res = client.post("/api/v1/billing/webhook", json=payload)
    assert dry_res.status_code == 200
    assert dry_res.json()["mode"] == "dry_run"

    persisted = []

    def persist(event):
        persisted.append(event)
        return "applied" if len(persisted) == 1 else "duplicate"

    monkeypatch.setattr(v23, "_persist_billing_event", persist)
    secret = "test-webhook-secret"
    monkeypatch.setenv("BILLING_WEBHOOK_SECRET", secret)
    raw = json.dumps(payload).encode("utf-8")
    valid_sig = hmac.new(secret.encode("utf-8"), raw, hashlib.sha256).hexdigest()

    valid_res = client.post(
        "/api/v1/billing/webhook",
        content=raw,
        headers={"Content-Type": "application/json", "X-Webhook-Signature": valid_sig},
    )
    assert valid_res.status_code == 200
    assert valid_res.json()["mode"] == "verified"
    assert valid_res.json()["subscription"]["persistence_state"] == "applied"
    assert persisted[0]["p_tenant_id"] == tenant_id
    assert persisted[0]["p_provider_event_id"] == "evt_test_123"
    assert len(persisted[0]["p_payload_sha256"]) == 64
    duplicate_res = client.post(
        "/api/v1/billing/webhook",
        content=raw,
        headers={"Content-Type": "application/json", "X-Webhook-Signature": valid_sig},
    )
    assert duplicate_res.status_code == 200
    assert duplicate_res.json()["subscription"]["persistence_state"] == "duplicate"

    invalid_res = client.post(
        "/api/v1/billing/webhook",
        content=raw,
        headers={"Content-Type": "application/json", "X-Webhook-Signature": "bad-sig"},
    )
    assert invalid_res.status_code == 401


def test_verified_billing_requires_durable_storage(monkeypatch):
    secret = "test-webhook-secret"
    monkeypatch.setenv("BILLING_WEBHOOK_SECRET", secret)
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    payload = {
        "tenant_id": "a18d6eb9-2fd7-4ca6-8876-b376d81ae8b0",
        "event_id": "evt_storage_missing",
        "plan_code": "orta",
        "status": "active",
    }
    raw = json.dumps(payload).encode("utf-8")
    signature = hmac.new(secret.encode("utf-8"), raw, hashlib.sha256).hexdigest()

    res = client.post(
        "/api/v1/billing/webhook",
        content=raw,
        headers={"Content-Type": "application/json", "X-Webhook-Signature": signature},
    )
    assert res.status_code == 503
    assert "SUPABASE_SERVICE_ROLE_KEY" in res.json()["detail"]


def test_production_billing_requires_signature_secret(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.delenv("BILLING_WEBHOOK_SECRET", raising=False)

    res = client.post("/api/v1/billing/webhook", json={"plan_code": "orta"})
    assert res.status_code == 503


def test_ai_exam_commentary_deterministic(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)

    res = client.post(
        "/api/v1/ai/exam-commentary",
        json={
            "student_name": "Ayşe",
            "exam_type": "TYT",
            "latest_net": 72.5,
            "previous_net": 68.0,
            "weak_topics": ["Problemler", "Paragraf"],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["mode"] == "deterministic"
    assert data["net_delta"] == 4.5
    assert "Ayşe" in data["commentary"]
    assert len(data["actions"]) >= 2


def test_invites_create_and_resolve():
    create_res = client.post(
        "/api/v1/invites/create",
        json={
            "tenant_id": "tenant-1",
            "coach_id": "coach-1",
            "student_name": "Mehmet",
            "exam_type": "AYT",
        },
    )
    assert create_res.status_code == 200
    created = create_res.json()
    token = created["token"]
    assert created["invite_path"] == f"/login.html?invite={token}"

    resolve_res = client.get(f"/api/v1/invites/{token}")
    assert resolve_res.status_code == 200
    resolved = resolve_res.json()
    assert resolved["valid"] is True
    assert resolved["student_name"] == "Mehmet"

    missing_res = client.get("/api/v1/invites/nonexistent-token-xyz")
    assert missing_res.status_code == 404


def test_invite_create_requires_staff_of_that_tenant(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "test-anon-key")

    def fake_get(path, token):
        if token != "coach-token":
            raise HTTPException(status_code=401, detail="invalid token")
        if path == "/auth/v1/user":
            return {"id": "coach-user"}
        if "tenant_id=" in path and "tenant_id=eq.own-tenant&" not in path:
            return []
        return [{"role": "coach"}]

    monkeypatch.setattr(main, "_supabase_get", fake_get)

    def create(tenant, headers=None):
        body = {"tenant_id": tenant, "coach_id": "spoofed", "student_name": "Mehmet"}
        return client.post("/api/v1/invites/create", json=body, headers=headers or {})

    good = {"Authorization": "Bearer coach-token"}
    assert create("own-tenant").status_code == 401
    assert create("own-tenant", {"Authorization": "Bearer made-up"}).status_code == 401
    assert create("other-tenant", good).status_code == 403
    assert create("own-tenant&tenant_id=neq.x", good).status_code == 403
    ok = create("own-tenant", good)
    assert ok.status_code == 200
    token = ok.json()["token"]
    assert v23._INVITE_STORE[token]["coach_id"] == "coach-user"

    public = client.get(f"/api/v1/invites/{token}").json()
    assert set(public) == {"valid", "student_name", "exam_type", "expires_at"}

    v23._INVITE_STORE[token]["expires_at"] = (datetime.now(timezone.utc) - timedelta(seconds=1)).isoformat()
    assert client.get(f"/api/v1/invites/{token}").status_code == 404


def test_unsigned_billing_webhook_is_not_stored(monkeypatch):
    monkeypatch.delenv("BILLING_WEBHOOK_SECRET", raising=False)
    persisted = []
    monkeypatch.setattr(v23, "_persist_billing_event", lambda event: persisted.append(event) or "applied")
    res = client.post("/api/v1/billing/webhook", json={"tenant_id": "t-unsigned", "plan_code": "kurumsal"})
    assert res.json()["mode"] == "dry_run"
    assert persisted == []


def test_persist_billing_event_uses_service_role_rpc(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co/")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "server-only-test-key")
    captured = {}

    class Response:
        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

        def read(self):
            return b'"applied"'

    def fake_urlopen(request, timeout):
        captured["request"] = request
        captured["timeout"] = timeout
        return Response()

    monkeypatch.setattr(v23.urllib.request, "urlopen", fake_urlopen)
    state = v23._persist_billing_event(
        {
            "p_provider": "generic",
            "p_provider_event_id": "evt_test",
        }
    )

    request = captured["request"]
    assert state == "applied"
    assert request.full_url == "https://example.supabase.co/rest/v1/rpc/apply_billing_event"
    assert request.get_header("Authorization") == "Bearer server-only-test-key"
    assert json.loads(request.data) == {
        "p_provider": "generic",
        "p_provider_event_id": "evt_test",
    }


def test_exam_commentary_never_reports_ai_mode(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "x")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "x")
    res = client.post(
        "/api/v1/ai/exam-commentary",
        json={"student_name": "Ayşe", "exam_type": "TYT", "latest_net": 70, "weak_topics": []},
    )
    assert res.status_code == 200
    assert res.json()["mode"] == "deterministic"
