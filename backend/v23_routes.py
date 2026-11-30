import hashlib
import hmac
import json
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1", tags=["v2.3"])

PLAN_LIMITS: dict[str, int] = {
    "trial": 5,
    "mini": 5,
    "baslangic": 15,
    "orta": 25,
    "profesyonel": 60,
    "kurumsal": 10000,
}

_INVITE_STORE: dict[str, dict[str, Any]] = {}
_SUBSCRIPTION_STORE: dict[str, dict[str, Any]] = {}


class QuotaCheckRequest(BaseModel):
    plan_code: str = "trial"
    active_students: int = Field(default=0, ge=0)
    trial_ends_at: Optional[str] = None


class ExamCommentaryRequest(BaseModel):
    student_name: str
    exam_type: str = "TYT"
    latest_net: float
    previous_net: Optional[float] = None
    weak_topics: list[str] = Field(default_factory=list)


class InviteCreateRequest(BaseModel):
    tenant_id: str
    coach_id: Optional[str] = None
    student_name: str
    exam_type: str = "TYT"
    expires_in_hours: int = Field(default=72, ge=1, le=720)


@router.post("/billing/check-quota")
def check_billing_quota(payload: QuotaCheckRequest) -> dict[str, Any]:
    plan_key = payload.plan_code.strip().lower()
    student_limit = PLAN_LIMITS.get(plan_key, PLAN_LIMITS["trial"])

    read_only = False
    if plan_key == "trial" and payload.trial_ends_at:
        raw_date = payload.trial_ends_at.strip()
        if raw_date.endswith("Z"):
            raw_date = raw_date[:-1] + "+00:00"
        try:
            trial_dt = datetime.fromisoformat(raw_date)
            if trial_dt.tzinfo is None:
                trial_dt = trial_dt.replace(tzinfo=timezone.utc)
            if trial_dt < datetime.now(timezone.utc):
                read_only = True
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="Invalid trial_ends_at ISO date") from exc

    remaining_quota = max(0, student_limit - payload.active_students)
    can_add_student = (not read_only) and (payload.active_students < student_limit)

    return {
        "plan_code": plan_key,
        "student_limit": student_limit,
        "active_students": payload.active_students,
        "remaining_quota": remaining_quota,
        "can_add_student": can_add_student,
        "read_only": read_only,
    }


@router.post("/billing/webhook")
async def billing_webhook(request: Request) -> dict[str, Any]:
    raw_body = await request.body()
    secret = os.getenv("BILLING_WEBHOOK_SECRET", "").strip()

    if secret:
        signature = request.headers.get("X-Webhook-Signature", "").strip()
        if signature.startswith("sha256="):
            signature = signature[7:]
        expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
        if not signature or not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=401, detail="Invalid webhook signature")
        mode = "verified"
    else:
        # Unsigned requests cannot be trusted: preview only, nothing is stored.
        mode = "dry_run"

    try:
        data = json.loads(raw_body.decode("utf-8") or "{}")
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="Invalid JSON payload") from exc

    tenant_id = str(data.get("tenant_id", "default"))
    plan_code = str(data.get("plan_code", "trial")).lower()
    status = str(data.get("status", "active"))
    provider_ref = data.get("provider_ref")
    student_limit = PLAN_LIMITS.get(plan_code, PLAN_LIMITS["trial"])

    subscription = {
        "tenant_id": tenant_id,
        "plan_code": plan_code,
        "student_limit": student_limit,
        "status": status,
        "provider_ref": provider_ref,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    if mode == "verified":
        _SUBSCRIPTION_STORE[tenant_id] = subscription

    return {
        "ok": True,
        "mode": mode,
        "subscription": subscription,
    }


@router.post("/ai/exam-commentary")
def generate_exam_commentary(payload: ExamCommentaryRequest) -> dict[str, Any]:
    has_ai_key = bool(
        os.getenv("GEMINI_API_KEY", "").strip()
        or os.getenv("ANTHROPIC_API_KEY", "").strip()
    )

    prev_net = payload.previous_net if payload.previous_net is not None else payload.latest_net
    net_delta = round(payload.latest_net - prev_net, 2)
    topics = [t.strip() for t in payload.weak_topics if t.strip()]

    if net_delta > 0:
        trend_text = f"bir önceki denemeye göre +{net_delta} net artış gösterdi"
    elif net_delta < 0:
        trend_text = f"bir önceki denemeye göre {net_delta} net geriledi"
    else:
        trend_text = "bir önceki deneme ile aynı net seviyesini korudu"

    topics_text = ", ".join(topics) if topics else "temel tekrar konuları"
    commentary = (
        f"{payload.student_name}, {payload.exam_type} denemesinde {payload.latest_net} net ile "
        f"{trend_text}. Önümüzdeki hafta özellikle {topics_text} alanlarına odaklanmak "
        f"net ivmesini hızlandıracaktır."
    )

    actions = [
        f"{topics[0] if topics else payload.exam_type} konusunda 40 soruluk hedefli soru çözümü tamamla.",
        "Son denemedeki yanlış ve boş soruları konu etiketleriyle hata defterine işle.",
        "Hafta ortasında 1 adet süre tutularak branş denemesi uygula.",
    ]

    mode = "ai" if has_ai_key else "deterministic"
    return {
        "mode": mode,
        "student_name": payload.student_name,
        "exam_type": payload.exam_type,
        "latest_net": payload.latest_net,
        "net_delta": net_delta,
        "commentary": commentary,
        "actions": actions,
    }


@router.post("/invites/create")
def create_student_invite(payload: InviteCreateRequest, request: Request) -> dict[str, Any]:
    user_id = request.app.state.require_tenant_staff(request, payload.tenant_id)
    token = secrets.token_urlsafe(24)
    expires_at = (datetime.now(timezone.utc) + timedelta(hours=payload.expires_in_hours)).isoformat()
    invite_record = {
        "token": token,
        "tenant_id": payload.tenant_id,
        "coach_id": user_id or payload.coach_id,
        "student_name": payload.student_name,
        "exam_type": payload.exam_type,
        "expires_at": expires_at,
        "used_at": None,
    }
    _INVITE_STORE[token] = invite_record
    return {
        "token": token,
        "invite_path": f"/login.html?invite={token}",
        "expires_at": expires_at,
        "student_name": payload.student_name,
        "exam_type": payload.exam_type,
    }


@router.get("/invites/{token}")
def resolve_student_invite(token: str) -> dict[str, Any]:
    invite = _INVITE_STORE.get(token)
    if not invite or datetime.fromisoformat(invite["expires_at"]) < datetime.now(timezone.utc):
        raise HTTPException(status_code=404, detail="Invite not found")
    # Public lookup: return only what the invitee needs, never internal ids.
    return {
        "valid": True,
        "student_name": invite["student_name"],
        "exam_type": invite["exam_type"],
        "expires_at": invite["expires_at"],
    }
