import v25_routes
from fastapi import FastAPI, HTTPException, Request
from starlette.testclient import TestClient


def _build_app(require_staff=None, require_tenant_staff=None, require_platform_admin=None) -> FastAPI:
    app = FastAPI()
    if require_staff is not None:
        app.state.require_staff = require_staff
    if require_tenant_staff is not None:
        app.state.require_tenant_staff = require_tenant_staff
    if require_platform_admin is not None:
        app.state.require_platform_admin = require_platform_admin
    app.include_router(v25_routes.router)
    return app


def test_sync_require_tenant_staff_works_without_await_error(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon-key")
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)

    called = {}

    def sync_checker(request: Request, tenant_id: str):
        called["tenant_id"] = tenant_id
        return "user-123"

    client = TestClient(_build_app(require_tenant_staff=sync_checker))
    resp = client.get("/api/v1/messages", params={"tenant_id": "tenant-1"})
    assert resp.status_code == 200
    assert called["tenant_id"] == "tenant-1"


def test_missing_checker_fails_closed_when_supabase_configured(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon-key")

    client = TestClient(_build_app())
    resp = client.get("/api/v1/messages", params={"tenant_id": "tenant-1"})
    assert resp.status_code == 503


def test_bug_reports_require_platform_admin_checker(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon-key")

    def reject_platform_admin(request: Request):
        raise HTTPException(status_code=401, detail="Gecersiz token")

    client = TestClient(_build_app(require_platform_admin=reject_platform_admin))
    resp = client.get("/api/v1/bug-reports", headers={"Authorization": "Bearer fake-token"})
    assert resp.status_code == 401


def test_mark_message_read_scopes_supabase_patch_by_tenant_id(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "service-key")

    captured = {}

    class DummyResp:
        def raise_for_status(self):
            return None

    def fake_patch(url, params=None, json=None, headers=None, timeout=None):
        captured["params"] = params
        return DummyResp()

    monkeypatch.setattr(v25_routes.httpx, "patch", fake_patch)

    client = TestClient(_build_app(require_tenant_staff=lambda req, tid: "user-1"))
    resp = client.patch("/api/v1/messages/msg-42/read", params={"tenant_id": "tenant-abc"})
    assert resp.status_code == 200
    assert captured["params"] == {"id": "eq.msg-42", "tenant_id": "eq.tenant-abc"}
  
