from fastapi import FastAPI
from fastapi.testclient import TestClient

try:
    import main
    import v25_routes as v25
except ImportError:
    from backend import main
    from backend import v25_routes as v25

# Router, kimlik denetimi eklenene kadar yalnızca bu test uygulamasında çalışır.
router_only = FastAPI()
router_only.include_router(v25.router)
client = TestClient(router_only)


def test_unauthenticated_v25_routes_are_not_served(monkeypatch):
    if hasattr(main, "_rate_limit_store"): 
        main._rate_limit_store.clear()
    live = TestClient(main.app)
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "test-anon-key")
    assert live.get("/api/v1/messages", params={"tenant_id": "t1"}).status_code == 401
    assert (
        live.post(
            "/api/v1/messages",
            json={
                "tenant_id": "t1",
                "student_id": "s1",
                "sender_role": "coach",
                "sender_name": "Koc",
                "body": "Merhaba",
            },
        ).status_code
        == 401
    )
    assert live.patch("/api/v1/messages/x/read", params={"tenant_id": "t1"}).status_code == 401
    assert (
        live.post(
            "/api/v1/billing/upgrade-request",
            json={"tenant_id": "t1", "requested_plan": "mini"},
        ).status_code
        == 401
    )
    
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_ANON_KEY", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    monkeypatch.setenv("ENV", "production")
    assert live.get("/api/v1/messages", params={"tenant_id": "t1"}, headers={"X-Forwarded-For": "10.99.0.2"}).status_code == 503

def test_billing_plans():
    resp = client.get("/api/v1/billing/plans")
    assert resp.status_code == 200
    data = resp.json()
    assert data["ok"] is True
    plan_ids = [p["id"] for p in data["plans"]]
    for expected in ("trial", "mini", "baslangic", "orta", "profesyonel", "kurumsal"):
        assert expected in plan_ids


def test_billing_upgrade_request_valid_and_invalid():
    bad = client.post(
        "/api/v1/billing/upgrade-request",
        json={"tenant_id": "t1", "requested_plan": "gecersiz", "contact_note": "test"},
    )
    assert bad.status_code == 400

    ok = client.post(
        "/api/v1/billing/upgrade-request",
        json={"tenant_id": "t1", "requested_plan": "orta", "contact_note": "yukseltme"},
    )
    assert ok.status_code == 200
    assert ok.json() == {"ok": True, "status": "received", "requested_plan": "orta"}


def test_messages_crud_and_validation(monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    v25._MEMORY_MESSAGES.clear()

    bad_role = client.post(
        "/api/v1/messages",
        json={
            "tenant_id": "t1",
            "student_id": "s1",
            "sender_role": "guest",
            "sender_name": "Ali",
            "body": "Selam",
        },
    )
    assert bad_role.status_code == 400

    empty_body = client.post(
        "/api/v1/messages",
        json={
            "tenant_id": "t1",
            "student_id": "s1",
            "sender_role": "coach",
            "sender_name": "Koc",
            "body": "   ",
        },
    )
    assert empty_body.status_code == 400

    created = client.post(
        "/api/v1/messages",
        json={
            "tenant_id": "t1",
            "student_id": "s1",
            "sender_role": "coach",
            "sender_name": "Koc",
            "body": "Odevini tamamladin mi?",
        },
    )
    assert created.status_code == 200
    msg = created.json()["message"]
    assert msg["is_read"] is False
    msg_id = msg["id"]

    listed = client.get("/api/v1/messages", params={"tenant_id": "t1", "student_id": "s1"})
    assert listed.status_code == 200
    assert len(listed.json()["messages"]) == 1

    patched = client.patch(f"/api/v1/messages/{msg_id}/read")
    assert patched.status_code == 200
    assert patched.json() == {"ok": True, "id": msg_id, "is_read": True}

    listed_after = client.get("/api/v1/messages", params={"tenant_id": "t1", "student_id": "s1"})
    assert listed_after.json()["messages"][0]["is_read"] is True

def test_bug_reports_create_and_validation():
    v25._MEMORY_BUG_REPORTS.clear()

    empty_resp = client.post(
        "/api/v1/bug-reports",
        json={
            "category": "ui",
            "description": "   ",
            "page_path": "/app",
            "viewport": "1440x900",
            "contact": "test@example.com",
        },
    )
    assert empty_resp.status_code == 400

    valid_resp = client.post(
        "/api/v1/bug-reports",
        json={
            "category": "ui",
            "description": "Buton calismiyor",
            "page_path": "/app",
            "viewport": "1440x900",
            "contact": "test@example.com",
        },
    )
    assert valid_resp.status_code == 200
    data = valid_resp.json()
    assert data["ok"] is True
    assert data["ticket_id"].startswith("AP-BUG-")
    assert len(v25._MEMORY_BUG_REPORTS) == 1

def test_bug_reports_list_and_patch_status(monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    v25._MEMORY_BUG_REPORTS.clear()

    r1 = client.post(
        "/api/v1/bug-reports",
        json={"category": "ui", "description": "Ilk hata", "page_path": "/a"},
    )
    r2 = client.post(
        "/api/v1/bug-reports",
        json={"category": "api", "description": "Ikinci hata", "page_path": "/b"},
    )
    assert r1.status_code == 200
    assert r2.status_code == 200
    t1 = r1.json()["ticket_id"]
    t2 = r2.json()["ticket_id"]

    listed = client.get("/api/v1/bug-reports")
    assert listed.status_code == 200
    body = listed.json()
    assert body["ok"] is True
    assert len(body["reports"]) == 2
    assert body["reports"][0]["ticket_id"] == t2
    assert body["reports"][1]["ticket_id"] == t1

    p1 = client.patch(f"/api/v1/bug-reports/{t1}", json={"status": "in_progress"})
    assert p1.status_code == 200
    assert p1.json()["status"] == "in_progress"

    p2 = client.patch(f"/api/v1/bug-reports/{t1}", json={"status": "resolved"})
    assert p2.status_code == 200
    assert p2.json()["status"] == "resolved"

    p_bad = client.patch(f"/api/v1/bug-reports/{t1}", json={"status": "unknown"})
    assert p_bad.status_code == 400

    p_missing = client.patch("/api/v1/bug-reports/AP-BUG-NOTFOUND", json={"status": "open"})
    assert p_missing.status_code == 404


def test_bug_reports_list_requires_auth_when_supabase_configured(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "test-service-key")
    v25._MEMORY_BUG_REPORTS.clear()
    app = FastAPI()
    app.state.require_staff = lambda request: "staff-user"
    app.include_router(v25.router)
    local_client = TestClient(app)
    
    unauth = local_client.get("/api/v1/bug-reports")
    assert unauth.status_code == 401

    authed = local_client.get(
        "/api/v1/bug-reports",
        headers={"Authorization": "Bearer test-token"},
    )
    assert authed.status_code == 200
    assert authed.json()["ok"] is True


def test_billing_checkout_session_monthly_yearly_and_invalid(monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    monkeypatch.delenv("STRIPE_SECRET_KEY", raising=False)
    monkeypatch.delenv("IYZICO_API_KEY", raising=False)

    r_monthly = client.post(
        "/api/v1/billing/checkout-session",
        json={"tenant_id": "t-1", "plan_code": "mini", "billing_cycle": "monthly"},
    )
    assert r_monthly.status_code == 200
    body_m = r_monthly.json()
    assert body_m["ok"] is True
    assert body_m["amount_try"] == 700
    assert body_m["currency"] == "TRY"
    assert body_m["provider"] == "manual_whatsapp"
    assert body_m["reference"].startswith("AP-PAY-")

    r_yearly = client.post(
        "/api/v1/billing/checkout-session",
        json={"tenant_id": "t-1", "plan_code": "orta", "billing_cycle": "yearly"},
    )
    assert r_yearly.status_code == 200
    body_y = r_yearly.json()
    assert body_y["ok"] is True
    assert body_y["amount_try"] == 17280
    assert body_y["billing_cycle"] == "yearly"

    r_invalid = client.post(
        "/api/v1/billing/checkout-session",
        json={"tenant_id": "t-1", "plan_code": "gecersiz", "billing_cycle": "monthly"},
    )
    assert r_invalid.status_code == 400

    r_trial = client.post(
        "/api/v1/billing/checkout-session",
        json={"tenant_id": "t-1", "plan_code": "trial", "billing_cycle": "monthly"},
    )
    assert r_trial.status_code == 400
