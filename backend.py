import json
import os
import re
from datetime import date
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

ENV_PATH = Path(__file__).resolve().parent / ".env"

STOP_WORDS = {
    "what", "when", "where", "which", "who", "whom", "whose", "why", "how",
    "are", "was", "were", "is", "am", "be", "been", "being",
    "have", "has", "had", "do", "does", "did",
    "will", "would", "could", "should", "can", "may", "might", "must",
    "the", "and", "for", "with", "from", "that", "this", "these", "those",
    "there", "their", "they", "them", "you", "your", "yours", "my", "mine",
    "me", "our", "ours", "she", "her", "hers", "he", "him", "his", "its",
    "all", "any", "some", "give", "tell", "show", "get", "please", "about",
    "info", "details", "detail", "data", "check", "know", "need", "want",
    "current", "currently", "active", "list", "see", "find", "explain",
}


def load_gemini_api_key() -> str:
    for env_var in ("GEMINI_API_KEY", "VITE_GEMINI_API_KEY"):
        val = os.getenv(env_var, "").strip()
        if val:
            return val
    if ENV_PATH.exists():
        try:
            for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
                m = re.match(r"^\s*(?:VITE_)?GEMINI_API_KEY\s*=\s*(.+?)\s*$", line)
                if m and m.group(1):
                    return m.group(1).strip().strip('"').strip("'")
        except OSError:
            pass
    return ""


def calc_age(dob_str: Optional[str]) -> Optional[int]:
    if not dob_str:
        return None
    try:
        parts = [int(x) for x in dob_str.split("-")]
        born = date(parts[0], parts[1], parts[2])
        today = date.today()
        return max(0, today.year - born.year - ((today.month, today.day) < (born.month, born.day)))
    except Exception:
        return None


def score_match(keywords: List[str], text: str) -> int:
    if not keywords or not text:
        return 0
    lowered = text.lower()
    words = set(re.split(r"[^a-z0-9]+", lowered))
    score = 0
    for kw in keywords:
        if kw in words:
            score += 2
        elif len(kw) >= 4 and kw in lowered:
            score += 1
    return score


def smart_local_fallback(query: str, p: Optional[Dict[str, Any]], session_role: Optional[str], doctor_profile: Optional[Dict[str, Any]]) -> str:
    raw = (query or "").strip()
    q = raw.lower()
    keywords = [w for w in re.split(r"[^a-z0-9\u0900-\u0D7F]+", q) if len(w) >= 2 and w not in STOP_WORDS]

    if session_role == "doctor" and doctor_profile and not p:
        if any(g in q for g in ("hi", "hello", "hey", "help", "what can you do")):
            return (
                f"Hello {doctor_profile.get('fullName', 'Doctor')}! You are logged into the Hospital / Doctor Portal "
                f"({doctor_profile.get('hospitalName', '')}).\n"
                "• Unlock a patient record using their Health ID and Consent Access Token to ask about their reports, dosages, or CareLoops."
            )
        return (
            f"Logged in as {doctor_profile.get('fullName', 'Doctor')} ({doctor_profile.get('id', '')}). "
            "No patient record is currently unlocked on this page."
        )

    if not p:
        return "This information is not available in your current medical records. Please log in to view your account data."

    full_name = p.get("fullName", "Patient")
    pid = p.get("id", "")
    meds = p.get("medicines") or []
    active_meds = [m for m in meds if m.get("status") == "active"]
    past_meds = [m for m in meds if m.get("status") != "active"]
    records = p.get("records") or []
    loops = p.get("careLoops") or []
    open_loops = [c for c in loops if c.get("status") != "completed"]
    children = p.get("children") or []
    audit_log = p.get("auditLog") or []

    # Greetings & Help
    if re.fullmatch(r"(hi|hello|hey|namaste|good morning|good evening|good afternoon)[!.\s]*", q) or "what can you do" in q or q == "help":
        return (
            f"Hello {full_name} ({pid})! I can answer questions using your current logged-in records:\n"
            f"• Medical Reports ({len(records)}): {', '.join(r.get('title', '') for r in records[:3]) or 'None'}\n"
            f"• Active Medications ({len(active_meds)}): {', '.join(m.get('name', '') for m in active_meds[:3]) or 'None'}\n"
            f"• Open CareLoops / Referrals ({len(open_loops)}): {', '.join(c.get('title', '') for c in open_loops[:3]) or 'None'}\n"
            f"• Insurance & Profile: {p.get('insuranceProvider', 'N/A')} ({p.get('policyNumber', 'N/A')})"
        )

    # Medical diagnosis / treatment change boundary
    if any(k in q for k in ("diagnose", "diagnosis", "should i stop", "change my dose", "prescribe me", "what disease do i have")):
        return (
            "I am an informational record helper, not a doctor, so I cannot provide a medical diagnosis or change your treatment.\n"
            f"• Your current active medications on file: {', '.join(f'{m.get('name')} ({m.get('dosage')})' for m in active_meds) or 'None'}.\n"
            "• Please consult your attending physician before making any clinical or dosage decisions."
        )

    # Insurance summary
    if any(k in q for k in ("insurance", "claim", "policy", "fhir", "nhcx", "summarize my history for insurance")):
        verified = [r for r in records if r.get("status") == "verified"]
        lines = [
            f"Insurance-Ready Summary for {full_name} ({pid}):",
            f"• Provider & Policy: {p.get('insuranceProvider', 'N/A')} — Policy {p.get('policyNumber', 'N/A')}",
            f"• Verified Reports ({len(verified)}):",
        ]
        for r in verified:
            lines.append(f"  - {r.get('date')} | {r.get('title')} ({r.get('facility')}): {r.get('summary')}")
        lines.append(f"• Active Medications ({len(active_meds)}):")
        for m in active_meds:
            lines.append(f"  - {m.get('name')} {m.get('dosage')} — {m.get('schedule')} ({m.get('purpose')})")
        return "\n".join(lines)

    # Demographic / Contact fields (word-boundary matched so 'dosage' never matches 'age')
    if re.search(r"\bname\b", q) and not any(k in q for k in ("drug", "med", "child", "doctor", "report")):
        return f"• Patient Name: {full_name} (Health ID: {pid})"
    if re.search(r"\b(age|old|dob|birth)\b", q):
        age = calc_age(p.get("dob"))
        return f"• Date of Birth: {p.get('dob', 'Not specified')}" + (f" ({age} years old)" if age is not None else "")
    if re.search(r"\bblood\b", q):
        return f"• Blood Group for {full_name}: {p.get('bloodGroup', 'Not specified')}"
    if re.search(r"\bemergency\b", q):
        return f"• Emergency Contact for {full_name}: {p.get('emergencyContact', 'Not specified')}"
    if re.search(r"\baddress\b", q):
        return f"• Address: {p.get('address', 'Not specified')}"
    if re.search(r"\b(phone|mobile)\b", q):
        return f"• Phone: {p.get('phone', 'Not specified')}"
    if re.search(r"\bemail\b", q):
        return f"• Email: {p.get('email', 'Not specified')}"
    if re.search(r"\babha\b", q):
        return f"• ABHA ID: {p.get('abhaId') or 'Not linked'}"
    if re.search(r"\b(token|consent)\b", q):
        return f"• Active Consent Token ({pid}): {p.get('consentToken') or 'No active token'}"
    if re.search(r"\baudit\b", q):
        if not audit_log:
            return "This information is not available in your current medical records."
        return "Security & Access Audit Log:\n" + "\n".join(
            f"• {a.get('timestamp')} — {a.get('actor')} ({a.get('method')}): {a.get('scope')}" for a in audit_log[:5]
        )

    # Doctors / Facilities
    if any(k in q for k in ("doctor", "physician", "prescriber")):
        docs = sorted({*(r.get("doctor") for r in records if r.get("doctor")), *(m.get("prescribedBy") for m in meds if m.get("prescribedBy"))})
        if not docs:
            return "This information is not available in your current medical records."
        return f"• Doctors listed in {full_name}'s records: {', '.join(docs)}"

    # Best-match scoring across Medicines, Reports, CareLoops
    best_med, best_med_sc = None, 0
    for m in meds:
        sc = score_match(keywords, f"{m.get('name','')} {m.get('dosage','')} {m.get('purpose','')} {m.get('schedule','')}")
        if sc > best_med_sc:
            best_med, best_med_sc = m, sc

    best_rec, best_rec_sc = None, 0
    for r in records:
        sc = score_match(keywords, f"{r.get('title','')} {r.get('category','')} {r.get('summary','')} {' '.join(r.get('findings') or [])}")
        if sc > best_rec_sc:
            best_rec, best_rec_sc = r, sc

    best_loop, best_loop_sc = None, 0
    for c in loops:
        sc = score_match(keywords, f"{c.get('title','')} {c.get('notes','')} {c.get('qrToken','')} {c.get('status','')}")
        if sc > best_loop_sc:
            best_loop, best_loop_sc = c, sc

    if best_med_sc >= 2 and best_med_sc >= best_rec_sc and best_med_sc >= best_loop_sc:
        return (
            f"Medication Record — {best_med.get('name')} ({best_med.get('status')}):\n"
            f"• Dosage: {best_med.get('dosage')}\n"
            f"• Schedule: {best_med.get('schedule')}\n"
            f"• Purpose: {best_med.get('purpose')}\n"
            f"• Prescribed By: {best_med.get('prescribedBy')} (Started {best_med.get('startDate')})"
        )
    if best_rec_sc >= 2 and best_rec_sc >= best_loop_sc:
        findings = " | ".join(best_rec.get("findings") or [])
        return (
            f"Report: {best_rec.get('title')} ({best_rec.get('date')} — {best_rec.get('facility')}):\n"
            f"• Summary: {best_rec.get('summary')}\n"
            f"• Findings: {findings or 'N/A'}\n"
            f"• Status: {'Staff Verified' if best_rec.get('status') == 'verified' else 'Pending Staff Verification'}"
        )
    if best_loop_sc >= 2:
        return (
            f"CareLoop Referral — {best_loop.get('title')}:\n"
            f"• Status: {str(best_loop.get('status', '')).upper()}\n"
            f"• Due Date: {best_loop.get('dueDate')}\n"
            f"• Lab QR Token: {best_loop.get('qrToken')}\n"
            f"• Notes: {best_loop.get('notes')}"
        )

    # Child Health
    if any(k in q for k in ("child", "baby", "vaccin", "kid", "pediatric")) or any(c.get("name", "").lower().split(" ")[0] in q for c in children):
        if p.get("gender") != "Female" or not children:
            return "This information is not available in your current medical records."
        out = []
        for c in children:
            due = [v for v in (c.get("vaccinations") or []) if v.get("status") == "due"]
            done = [v for v in (c.get("vaccinations") or []) if v.get("status") == "completed"]
            out.append(
                f"Child: {c.get('name')} (DOB: {c.get('dob')}, Blood: {c.get('bloodGroup')}):\n"
                f"• Allergies: {c.get('allergies')}\n"
                f"• Vaccinations: {len(done)} completed, {len(due)} due ({', '.join(f'{d.get('name')} on {d.get('date')}' for d in due) or 'none'})"
            )
        return "\n".join(out)

    # Broad category intents
    if any(k in q for k in ("med", "drug", "dosage", "pill", "rx", "taking")):
        if not meds:
            return "This information is not available in your current medical records."
        lines = [f"Active Medications for {full_name} ({len(active_meds)}):"]
        for m in active_meds:
            lines.append(f"• {m.get('name')} — {m.get('dosage')} ({m.get('schedule')})")
        if past_meds:
            lines.append(f"Past Medications ({len(past_meds)}): " + ", ".join(f"{m.get('name')} ({m.get('dosage')})" for m in past_meds))
        return "\n".join(lines)

    if any(k in q for k in ("careloop", "referral", "follow", "qr", "due", "alert", "pending")):
        if not loops:
            return "This information is not available in your current medical records."
        return f"CareLoops & Referrals for {full_name}:\n" + "\n".join(
            f"• {c.get('title')} — {str(c.get('status','')).upper()} (Due: {c.get('dueDate')}, QR: {c.get('qrToken')})" for c in loops
        )

    if any(k in q for k in ("record", "report", "lab", "history", "latest", "timeline")):
        if not records:
            return "This information is not available in your current medical records."
        if "latest" in q:
            r = records[0]
            return f"Latest Report ({r.get('date')} — {r.get('facility')}):\n• {r.get('title')}: {r.get('summary')}"
        return f"Medical Records for {full_name} ({len(records)}):\n" + "\n".join(
            f"• {r.get('date')} — {r.get('title')} ({r.get('facility')}): {r.get('summary')}" for r in records
        )

    # Not found in records -> strictly refuse to hallucinate
    return "This information is not available in your current medical records."


class HistoryItem(BaseModel):
    sender: str
    text: str


class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1)
    history: List[HistoryItem] = Field(default_factory=list)
    patient_id: Optional[str] = None
    session_user_id: Optional[str] = None
    session_role: Optional[str] = None
    target_language: str = "English"
    patient_context: Optional[Dict[str, Any]] = None
    doctor_profile: Optional[Dict[str, Any]] = None


class SetKeyRequest(BaseModel):
    apiKey: str = Field(..., min_length=1)


app = FastAPI(title="GLOBAL HEALTH MediSense AI 2.0 Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"ok": True, "geminiConfigured": bool(load_gemini_api_key()), "kbReady": True}


@app.post("/api/v1/chat")
def chat_v1(req: ChatRequest):
    # Strict session / patient_id isolation validation
    if req.session_role == "patient":
        if not req.session_user_id or (req.patient_id and req.patient_id != req.session_user_id):
            raise HTTPException(status_code=403, detail="Unauthorized: patient_id does not match logged-in session.")
    elif req.session_role == "doctor":
        if not req.session_user_id:
            raise HTTPException(status_code=403, detail="Unauthorized: invalid doctor session.")
        if req.patient_id and req.patient_context and req.patient_context.get("id") != req.patient_id:
            raise HTTPException(status_code=403, detail="Unauthorized: patient_id mismatch.")

    if not req.session_user_id:
        return {
            "reply": "This information is not available in your current medical records. Please log in to your Patient or Hospital / Doctor account first.",
            "model": "auth-guard",
        }

    patient_json = json.dumps(req.patient_context or {}, ensure_ascii=False, indent=2)
    api_key = load_gemini_api_key()

    if api_key and req.patient_context:
        system_instruction = (
            f"You are the MediSense AI 2.0 CareLoop Assistant for GLOBAL HEALTH.\n"
            f"Respond STRICTLY in {req.target_language}.\n"
            f"Follow these exact rules:\n"
            f"1. Answer the user's query using ONLY the provided PATIENT_CONTEXT_JSON.\n"
            f"2. Cite the specific report name, date, or section from the data when answering.\n"
            f"3. If the answer is not in PATIENT_CONTEXT_JSON, state clearly: 'This information is not available in your current medical records.'\n"
            f"4. Keep answers clear, structured (bullet points where helpful), and directly tied to the user's question.\n"
            f"5. You are an informational record helper, not a doctor. Include a brief reminder if asked for a diagnosis or treatment change.\n\n"
            f"PATIENT_CONTEXT_JSON:\n{patient_json}"
        )

        contents = [
            types.Content(
                role="user" if h.sender == "user" else "model",
                parts=[types.Part.from_text(text=h.text)],
            )
            for h in req.history[-8:]
        ]
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=req.query)]))

        client = genai.Client(api_key=api_key)
        for model_name in ("gemini-4-hydrogen", "gemini-3.5-flash-lite"):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        temperature=0.2,
                    ),
                )
                if response and response.text:
                    return {"reply": response.text.strip(), "model": model_name}
            except Exception:
                continue

    # Hackathon Safety Fallback across ONLY the logged-in patient's JSON fields
    fallback_reply = smart_local_fallback(req.query, req.patient_context, req.session_role, req.doctor_profile)
    return {"reply": fallback_reply, "model": "per-user-kb-fallback"}
