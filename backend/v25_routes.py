import inspect
import os
import uuid
from datetime import datetime, timezone
from typing import Any, Literal, Optional

import httpx
from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1", tags=["v25-messaging-billing"])

ALLOWED_ROLES = {"coach", "student", "admin"}

PLAN_CATALOG: list[dict[str, Any]] = [
    {
        "id": "trial",
        "name": "Deneme",
        "student_limit": 5,
        "monthly_try": 0,
        "features": ["5 ogrenci", "Temel takip"],
    },
    {
        "id": "mini",
        "name": "Mini",
        "student_limit": 5,
        "monthly_try": 700,
        "features": ["5 ogrenci", "Haftalik planlama"],
    },
    {
        "id": "baslangic",
        "name": "Baslangic",
        "student_limit": 15,
        "monthly_try": 1200,
        "features": ["15 ogrenci", "Deneme analizi"],
    },
    {
        "id": "orta",
        "name": "Orta",
        "student_limit": 25,
        "monthly_try": 1800,
        "features": ["25 ogrenci", "Koc-ogrenci mesajlasma"],
    },
    {
        "id": "profesyonel",
        "name": "Profesyonel",
        "student_limit": 60,
        "monthly_try": 3000,
        "features": ["60 ogrenci", "Optik okuma ve raporlama"],
    },
    {
        "id": "kurumsal",
        "name": "Kurumsal",
        "student_limit": 10000,
        "monthly_try": 0,
        "features": ["Sinirsiz ogrenci", "Oncelikli destek"],
    },
]

_VALID_PLAN_IDS = {plan["id"] for plan in PLAN_CATALOG}
_MEMORY_MESSAGES: list[dict[str, Any]] = []


class UpgradeRequest(BaseModel):
    tenant_id: str
    requested_plan: str
    contact_note: str = ""


class MessageCreate(BaseModel):
    tenant_id: str
    student_id: str
    sender_role: str
    sender_name: str
    body: str


def _supabase_config() -> tuple[str, str] | None:
    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if url and key:
        return url, key
    return None

def _supabase_auth_configured() -> bool:
    url = os.getenv("SUPABASE_URL", "").strip()
    key = (os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or "").strip()
    return bool(url and key)


def _is_production() -> bool:
    env = (os.getenv("ENV") or os.getenv("ENVIRONMENT") or "").strip().lower()
    return env in {"production", "prod"} or bool(os.getenv("RENDER"))
    

async def _require_staff_if_prod(request: Request, tenant_id: Optional[str]) -> None:
    if not _supabase_auth_configured():
        if _is_production():
            raise HTTPException(
                status_code=503,
                detail="Yetkilendirme yapilandirmasi eksik",
            )
        return
    if not (tenant_id or "").strip():
        raise HTTPException(status_code=400, detail="tenant_id zorunludur")
    checker = getattr(request.app.state, "require_tenant_staff", None)
    if not callable(checker):
        raise HTTPException(status_code=503, detail="Yetkilendirme denetimi yapilandirilmamis")
    result = checker(request, tenant_id.strip())
    if inspect.isawaitable(result):
        await result


async def _require_staff_any_tenant_if_prod(request: Request) -> None:
    if not _supabase_auth_configured():
        if _is_production():
            raise HTTPException(
               status_code=503,
               detail="Yetkilendirme yapilandirmasi eksik",
            )
        return
    auth = (request.headers.get("Authorization") or "").strip()
    if not auth:
        raise HTTPException(status_code=401, detail="Yetkilendirme gerekli")

    checker = getattr(request.app.state, "require_staff", None)
    if not callable(checker):
        raise HTTPException(status_code=503, detail="Yetkilendirme denetimi yapilandirilmamis")
    result = checker(request)
    if inspect.isawaitable(result):
        await result
        

@router.get("/billing/plans")
def get_billing_plans() -> dict[str, Any]:
    return {"ok": True, "plans": PLAN_CATALOG}


@router.post("/billing/upgrade-request")
async def create_upgrade_request(payload: UpgradeRequest, request: Request) -> dict[str, Any]:
    await _require_staff_if_prod(request, payload.tenant_id)
    if payload.requested_plan not in _VALID_PLAN_IDS:
        raise HTTPException(status_code=400, detail="Gecersiz plan secimi")
    return {
        "ok": True,
        "status": "received",
        "requested_plan": payload.requested_plan,
    }


class CheckoutSessionRequest(BaseModel):
    tenant_id: str
    plan_code: str
    billing_cycle: Literal["monthly", "yearly"] = "monthly"
    email: Optional[str] = None


@router.post("/billing/checkout-session")
async def create_checkout_session(payload: CheckoutSessionRequest, request: Request) -> dict[str, Any]:
    await _require_staff_if_prod(request, payload.tenant_id)
    plan_code = (payload.plan_code or "").strip().lower()
    if plan_code in ("trial", "kurumsal"):
        raise HTTPException(status_code=400, detail="Gecersiz veya online odeme disi plan")
    plan = next((item for item in PLAN_CATALOG if item.get("id") == plan_code), None)
    if plan is None:
        raise HTTPException(status_code=400, detail="Gecersiz plan secimi")
    monthly = int(plan["monthly_try"])
    amount_try = round(monthly * 12 * 0.8) if payload.billing_cycle == "yearly" else monthly
    if os.getenv("STRIPE_SECRET_KEY", "").strip():
        provider = "stripe"
    elif os.getenv("IYZICO_API_KEY", "").strip():
        provider = "iyzico"
    else:
        provider = "manual_whatsapp"
    reference = f"AP-PAY-{os.urandom(6).hex().upper()}"
    return {
        "ok": True,
        "reference": reference,
        "plan_code": plan_code,
        "billing_cycle": payload.billing_cycle,
        "amount_try": amount_try,
        "currency": "TRY",
        "provider": provider,
    }

@router.get("/messages")
async def list_messages(
    request: Request,
    tenant_id: str = Query(..., min_length=1),
    student_id: Optional[str] = Query(default=None),
) -> dict[str, Any]:
    await _require_staff_if_prod(request, tenant_id)
    cfg = _supabase_config()
    if not cfg:
        items = [
            m
            for m in _MEMORY_MESSAGES
            if m["tenant_id"] == tenant_id
            and (student_id is None or m["student_id"] == student_id)
        ]
        return {"ok": True, "messages": items}

    url, key = cfg
    params: dict[str, str] = {
        "tenant_id": f"eq.{tenant_id}",
        "order": "created_at.desc",
    }
    if student_id:
        params["student_id"] = f"eq.{student_id}"
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
    }
    try:
        resp = httpx.get(
            f"{url}/rest/v1/coach_student_messages",
            params=params,
            headers=headers,
            timeout=10.0,
        )
        resp.raise_for_status()
        return {"ok": True, "messages": resp.json()}
    except Exception:
        raise HTTPException(status_code=502, detail="Mesajlar alinamadi")


@router.post("/messages")
async def create_message(payload: MessageCreate, request: Request) -> dict[str, Any]:
    await _require_staff_if_prod(request, payload.tenant_id)
    if payload.sender_role not in ALLOWED_ROLES:
        raise HTTPException(status_code=400, detail="Gecersiz gonderen rolu")
    if not payload.body.strip() or not payload.tenant_id.strip() or not payload.student_id.strip() or not payload.sender_name.strip():
        raise HTTPException(status_code=400, detail="Mesaj alanlari bos olamaz")

    cfg = _supabase_config()
    record = {
        "id": str(uuid.uuid4()),
        "tenant_id": payload.tenant_id,
        "student_id": payload.student_id,
        "sender_role": payload.sender_role,
        "sender_name": payload.sender_name.strip(),
        "body": payload.body.strip(),
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    if not cfg:
        _MEMORY_MESSAGES.append(record)
        return {"ok": True, "message": record}

    url, key = cfg
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }
    try:
        resp = httpx.post(
            f"{url}/rest/v1/coach_student_messages",
            json={
                "tenant_id": payload.tenant_id,
                "student_id": payload.student_id,
                "sender_role": payload.sender_role,
                "sender_name": payload.sender_name.strip(),
                "body": payload.body.strip(),
            },
            headers=headers,
            timeout=10.0,
        )
        resp.raise_for_status()
        rows = resp.json()
        return {"ok": True, "message": rows[0] if rows else record}
    except Exception:
        raise HTTPException(status_code=502, detail="Mesaj kaydedilemedi")


@router.patch("/messages/{message_id}/read")
async def mark_message_read(message_id: str, request: Request, tenant_id: Optional[str] = Query(default=None)) -> dict[str, Any]:
    await _require_staff_if_prod(request, tenant_id)
    cfg = _supabase_config()
    if not cfg:
        for msg in _MEMORY_MESSAGES:
            if msg["id"] == message_id:
                msg["is_read"] = True
                return {"ok": True, "id": message_id, "is_read": True}
        raise HTTPException(status_code=404, detail="Mesaj bulunamadi")

    url, key = cfg
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
    }
    try:
        resp = httpx.patch(
            f"{url}/rest/v1/coach_student_messages",
            params={"id": f"eq.{message_id}", "tenant_id": f"eq.{(tenant_id or '').strip()}"},
            json={"is_read": True},
            headers=headers,
            timeout=10.0,
        )
        resp.raise_for_status()
        return {"ok": True, "id": message_id, "is_read": True}
    except Exception:
        raise HTTPException(status_code=502, detail="Mesaj guncellenemedi")

_MEMORY_BUG_REPORTS: list[dict[str, Any]] = []


class BugReportCreate(BaseModel):
    category: Optional[str] = "general"
    description: Optional[str] = ""
    page_path: Optional[str] = ""
    viewport: Optional[str] = ""
    contact: Optional[str] = None


@router.post("/bug-reports")
def create_bug_report(payload: BugReportCreate) -> dict[str, Any]:
    try:
        desc = (payload.description or "").strip()
        if not desc:
            raise HTTPException(status_code=400, detail="Aciklama bos olamaz")

        ticket_id = f"AP-BUG-{uuid.uuid4().hex[:8].upper()}"
        record = {
            "ticket_id": ticket_id,
            "category": (payload.category or "general").strip() or "general",
            "description": desc,
            "page_path": (payload.page_path or "").strip(),
            "viewport": (payload.viewport or "").strip(),
            "contact": (payload.contact or "").strip() if payload.contact else None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        _MEMORY_BUG_REPORTS.append(record)
        return {"ok": True, "ticket_id": ticket_id}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Hata bildirimi kaydedilemedi")

class BugReportStatusUpdate(BaseModel):
    status: str


_VALID_BUG_STATUSES = {"open", "in_progress", "resolved"}


@router.get("/bug-reports")
async def list_bug_reports(request: Request) -> dict[str, Any]:
    await _require_staff_any_tenant_if_prod(request)
    return {"ok": True, "reports": list(reversed(_MEMORY_BUG_REPORTS))}


@router.patch("/bug-reports/{ticket_id}")
async def update_bug_report_status(
    ticket_id: str,
    payload: BugReportStatusUpdate,
    request: Request,
) -> dict[str, Any]:
    await _require_staff_any_tenant_if_prod(request)
    new_status = (payload.status or "").strip()
    if new_status not in _VALID_BUG_STATUSES:
        raise HTTPException(status_code=400, detail="Gecersiz durum")
    for item in _MEMORY_BUG_REPORTS:
        if item.get("ticket_id") == ticket_id:
            item["status"] = new_status
            return {"ok": True, "ticket_id": ticket_id, "status": new_status, "report": item}
    raise HTTPException(status_code=404, detail="Hata bildirimi bulunamadi")
