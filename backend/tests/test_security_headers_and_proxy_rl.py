import main
from fastapi.testclient import TestClient

client = TestClient(main.app)


def test_security_headers_on_health_and_api():
    res_health = client.get("/health")
    assert res_health.status_code == 200
    assert res_health.headers.get("x-content-type-options") == "nosniff"
    assert res_health.headers.get("x-frame-options") == "DENY"
    assert res_health.headers.get("referrer-policy") == "strict-origin-when-cross-origin"

    res_api = client.get(
        "/api/v1/system/capabilities",
        headers={"X-Forwarded-For": "198.51.100.77"},
    )
    assert res_api.status_code == 200
    assert res_api.headers.get("x-content-type-options") == "nosniff"
    assert res_api.headers.get("cache-control") == "no-store"


def test_extract_client_ip_prefers_first_forwarded_for():
    class DummyClient:
        host = "10.0.0.5"

    class DummyReq:
        headers = {"x-forwarded-for": "203.0.113.42, 10.0.0.5"}
        client = DummyClient()

    assert main._extract_client_ip(DummyReq()) == "203.0.113.42"


def test_extract_client_ip_prefers_cloudflare_client_ip():
    class DummyClient:
        host = "10.0.0.5"

    class DummyReq:
        headers = {
            "cf-connecting-ip": "203.0.113.42",
            "x-forwarded-for": "198.51.100.99, 10.0.0.5",
        }
        client = DummyClient()

    assert main._extract_client_ip(DummyReq()) == "203.0.113.42"


def test_production_does_not_trust_unverified_forwarded_for(monkeypatch):
    class DummyClient:
        host = "10.0.0.5"

    class DummyReq:
        headers = {"x-forwarded-for": "198.51.100.99"}
        client = DummyClient()

    monkeypatch.setattr(main, "_is_production", lambda: True)
    assert main._extract_client_ip(DummyReq()) == "10.0.0.5"
