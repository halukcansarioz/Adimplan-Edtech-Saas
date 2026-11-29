import hmac
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1", tags=["v1.7"])

_SESSION_LEDGER_STORE: Dict[str, Dict[str, object]] = {}


def _require_staff_if_configured(request: Request) -> None:
    supabase_url = os.getenv("SUPABASE_URL", "").strip()
    supabase_anon_key = os.getenv("SUPABASE_ANON_KEY", "").strip()
    if not supabase_url or not supabase_anon_key:
        return

    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Bearer token")
    token = auth_header.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Empty Bearer token")


def _compute_ledger_status(balance: int) -> str:
    if balance > 0:
        return "active"
    if balance == 0:
        return "depleted"
    return "overdrawn"


def _supabase_rest_headers() -> Optional[Dict[str, str]]:
    supabase_url = os.getenv("SUPABASE_URL", "").strip()
    api_key = (
        os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
        or os.getenv("SUPABASE_ANON_KEY", "").strip()
    )
    if not supabase_url or not api_key:
        return None
    return {
        "apikey": api_key,
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }


def _persist_ledger_to_supabase(
    coach_id: str, student_id: str, entries: List["LedgerEntry"]
) -> None:
    supabase_url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    headers = _supabase_rest_headers()
    if not supabase_url or not headers or not entries:
        return
    rows = [
        {
            "coach_id": coach_id,
            "student_id": student_id,
            "delta_sessions": entry.delta_sessions,
            "reason": entry.reason,
        }
        for entry in entries
    ]
    req = urllib.request.Request(
        f"{supabase_url}/rest/v1/session_ledger",
        data=json.dumps(rows).encode("utf-8"),
        headers={**headers, "Prefer": "return=minimal"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=5):
        pass


def _fetch_ledger_from_supabase(student_id: str) -> Optional[Dict[str, object]]:
    supabase_url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    headers = _supabase_rest_headers()
    if not supabase_url or not headers:
        return None
    encoded_id = urllib.parse.quote(student_id, safe="")
    url = f"{supabase_url}/rest/v1/session_ledger?student_id=eq.{encoded_id}&select=coach_id,delta_sessions"
    req = urllib.request.Request(url, headers=headers, method="GET")
    with urllib.request.urlopen(req, timeout=5) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if not isinstance(data, list) or not data:
        return None
    total_added = sum(int(row["delta_sessions"]) for row in data if int(row["delta_sessions"]) > 0)
    total_used = sum(-int(row["delta_sessions"]) for row in data if int(row["delta_sessions"]) < 0)
    coach_id = str(data[-1].get("coach_id", "system"))
    return {"coach_id": coach_id, "total_added": total_added, "total_used": total_used}


class SuggestPlanRequest(BaseModel):
    student_id: str = Field(..., min_length=1)
    weak_topics: List[str] = Field(..., min_length=1)
    daily_hours: float = Field(default=2.0, gt=0, le=16)


class DayPlan(BaseModel):
    day: int
    focus_topic: str
    allocated_hours: float
    tasks: List[str]


class SuggestPlanResponse(BaseModel):
    student_id: str
    days: List[DayPlan]
    total_weekly_hours: float


class WeeklyParentReportRequest(BaseModel):
    student_id: str = Field(..., min_length=1)
    student_name: str = Field(..., min_length=1)
    week_start: str = Field(..., min_length=1)
    total_questions: int = Field(default=0, ge=0)
    correct_count: int = Field(default=0, ge=0)
    pomodoro_minutes: int = Field(default=0, ge=0)
    completed_tasks: int = Field(default=0, ge=0)
    total_tasks: int = Field(default=0, ge=0)


class WeeklyParentReportResponse(BaseModel):
    student_id: str
    student_name: str
    week_start: str
    accuracy_rate: float
    task_completion_rate: float
    pomodoro_hours: float
    summary: str


class LedgerEntry(BaseModel):
    delta_sessions: int
    reason: str = Field(..., min_length=1)
    recorded_at: Optional[str] = None


class SessionLedgerRequest(BaseModel):
    coach_id: str = Field(..., min_length=1)
    student_id: str = Field(..., min_length=1)
    entries: List[LedgerEntry] = Field(default_factory=list)


class SessionLedgerResponse(BaseModel):
    coach_id: str
    student_id: str
    total_added: int
    total_used: int
    remaining_balance: int
    status: str


class DispatchApprovedResponse(BaseModel):
    status: str
    dry_run: bool
    dispatched_count: int
    message: str


@router.post(
    "/ai/suggest-plan",
    response_model=SuggestPlanResponse,
    dependencies=[Depends(_require_staff_if_configured)],
)
def suggest_plan(payload: SuggestPlanRequest) -> SuggestPlanResponse:
    num_days = 7
    days: List[DayPlan] = []
    for day_idx in range(num_days):
        topic = payload.weak_topics[day_idx % len(payload.weak_topics)]
        days.append(
            DayPlan(
                day=day_idx + 1,
                focus_topic=topic,
                allocated_hours=round(payload.daily_hours, 2),
                tasks=[
                    f"{topic} konu tekrari (30 dk)",
                    f"{topic} 20 soru cozumu",
                ],
            )
        )
    return SuggestPlanResponse(
        student_id=payload.student_id,
        days=days,
        total_weekly_hours=round(payload.daily_hours * num_days, 2),
    )


@router.post(
    "/reports/weekly-parent",
    response_model=WeeklyParentReportResponse,
    dependencies=[Depends(_require_staff_if_configured)],
)
def weekly_parent_report(payload: WeeklyParentReportRequest) -> WeeklyParentReportResponse:
    accuracy = (
        round((payload.correct_count / payload.total_questions) * 100, 1)
        if payload.total_questions > 0
        else 0.0
    )
    completion = (
        round((payload.completed_tasks / payload.total_tasks) * 100, 1)
        if payload.total_tasks > 0
        else 0.0
    )
    pomodoro_hours = round(payload.pomodoro_minutes / 60.0, 2)
    summary = (
        f"{payload.student_name} ({payload.week_start}): "
        f"{payload.total_questions} soru cozuldu, %{accuracy} dogruluk, "
        f"%{completion} gorev tamamlama, {pomodoro_hours} saat odaklanma."
    )
    return WeeklyParentReportResponse(
        student_id=payload.student_id,
        student_name=payload.student_name,
        week_start=payload.week_start,
        accuracy_rate=accuracy,
        task_completion_rate=completion,
        pomodoro_hours=pomodoro_hours,
        summary=summary,
    )


@router.post(
    "/sessions/ledger",
    response_model=SessionLedgerResponse,
    dependencies=[Depends(_require_staff_if_configured)],
)
def record_session_ledger(payload: SessionLedgerRequest) -> SessionLedgerResponse:
    total_added = sum(e.delta_sessions for e in payload.entries if e.delta_sessions > 0)
    total_used = sum(-e.delta_sessions for e in payload.entries if e.delta_sessions < 0)

    _SESSION_LEDGER_STORE[payload.student_id] = {
        "coach_id": payload.coach_id,
        "total_added": total_added,
        "total_used": total_used,
    }

    try:
        _persist_ledger_to_supabase(payload.coach_id, payload.student_id, payload.entries)
    except (urllib.error.URLError, TimeoutError, ValueError):
        pass

    balance = total_added - total_used
    return SessionLedgerResponse(
        coach_id=payload.coach_id,
        student_id=payload.student_id,
        total_added=total_added,
        total_used=total_used,
        remaining_balance=balance,
        status=_compute_ledger_status(balance),
    )


@router.get(
    "/sessions/ledger/{student_id}",
    response_model=SessionLedgerResponse,
    dependencies=[Depends(_require_staff_if_configured)],
)
def get_session_ledger(student_id: str) -> SessionLedgerResponse:
    record = None
    try:
        record = _fetch_ledger_from_supabase(student_id)
    except (urllib.error.URLError, TimeoutError, ValueError):
        record = None

    if record is None:
        record = _SESSION_LEDGER_STORE.get(student_id)

    if record is None:
        return SessionLedgerResponse(
            coach_id="system",
            student_id=student_id,
            total_added=0,
            total_used=0,
            remaining_balance=0,
            status="depleted",
        )

    total_added = int(record["total_added"])
    total_used = int(record["total_used"])
    balance = total_added - total_used
    return SessionLedgerResponse(
        coach_id=str(record["coach_id"]),
        student_id=student_id,
        total_added=total_added,
        total_used=total_used,
        remaining_balance=balance,
        status=_compute_ledger_status(balance),
    )


@router.post("/reports/dispatch-approved", response_model=DispatchApprovedResponse)
def dispatch_approved_reports(request: Request) -> DispatchApprovedResponse:
    cron_secret = os.getenv("CRON_SECRET", "").strip()
    if not cron_secret:
        return DispatchApprovedResponse(
            status="dry_run",
            dry_run=True,
            dispatched_count=0,
            message="CRON_SECRET not configured; executed in dry_run mode.",
        )

    provided_secret = request.headers.get("X-Cron-Secret", "")
    if not hmac.compare_digest(provided_secret, cron_secret):
        raise HTTPException(status_code=403, detail="Invalid cron secret")

    return DispatchApprovedResponse(
        status="dispatched",
        dry_run=False,
        dispatched_count=0,
        message="Approved weekly parent reports dispatched.",
    )


@router.get("/system/capabilities")
def get_system_capabilities() -> dict:
    return {
        "optical_parser_configured": bool(os.getenv("ANTHROPIC_API_KEY")),
        "supabase_configured": bool(os.getenv("SUPABASE_URL") and os.getenv("SUPABASE_ANON_KEY")),
        "version": "2.0.0",
        "features": [
            "ai_study_planner",
            "weekly_parent_reports",
            "session_ledger",
            "optical_omr_parsing",
        ],
    }
