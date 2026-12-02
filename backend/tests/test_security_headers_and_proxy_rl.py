from fastapi.testclient import TestClient

import main

client = TestClient(main.app)


def test_security_headers_on_health_and_api():
    res_health = client.get("/health")
    assert res_health.status_code == 200
    assert res_health.headers.get("x-content-type-options") == "nosniff"
    assert res_health.headers.get("x-frame-options") == "DENY"
    assert res_health.headers.get("referrer-policy") == "strict-origin-when-cross-origin"

    res_api = client.post(
        "/api/billing/quote",
        json={"plan_code": "baslangic", "billing_cycle": "monthly", "extra_students": 0},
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
