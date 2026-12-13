import importlib
import io
import json

import fastapi
from fastapi.testclient import TestClient

pytest = importlib.import_module("pytest")

try:
    import main
    import v17_routes as v17
except ImportError:
    from backend import main
    from backend import v17_routes as v17

pytest = importlib.import_module("pytest")

app = main.app

client = TestClient(app)


def test_suggest_plan_success():
    payload = {
        "student_id": "stu-1",
        "weak_topics": ["Türev", "İntegral"],
        "daily_hours": 2.5,
    }
    response = client.post("/api/v1/ai/suggest-plan", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["student_id"] == "stu-1"
    assert len(data["days"]) == 7
    assert data["total_weekly_hours"] == 17.5
    assert data["days"][0]["focus_topic"] == "Türev"
    assert data["days"][1]["focus_topic"] == "İntegral"


def test_suggest_plan_empty_topics_returns_422():
    payload = {
        "student_id": "stu-1",
        "weak_topics": [],
        "daily_hours": 2.0,
    }
    response = client.post("/api/v1/ai/suggest-plan", json=payload)
    assert response.status_code == 422


@pytest.mark.parametrize("daily_hours", [0, -1, 16.01, None])
def test_suggest_plan_rejects_invalid_daily_hours(daily_hours):
    response = client.post(
        "/api/v1/ai/suggest-plan",
        json={
            "student_id": "stu-hours",
            "weak_topics": ["Matematik"],
            "daily_hours": daily_hours,
        },
    )
    assert response.status_code == 422


def test_weekly_parent_report_success():
    payload = {
        "student_id": "stu-2",
        "student_name": "Ayşe Yılmaz",
        "week_start": "2026-11-23",
        "total_questions": 200,
        "correct_count": 160,
        "pomodoro_minutes": 300,
        "completed_tasks": 8,
        "total_tasks": 10,
    }
    response = client.post("/api/v1/reports/weekly-parent", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["accuracy_rate"] == 80.0
    assert data["task_completion_rate"] == 80.0
    assert data["pomodoro_hours"] == 5.0
    assert "Ayşe Yılmaz" in data["summary"]


def test_weekly_parent_report_zero_totals():
    payload = {
        "student_id": "stu-3",
        "student_name": "Mehmet Demir",
        "week_start": "2026-11-23",
        "total_questions": 0,
        "correct_count": 0,
        "pomodoro_minutes": 0,
        "completed_tasks": 0,
        "total_tasks": 0,
    }
    response = client.post("/api/v1/reports/weekly-parent", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["accuracy_rate"] == 0.0
    assert data["task_completion_rate"] == 0.0


def test_weekly_parent_report_rejects_correct_exceeding_total():
    payload = {
        "student_id": "stu-4",
        "student_name": "Zeynep Kaya",
        "week_start": "2026-11-23",
        "total_questions": 50,
        "correct_count": 60,
        "pomodoro_minutes": 120,
        "completed_tasks": 3,
        "total_tasks": 5,
    }
    response = client.post("/api/v1/reports/weekly-parent", json=payload)
    assert response.status_code == 422


def test_weekly_parent_report_rejects_completed_exceeding_total_tasks():
    payload = {
        "student_id": "stu-5",
        "student_name": "Can Arslan",
        "week_start": "2026-11-23",
        "total_questions": 50,
        "correct_count": 40,
        "pomodoro_minutes": 120,
        "completed_tasks": 6,
        "total_tasks": 5,
    }
    response = client.post("/api/v1/reports/weekly-parent", json=payload)
    assert response.status_code == 422


def test_sessions_ledger_active_and_depleted():
    active_payload = {
        "coach_id": "coach-1",
        "student_id": "stu-1",
        "entries": [
            {"delta_sessions": 8, "reason": "Paket satın alımı"},
            {"delta_sessions": -3, "reason": "Tamamlanan seanslar"},
        ],
    }
    res_active = client.post("/api/v1/sessions/ledger", json=active_payload)
    assert res_active.status_code == 200
    data_active = res_active.json()
    assert data_active["total_added"] == 8
    assert data_active["total_used"] == 3
    assert data_active["remaining_balance"] == 5
    assert data_active["status"] == "active"

    depleted_payload = {
        "coach_id": "coach-1",
        "student_id": "stu-1",
        "entries": [
            {"delta_sessions": 4, "reason": "Paket"},
            {"delta_sessions": -4, "reason": "Tamamlandı"},
        ],
    }
    res_depleted = client.post("/api/v1/sessions/ledger", json=depleted_payload)
    assert res_depleted.status_code == 200
    assert res_depleted.json()["remaining_balance"] == 5
    assert res_depleted.json()["status"] == "active"


def test_sessions_ledger_overdrawn_status():
    payload = {
        "coach_id": "coach-overdrawn",
        "student_id": "stu-overdrawn",
        "entries": [
            {"delta_sessions": 2, "reason": "Paket"},
            {"delta_sessions": -5, "reason": "Seans"},
        ],
    }
    response = client.post("/api/v1/sessions/ledger", json=payload)
    assert response.status_code == 200
    assert response.json()["remaining_balance"] == -3
    assert response.json()["status"] == "overdrawn"


def test_sessions_ledger_empty_entries_is_depleted():
    payload = {
        "coach_id": "coach-empty",
        "student_id": "stu-empty",
        "entries": [],
    }
    response = client.post("/api/v1/sessions/ledger", json=payload)
    assert response.status_code == 200
    assert response.json()["remaining_balance"] == 0
    assert response.json()["status"] == "depleted"


def test_get_student_session_ledger():
    response = client.get("/api/v1/sessions/ledger/stu-42")
    assert response.status_code == 200
    data = response.json()
    assert data["coach_id"] == "system"
    assert data["student_id"] == "stu-42"
    assert data["total_added"] == 0
    assert data["total_used"] == 0
    assert data["remaining_balance"] == 0
    assert data["status"] == "depleted"


def test_get_system_capabilities():
    response = client.get("/api/v1/system/capabilities")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["exam_group_count"] == 8
    assert "TYT" in data["exam_groups"]
    assert "study_plan" in data["active_modules"]
    assert "pwa_offline_sync" in data["active_modules"]


def test_sessions_ledger_persists_for_get(monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_ANON_KEY", raising=False)
    payload = {
        "coach_id": "coach-persist",
        "student_id": "stu-persist-99",
        "entries": [
            {"delta_sessions": 6, "reason": "Paket"},
            {"delta_sessions": -2, "reason": "Tamamlandi"},
        ],
    }
    post_res = client.post("/api/v1/sessions/ledger", json=payload)
    assert post_res.status_code == 200

    get_res = client.get("/api/v1/sessions/ledger/stu-persist-99")
    assert get_res.status_code == 200
    data = get_res.json()
    assert data["coach_id"] == "coach-persist"
    assert data["student_id"] == "stu-persist-99"
    assert data["total_added"] == 6
    assert data["total_used"] == 2
    assert data["remaining_balance"] == 4
    assert data["status"] == "active"


def test_staff_auth_required_when_supabase_configured(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "test-anon-key")

    res_plan = client.post(
        "/api/v1/ai/suggest-plan",
        json={"student_id": "stu-auth", "weak_topics": ["Matematik"], "daily_hours": 2.0},
    )
    assert res_plan.status_code == 401

    res_report = client.post(
        "/api/v1/reports/weekly-parent",
        json={
            "student_id": "stu-auth",
            "student_name": "Ali",
            "week_start": "2026-11-23",
        },
    )
    assert res_report.status_code == 401

    res_ledger_get = client.get("/api/v1/sessions/ledger/stu-auth")
    assert res_ledger_get.status_code == 401


STAFF = {"token-a": "user-a", "token-b": "user-b"}


def _fake_supabase(monkeypatch):
    """Stand-in for Supabase: two coaches, one student; every other token is invalid."""
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "test-anon-key")
    users = dict(STAFF, **{"token-student": "user-student"})

    def fake_get(path, token):
        if token not in users:
            raise fastapi.HTTPException(status_code=401, detail="invalid token")
        if path == "/auth/v1/user":
            return {"id": users[token]}
        return [{"role": "coach"}] if token in STAFF else []

    monkeypatch.setattr(main, "_supabase_get", fake_get)


def _bearer(token):
    return {"Authorization": f"Bearer {token}"}


PROTECTED = [
    ("post", "/api/v1/ai/suggest-plan", {"student_id": "s", "weak_topics": ["Matematik"]}),
    ("post", "/api/v1/reports/weekly-parent", {"student_id": "s", "student_name": "Ali", "week_start": "2026-11-23"}),
    ("post", "/api/v1/sessions/ledger", {"coach_id": "x", "student_id": "s", "entries": []}),
    ("get", "/api/v1/sessions/ledger/s", None),
]


@pytest.mark.parametrize("method,path,body", PROTECTED)
@pytest.mark.parametrize("token,status", [("made-up", 401), ("token-student", 403), ("token-a", 200)])
def test_only_verified_staff_may_call(monkeypatch, method, path, body, token, status):
    _fake_supabase(monkeypatch)
    kwargs = {"headers": _bearer(token)}
    if body is not None:
        kwargs["json"] = body
    monkeypatch.setattr(v17.urllib.request, "urlopen", _offline)
    assert client.request(method.upper(), path, **kwargs).status_code == status


def _offline(*args, **kwargs):
    raise v17.urllib.error.URLError("offline in tests")


def test_ledger_uses_caller_session_and_is_isolated(monkeypatch):
    _fake_supabase(monkeypatch)
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "must-never-be-used")
    sent = []

    def record(req, timeout=None):
        sent.append(req)
        raise v17.urllib.error.URLError("offline in tests")

    monkeypatch.setattr(v17.urllib.request, "urlopen", record)
    body = {"coach_id": "someone-else", "student_id": "stu-iso", "entries": [{"delta_sessions": 5, "reason": "Paket"}]}
    res = client.post("/api/v1/sessions/ledger", json=body, headers=_bearer("token-a"))
    assert res.json()["coach_id"] == "user-a"
    mine = client.get("/api/v1/sessions/ledger/stu-iso", headers=_bearer("token-a")).json()
    other = client.get("/api/v1/sessions/ledger/stu-iso", headers=_bearer("token-b")).json()
    assert mine["remaining_balance"] == 5
    assert other["remaining_balance"] == 0 and other["coach_id"] == "system"
    assert [r.get_header("Authorization") for r in sent] == ["Bearer token-a", "Bearer token-a", "Bearer token-b"]
    assert all(r.get_header("Apikey") == "test-anon-key" for r in sent)


def test_demo_ledger_accumulates_multiple_posts(monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_ANON_KEY", raising=False)

    first = client.post(
        "/api/v1/sessions/ledger",
        json={
            "coach_id": "coach-a",
            "student_id": "stu-accumulate",
            "entries": [{"delta_sessions": 5, "reason": "Paket"}],
        },
    )
    second = client.post(
        "/api/v1/sessions/ledger",
        json={
            "coach_id": "coach-a",
            "student_id": "stu-accumulate",
            "entries": [{"delta_sessions": -2, "reason": "Seans"}],
        },
    )
    fetched = client.get("/api/v1/sessions/ledger/stu-accumulate")

    assert first.status_code == 200
    assert second.status_code == 200
    assert fetched.status_code == 200
    assert fetched.json()["total_added"] == 5
    assert fetched.json()["total_used"] == 2
    assert fetched.json()["remaining_balance"] == 3
    assert fetched.json()["status"] == "active"


def test_production_ledger_write_failure_returns_502(monkeypatch):
    _fake_supabase(monkeypatch)
    monkeypatch.setenv("RENDER", "true")
    monkeypatch.setattr(v17.urllib.request, "urlopen", _offline)

    response = client.post(
        "/api/v1/sessions/ledger",
        json={
            "coach_id": "someone-else",
            "student_id": "stu-prod",
            "entries": [{"delta_sessions": 3, "reason": "Paket"}],
        },
        headers=_bearer("token-a"),
    )
    assert response.status_code == 502
    assert "veritabanina" in response.json()["detail"]


def test_modern_supabase_ledger_is_read_successfully(monkeypatch):
    _fake_supabase(monkeypatch)

    class FakeResponse(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            self.close()

    def fake_urlopen(req, timeout=None):
        if req.get_method() == "POST":
            return FakeResponse(b"")
        return FakeResponse(
            json.dumps(
                [
                    {"coach_id": "user-a", "delta_sessions": 8},
                    {"coach_id": "user-a", "delta_sessions": -3},
                ]
            ).encode("utf-8")
        )

    monkeypatch.setattr(v17.urllib.request, "urlopen", fake_urlopen)
    posted = client.post(
        "/api/v1/sessions/ledger",
        json={
            "coach_id": "someone-else",
            "student_id": "stu-modern",
            "entries": [
                {"delta_sessions": 8, "reason": "Paket"},
                {"delta_sessions": -3, "reason": "Seans"},
            ],
        },
        headers=_bearer("token-a"),
    )
    fetched = client.get("/api/v1/sessions/ledger/stu-modern", headers=_bearer("token-a"))

    assert posted.status_code == 200
    assert fetched.status_code == 200
    assert fetched.json()["total_added"] == 8
    assert fetched.json()["total_used"] == 3
    assert fetched.json()["remaining_balance"] == 5
    assert fetched.json()["status"] == "active"


def test_ledger_supports_legacy_delta_schema(monkeypatch):
    _fake_supabase(monkeypatch)
    sent = []

    class FakeResponse(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            self.close()

    def record(req, timeout=None):
        body = json.loads(req.data.decode("utf-8")) if req.data else None
        sent.append(req)
        if body is not None:
            if "delta_sessions" in body[0]:
                raise v17.urllib.error.HTTPError(req.full_url, 400, "missing delta_sessions", None, None)
            return FakeResponse(b"")
        if "delta_sessions" in req.full_url:
            raise v17.urllib.error.HTTPError(req.full_url, 400, "missing delta_sessions", None, None)
        return FakeResponse(
            json.dumps(
                [
                    {"coach_id": "user-a", "delta": 6},
                    {"coach_id": "user-a", "delta": -2},
                ]
            ).encode("utf-8")
        )

    monkeypatch.setattr(v17.urllib.request, "urlopen", record)
    body = {
        "coach_id": "someone-else",
        "student_id": "stu-legacy",
        "entries": [
            {"delta_sessions": 6, "reason": "Paket"},
            {"delta_sessions": -2, "reason": "Tamamlandi"},
        ],
    }
    posted = client.post("/api/v1/sessions/ledger", json=body, headers=_bearer("token-a"))
    assert posted.status_code == 200
    assert posted.json()["remaining_balance"] == 4

    fetched = client.get("/api/v1/sessions/ledger/stu-legacy", headers=_bearer("token-a"))
    assert fetched.status_code == 200
    assert fetched.json()["remaining_balance"] == 4
    assert any('"delta"' in (r.data.decode("utf-8") if r.data else "") for r in sent)


def test_dispatch_approved_reports_cron_secret(monkeypatch):
    monkeypatch.delenv("CRON_SECRET", raising=False)
    res_dry = client.post("/api/v1/reports/dispatch-approved")
    assert res_dry.status_code == 200
    assert res_dry.json()["dry_run"] is True

    monkeypatch.setenv("CRON_SECRET", "super-secret-cron")
    res_forbidden = client.post("/api/v1/reports/dispatch-approved")
    assert res_forbidden.status_code == 403

    res_wrong = client.post(
        "/api/v1/reports/dispatch-approved",
        headers={"X-Cron-Secret": "wrong-secret"},
    )
    assert res_wrong.status_code == 403

    res_ok = client.post(
        "/api/v1/reports/dispatch-approved",
        headers={"X-Cron-Secret": "super-secret-cron"},
    )
    assert res_ok.status_code == 200
    # Gönderim henüz yazılmadı: hiçbir şey gönderilmişken gönderildi denmez.
    assert res_ok.json()["dry_run"] is True
    assert res_ok.json()["dispatched_count"] == 0
    assert res_ok.json()["status"] == "not_implemented"
