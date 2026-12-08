import hashlib
import hmac
import inspect
import json
import os
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/v1", tags=["v26-ai-whatsapp-billing"])


def _is_production() -> bool:
    env = (os.getenv("ENV") or os.getenv("ENVIRONMENT") or "").strip().lower()
    return env in {"production", "prod"} or bool(os.getenv("RENDER"))


def _require_staff(request: Request) -> Optional[str]:
    checker = getattr(request.app.state, "require_staff", None)
    if not callable(checker):
        if _is_production():
            raise HTTPException(status_code=503, detail="Yetkilendirme servisi hazir degil")
        return None
    return checker(request)


async def _require_tenant_staff(request: Request, tenant_id: str) -> Optional[str]:
    if not tenant_id.strip():
        raise HTTPException(status_code=400, detail="tenant_id zorunludur")
    configured = bool(
        os.getenv("SUPABASE_URL", "").strip()
        and (os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or "").strip()
    )
    if not configured:
        if _is_production():
            raise HTTPException(status_code=503, detail="Yetkilendirme servisi hazir degil")
        return None
    checker = getattr(request.app.state, "require_tenant_staff", None)
    if not callable(checker):
        raise HTTPException(status_code=503, detail="Yetkilendirme denetimi yapilandirilmamis")
    result = checker(request, tenant_id)
    if inspect.isawaitable(result):
        result = await result
    return result


class WrongQuestionAnalyzeRequest(BaseModel):
    subject: str = Field(default="", max_length=80)
    image_base64: str = Field(default="", max_length=2_500_000)
    note: str = Field(default="", max_length=500)


class ParentWhatsAppQueueRequest(BaseModel):
    tenant_id: str = Field(..., min_length=1, max_length=80)
    student_id: str = Field(..., min_length=1, max_length=80)
    parent_phone: str = Field(..., min_length=7, max_length=32, pattern=r"^[+0-9(). -]+$")
    summary_text: str = Field(..., min_length=1, max_length=1500)


@router.post("/ai/analyze-wrong-question")
def analyze_wrong_question(payload: WrongQuestionAnalyzeRequest, request: Request) -> Dict[str, Any]:
    """Analyze an uploaded wrong-question photo/note via Gemini Vision when GEMINI_API_KEY is configured."""
    _require_staff(request)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY tanimli olmadigi icin gorsel konu analizi su an devre disi.",
        )

    parts: List[Dict[str, Any]] = [
        {
            "text": (
                "Bu YKS/LGS sorusunu kisaca analiz et ve JSON don: "
                "{'subject': '...', 'topic': '...', 'error_type': 'Bilgi Eksigi|Dikkat Hatasi|Sure', "
                "'suggested_task': '...'}. Ders ipucu: "
                + (payload.subject or "Belirtilmedi")
                + ". Ogrenci notu: "
                + (payload.note or "-")
            )
        }
    ]
    if payload.image_base64 and "," in payload.image_base64:
        header, b64 = payload.image_base64.split(",", 1)
        mime = "image/jpeg"
        if "image/png" in header:
            mime = "image/png"
        parts.append({"inline_data": {"mime_type": mime, "data": b64}})

    body = json.dumps({"contents": [{"parts": parts}]}).encode("utf-8")
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key}"
    )
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="Analiz servisine ulasilamadi") from exc

    text_out = ""
    candidates = data.get("candidates") or []
    if candidates:
        cparts = (candidates[0].get("content") or {}).get("parts") or []
        if cparts:
            text_out = str(cparts[0].get("text") or "")

    return {"ok": True, "analysis_text": text_out}


@router.post("/whatsapp/parent-queue")
async def queue_parent_whatsapp(payload: ParentWhatsAppQueueRequest, request: Request) -> Dict[str, Any]:
    """Queue a parent summary message for WhatsApp Business Cloud API when configured."""
    staff_id = await _require_tenant_staff(request, payload.tenant_id.strip())
    wa_token = os.getenv("WHATSAPP_CLOUD_TOKEN", "").strip()
    wa_phone_id = os.getenv("WHATSAPP_PHONE_NUMBER_ID", "").strip()
    if not wa_token or not wa_phone_id:
        return {
            "ok": True,
            "queued": False,
            "mode": "preview",
            "staff_id": staff_id,
            "student_id": payload.student_id,
            "message": "WHATSAPP_CLOUD_TOKEN tanimli olmadigi icin mesaj onizleme modunda hazirlandi.",
        }

    digits = "".join(ch for ch in payload.parent_phone if ch.isdigit())
    if not 7 <= len(digits) <= 15:
        raise HTTPException(status_code=400, detail="Gecerli bir telefon numarasi girin")
    body = json.dumps(
        {
            "messaging_product": "whatsapp",
            "to": digits,
            "type": "text",
            "text": {"body": payload.summary_text},
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        f"https://graph.facebook.com/v20.0/{wa_phone_id}/messages",
        data=body,
        headers={
            "Authorization": f"Bearer {wa_token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            wa_resp = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="WhatsApp API gonderimi basarisiz") from exc

    return {"ok": True, "queued": True, "mode": "live", "wa_response": wa_resp}


@router.post("/billing/iyzico-webhook")
async def iyzico_webhook(request: Request) -> Dict[str, Any]:
    """Verify HMAC-SHA256 iyzico webhook signature before processing subscription events."""
    secret = os.getenv("IYZICO_SECRET_KEY", "").strip()
    if not secret:
        raise HTTPException(status_code=503, detail="IYZICO_SECRET_KEY yapilandirilmamis")

    raw_body = await request.body()
    sig = (request.headers.get("X-IYZ-SIGNATURE-V3") or "").strip()
    expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    if not sig or not hmac.compare_digest(sig, expected):
        raise HTTPException(status_code=401, detail="Gecersiz webhook imzasi")

    try:
        event = json.loads(raw_body.decode("utf-8"))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Gecersiz JSON") from exc

    return {
        "ok": True,
        "received_event": str(event.get("iyziEventType") or "unknown"),
    }
