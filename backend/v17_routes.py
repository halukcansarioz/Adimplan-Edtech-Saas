import hmac
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, model_validator

router = APIRouter(prefix="/api/v1", tags=["v1.7"])

# Keyed by (signed-in user id, student id) so one coach cannot read another coach's entries.
_SESSION_LEDGER_STORE: Dict[tuple, Dict[str, object]] = {}


def _require_staff(request: Request) -> Optional[str]:
    """Verified user id of a coach or owner; None only in demo mode (Supabase not configured)."""
    return request.app.state.require_staff(request)


def _compute_ledger_status(balance: int) -> str:
    if balance > 0:
        return "active"
    if balance == 0:
        return "depleted"
    return "overdrawn"


def _supabase_rest_headers(token: Optional[str]) -> Optional[Dict[str, str]]:
    """Calls run as the signed-in user so row level security applies. No service role key."""
    supabase_url = os.getenv("SUPABASE_URL", "").strip()
    anon_key = os.getenv("SUPABASE_ANON_KEY", "").strip()
    if not supabase_url or not anon_key or not token:
        return None
    return {
        "apikey": anon_key,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }


def _bearer_token(request: Request) -> Optional[str]:
    return request.headers.get("Authorization", "").partition(" ")[2].strip() or None


def _is_production() -> bool:
    env = (os.getenv("ENV") or os.getenv("ENVIRONMENT") or "").strip().lower()
    return env in {"production", "prod"} or bool(os.getenv("RENDER"))


def _persist_ledger_to_supabase(
    coach_id: str, student_id: str, entries: List["LedgerEntry"], token: Optional[str]
) -> None:
    supabase_url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    headers = _supabase_rest_headers(token)
    if not supabase_url or not headers or not entries:
        return
    modern_rows = [
        {
            "coach_id": coach_id,
            "student_id": student_id,
            "delta_sessions": entry.delta_sessions,
            "reason": entry.reason,
        }
        for entry in entries
    ]
    modern_req = urllib.request.Request(
        f"{supabase_url}/rest/v1/session_ledger",
        data=json.dumps(modern_rows).encode("utf-8"),
        headers={**headers, "Prefer": "return=minimal"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(modern_req, timeout=5):
            return
    except urllib.error.HTTPError as exc:
        # Migration 026 predates delta_sessions. Retry once with the legacy
        # schema; migration 027 is not required for POST compatibility.
        if exc.code not in {400, 404, 422}:
            raise

    legacy_rows = [
        {
            "coach_id": coach_id,
            "student_id": student_id,
            "delta": entry.delta_sessions,
            "reason": entry.reason,
            "balance_after": 0,
        }
        for entry in entries
    ]
    legacy_req = urllib.request.Request(
        f"{supabase_url}/rest/v1/session_ledger",
        data=json.dumps(legacy_rows).encode("utf-8"),
        headers={**headers, "Prefer": "return=minimal"},
        method="POST",
    )
    with urllib.request.urlopen(legacy_req, timeout=5):
        pass


def _fetch_ledger_from_supabase(student_id: str, token: Optional[str]) -> Optional[Dict[str, object]]:
    supabase_url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    headers = _supabase_rest_headers(token)
    if not supabase_url or not headers:
        return None
    encoded_id = urllib.parse.quote(student_id, safe="")
    amount_column = "delta_sessions"
    try:
        url = f"{supabase_url}/rest/v1/session_ledger?student_id=eq.{encoded_id}&select=coach_id,{amount_column}"
        req = urllib.request.Request(url, headers=headers, method="GET")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code not in {400, 404, 422}:
            raise
        amount_column = "delta"
        url = f"{supabase_url}/rest/v1/session_ledger?student_id=eq.{encoded_id}&select=coach_id,{amount_column}"
        req = urllib.request.Request(url, headers=headers, method="GET")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    if not isinstance(data, list) or not data:
        return None
    total_added = sum(int(row[amount_column]) for row in data if int(row[amount_column]) > 0)
    total_used = sum(-int(row[amount_column]) for row in data if int(row[amount_column]) < 0)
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

    @model_validator(mode="after")
    def validate_counts(self) -> "WeeklyParentReportRequest":
        if self.correct_count > self.total_questions:
            raise ValueError("correct_count cannot exceed total_questions")
        if self.completed_tasks > self.total_tasks:
            raise ValueError("completed_tasks cannot exceed total_tasks")
        return self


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
    dependencies=[Depends(_require_staff)],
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
                    f"{topic} konu tekrarı (30 dk)",
                    f"{topic} 20 soru çözümü",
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
    dependencies=[Depends(_require_staff)],
)
def weekly_parent_report(payload: WeeklyParentReportRequest) -> WeeklyParentReportResponse:
    accuracy = round((payload.correct_count / payload.total_questions) * 100, 1) if payload.total_questions > 0 else 0.0
    completion = round((payload.completed_tasks / payload.total_tasks) * 100, 1) if payload.total_tasks > 0 else 0.0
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
)
def record_session_ledger(
    payload: SessionLedgerRequest,
    request: Request,
    user_id: Optional[str] = Depends(_require_staff),
) -> SessionLedgerResponse:
    # The signed-in user is the coach; a client-supplied id is only used in demo mode.
    coach_id = user_id or payload.coach_id
    total_added = sum(e.delta_sessions for e in payload.entries if e.delta_sessions > 0)
    total_used = sum(-e.delta_sessions for e in payload.entries if e.delta_sessions < 0)

    try:
        _persist_ledger_to_supabase(coach_id, payload.student_id, payload.entries, _bearer_token(request))
    except (urllib.error.URLError, TimeoutError, ValueError):
        if _is_production():
            raise HTTPException(status_code=502, detail="Seans kaydi veritabanina yazilamadi. Lutfen tekrar deneyin.")

    ledger_key = (user_id, payload.student_id)
    previous = _SESSION_LEDGER_STORE.get(ledger_key)
    if previous is None:
        cumulative_added = total_added
        cumulative_used = total_used
    else:
        cumulative_added = int(previous["total_added"]) + total_added
        cumulative_used = int(previous["total_used"]) + total_used

    _SESSION_LEDGER_STORE[ledger_key] = {
        "coach_id": coach_id,
        "total_added": cumulative_added,
        "total_used": cumulative_used,
    }

    balance = cumulative_added - cumulative_used
    return SessionLedgerResponse(
        coach_id=coach_id,
        student_id=payload.student_id,
        total_added=cumulative_added,
        total_used=cumulative_used,
        remaining_balance=balance,
        status=_compute_ledger_status(balance),
    )


@router.get(
    "/sessions/ledger/{student_id}",
    response_model=SessionLedgerResponse,
)
def get_session_ledger(
    student_id: str,
    request: Request,
    user_id: Optional[str] = Depends(_require_staff),
) -> SessionLedgerResponse:
    record = None
    try:
        record = _fetch_ledger_from_supabase(student_id, _bearer_token(request))
    except (urllib.error.URLError, TimeoutError, ValueError):
        if _is_production():
            raise HTTPException(status_code=502, detail="Seans kaydi veritabanindan okunamadi.")
        record = None

    if record is None and not _is_production():
        record = _SESSION_LEDGER_STORE.get((user_id, student_id))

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
        status="not_implemented",
        dry_run=True,
        dispatched_count=0,
        message="No reports were sent: automatic weekly dispatch is not implemented yet.",
    )


@router.get("/system/capabilities")
def get_system_capabilities() -> dict:
    exam_groups = ["LGS", "TYT", "AYT", "YDT", "KPSS", "DGS", "ALES", "YDS"]
    active_modules = [
        "study_plan",
        "weekly_parent_report",
        "session_ledger",
        "pomodoro",
        "question_logs",
        "pwa_offline_sync",
    ]
    return {
        "status": "ok",
        "exam_groups": exam_groups,
        "exam_group_count": len(exam_groups),
        "active_modules": active_modules,
    }
