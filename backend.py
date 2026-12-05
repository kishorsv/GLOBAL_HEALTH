import json
import logging
import os
import re
from datetime import date, datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("global_health_backend")

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
EXCEL_PATH = BASE_DIR / "data" / "global_health_records.xlsx"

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
    "summarize", "summary",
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
        except OSError as exc:
            logger.warning("Could not read .env: %s", exc)
    return ""


def _clean_cell(val: Any) -> str:
    if val is None or (isinstance(val, float) and pd.isna(val)) or pd.isna(val):
        return "N/A"
    if isinstance(val, (pd.Timestamp, datetime, date)):
        return val.strftime("%Y-%m-%d")
    s = str(val).strip()
    return s if s else "N/A"


def _df_to_clean_records(df: pd.DataFrame) -> List[Dict[str, str]]:
    if df is None or df.empty:
        return []
    rows = []
    for _, row in df.iterrows():
        rows.append({str(col): _clean_cell(row[col]) for col in df.columns})
    return rows


def load_excel_for_user(target_user_id: str) -> Dict[str, Any]:
    """
    Parse global_health_records.xlsx cleanly and filter strictly to `target_user_id`
    (case-insensitive, trimmed). Never returns rows for any other user.
    """
    uid = (target_user_id or "").strip().upper()
    result: Dict[str, Any] = {
        "patient_profile": [],
        "medical_records": [],
        "medications": [],
        "care_loops": [],
        "child_health": [],
    }
    if not uid or not EXCEL_PATH.exists():
        return result

    try:
        sheets = pd.read_excel(EXCEL_PATH, sheet_name=None, engine="openpyxl")
        sheet_map = {
            "Patients": "patient_profile",
            "MedicalRecords": "medical_records",
            "Medications": "medications",
            "CareLoops": "care_loops",
            "ChildHealth": "child_health",
        }
        for sheet_name, out_key in sheet_map.items():
            df = sheets.get(sheet_name)
            if df is None or df.empty or "patient_id" not in df.columns:
                continue
            mask = df["patient_id"].astype(str).str.strip().str.upper() == uid
            filtered = df[mask]
            result[out_key] = _df_to_clean_records(filtered)
    except Exception as exc:
        logger.error("Excel parsing error for %s: %s", uid, exc)
    return result


def get_other_user_identifiers(current_uid: str) -> List[str]:
    """Return IDs & first names of OTHER users in the Excel sheet for leak-prevention checks only."""
    uid = (current_uid or "").strip().upper()
    others: List[str] = []
    if not EXCEL_PATH.exists():
        return others
    try:
        df = pd.read_excel(EXCEL_PATH, sheet_name="Patients", engine="openpyxl")
        for _, row in df.iterrows():
            pid = _clean_cell(row.get("patient_id")).upper()
            fname = _clean_cell(row.get("full_name")).lower()
            if pid and pid != "N/A" and pid != uid:
                others.append(pid)
                if pid.startswith("GH-"):
                    others.append(pid.replace("GH-", "", 1))
                if fname and fname != "n/a":
                    others.append(fname.split()[0])
    except Exception as exc:
        logger.warning("Could not scan other user IDs: %s", exc)
    return others


def merge_excel_and_session_context(excel_data: Dict[str, Any], session_ctx: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """Combine filtered Excel rows with any newly created in-browser items for the SAME user."""
    if not session_ctx:
        return excel_data
    merged = dict(excel_data)
    merged["live_session_summary"] = {
        "patient_id": session_ctx.get("id", "N/A"),
        "full_name": session_ctx.get("fullName", "N/A"),
        "dob": session_ctx.get("dob", "N/A"),
        "gender": session_ctx.get("gender", "N/A"),
        "blood_group": session_ctx.get("bloodGroup", "N/A"),
        "abha_id": session_ctx.get("abhaId", "N/A"),
        "emergency_contact": session_ctx.get("emergencyContact", "N/A"),
        "insurance_provider": session_ctx.get("insuranceProvider", "N/A"),
        "policy_number": session_ctx.get("policyNumber", "N/A"),
        "live_records": session_ctx.get("records") or [],
        "live_medications": session_ctx.get("medicines") or [],
        "live_care_loops": session_ctx.get("careLoops") or [],
        "live_children": session_ctx.get("children") or [],
    }
    return merged


def calc_age(dob_str: Optional[str]) -> Optional[int]:
    if not dob_str or dob_str == "N/A":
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


def is_personal_data_query(q: str) -> bool:
    if re.search(r"\b(gh-?pat-?\d+|pat-?\d+|doc-?\d+)\b", q, re.IGNORECASE):
        return True
    personal_triggers = (
        "my record", "my report", "my med", "my dosage", "my drug", "my history",
        "my blood", "my abha", "my insurance", "my policy", "my child", "my careloop",
        "patient", "meera", "aarav", "ananya", "show me", "dosage am i taking",
        "latest lab", "pending referral", "audit log", "emergency contact",
    )
    return any(t in q for t in personal_triggers)


def answer_logged_out_general(query: str) -> str:
    q = (query or "").strip().lower()
    if is_personal_data_query(q):
        return (
            "For privacy and security, I cannot access personal records while you are logged out. "
            "Please log in with your account ID to view your personal data."
        )
    if any(g in q for g in ("hi", "hello", "hey", "namaste", "what can you do", "help")):
        return (
            "Hello! I am the GLOBAL HEALTH MediSense AI 2.0 Assistant.\n"
            "• I can explain how GLOBAL HEALTH works (ID-Linked Digital Vault, Two-Code Doctor Consent, CareLoop & Lab QR, 1-Click Insurance Packets, and Mother/Child 0–5 Vault).\n"
            "• Once you log in as a Patient or Hospital / Doctor, I can analyze and answer questions strictly from your own medical records."
        )
    if any(k in q for k in ("how", "work", "global health", "careloop", "qr", "insurance", "about", "team", "orbit")):
        return (
            "GLOBAL HEALTH (MediSense AI 2.0 / CareLoop) organizes medical reports, prescriptions, follow-up CareLoops, and insurance packets under a Unique Health ID.\n"
            "• Built for Hackkshetra 3.0 by Team Orbit 3.0 (Kishor S V, Yashas Gowda A V, Yogananda H S, and Aishwarya — Mysuru Royal Institute of Technology).\n"
            "• Please log in with your Patient or Doctor ID to view or ask about personal medical records."
        )
    return (
        "I can answer general questions about GLOBAL HEALTH workflows right now. "
        "To ask about personal medical records, medications, or reports, please log in with your account ID."
    )


def smart_excel_fallback(query: str, user_excel_data: Dict[str, Any], target_uid: str) -> str:
    raw = (query or "").strip()
    q = raw.lower()
    keywords = [w for w in re.split(r"[^a-z0-9\u0900-\u0D7F]+", q) if len(w) >= 2 and w not in STOP_WORDS]

    prof_rows = user_excel_data.get("patient_profile") or []
    rec_rows = user_excel_data.get("medical_records") or []
    med_rows = user_excel_data.get("medications") or []
    loop_rows = user_excel_data.get("care_loops") or []
    child_rows = user_excel_data.get("child_health") or []
    live = user_excel_data.get("live_session_summary") or {}

    # Prefer live session arrays if present (they include Excel + any live browser uploads), else Excel rows
    records = live.get("live_records") or rec_rows
    meds = live.get("live_medications") or med_rows
    loops = live.get("live_care_loops") or loop_rows
    children = live.get("live_children") or child_rows
    prof = prof_rows[0] if prof_rows else {}

    full_name = live.get("full_name") or prof.get("full_name") or "Patient"
    pid = live.get("patient_id") or prof.get("patient_id") or target_uid
    dob = live.get("dob") or prof.get("dob") or "N/A"
    gender = live.get("gender") or prof.get("gender") or "N/A"
    blood = live.get("blood_group") or prof.get("blood_group") or "N/A"
    ins_provider = live.get("insurance_provider") or prof.get("insurance_provider") or "N/A"
    ins_policy = live.get("policy_number") or prof.get("policy_number") or "N/A"

    if re.fullmatch(r"(hi|hello|hey|namaste)[!.\s]*", q) or "what can you do" in q or q == "help":
        return (
            f"Hello {full_name} ({pid})! Here is what is loaded from your Excel & account records:\n"
            f"• Medical Reports: {len(records)}\n"
            f"• Medications: {len(meds)}\n"
            f"• CareLoops: {len(loops)}\n"
            f"• Insurance: {ins_provider} ({ins_policy})"
        )

    if any(k in q for k in ("diagnose", "diagnosis", "prescribe me", "change my dose")):
        return (
            "I am an informational record helper, not a doctor, so I cannot diagnose or change treatment.\n"
            f"• Your recorded medications: {', '.join(f'{m.get('name')} ({m.get('dosage')})' for m in meds) or 'None'}."
        )

    if any(k in q for k in ("summarize", "summary", "history", "insurance", "claim", "policy")):
        lines = [
            f"Summary for {full_name} ({pid}):",
            f"• Demographics: {gender}, DOB {dob}, Blood Group {blood}",
            f"• Insurance: {ins_provider} (Policy: {ins_policy})",
            f"• Medical Reports ({len(records)}):",
        ]
        for r in records:
            lines.append(f"  - {r.get('date')} | {r.get('title')} ({r.get('facility')}): {r.get('summary')}")
        lines.append(f"• Medications & Dosages ({len(meds)}):")
        for m in meds:
            lines.append(f"  - {m.get('name')} — {m.get('dosage')} ({m.get('schedule')})")
        return "\n".join(lines)

    if re.search(r"\bblood\b", q):
        return f"• Blood Group for {full_name}: {blood}"
    if re.search(r"\b(age|dob|birth)\b", q):
        age = calc_age(dob)
        return f"• Date of Birth: {dob}" + (f" ({age} years)" if age is not None else "")
    if re.search(r"\bemergency\b", q):
        return f"• Emergency Contact: {live.get('emergency_contact') or prof.get('emergency_contact') or 'N/A'}"
    if re.search(r"\babha\b", q):
        return f"• ABHA ID: {live.get('abha_id') or prof.get('abha_id') or 'N/A'}"

    best_med, best_med_sc = None, 0
    for m in meds:
        sc = score_match(keywords, f"{m.get('name','')} {m.get('dosage','')} {m.get('purpose','')} {m.get('schedule','')}")
        if sc > best_med_sc:
            best_med, best_med_sc = m, sc

    best_rec, best_rec_sc = None, 0
    for r in records:
        findings_str = " ".join(r.get("findings")) if isinstance(r.get("findings"), list) else str(r.get("findings", ""))
        sc = score_match(keywords, f"{r.get('title','')} {r.get('summary','')} {findings_str}")
        if sc > best_rec_sc:
            best_rec, best_rec_sc = r, sc

    if best_med_sc >= 2 and best_med_sc >= best_rec_sc:
        return f"• {best_med.get('name')}: {best_med.get('dosage')} — {best_med.get('schedule')} ({best_med.get('purpose')})"
    if best_rec_sc >= 2:
        findings_str = " | ".join(best_rec.get("findings")) if isinstance(best_rec.get("findings"), list) else str(best_rec.get("findings", ""))
        return f"• {best_rec.get('title')} ({best_rec.get('date')}): {best_rec.get('summary')} | Findings: {findings_str}"

    if any(k in q for k in ("med", "drug", "dosage", "pill", "taking")):
        if not meds:
            return "That detail is not present in your current records."
        return f"Medications for {full_name}:\n" + "\n".join(
            f"• {m.get('name')} — {m.get('dosage')} ({m.get('schedule')})" for m in meds
        )

    if any(k in q for k in ("record", "report", "lab")):
        if not records:
            return "That detail is not present in your current records."
        return f"Medical Reports for {full_name}:\n" + "\n".join(
            f"• {r.get('date')} | {r.get('title')} ({r.get('facility')}): {r.get('summary')}" for r in records
        )

    if any(k in q for k in ("careloop", "referral", "follow", "qr", "due")):
        if not loops:
            return "That detail is not present in your current records."
        return f"CareLoops for {full_name}:\n" + "\n".join(
            f"• {c.get('title')} — {c.get('status')} (Due: {c.get('due_date') or c.get('dueDate')}, QR: {c.get('qr_token') or c.get('qrToken')})"
            for c in loops
        )

    if any(k in q for k in ("child", "baby", "vaccin")):
        if not children:
            return "That detail is not present in your current records."
        return f"Child Health for {full_name}:\n" + "\n".join(
            f"• {c.get('child_name') or c.get('name')} (DOB: {c.get('dob')}, Blood: {c.get('blood_group') or c.get('bloodGroup')})"
            for c in children
        )

    return "That detail is not present in your current records."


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


app = FastAPI(title="GLOBAL HEALTH MediSense AI 2.0 Excel + Gemini Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "excelReady": EXCEL_PATH.exists(),
        "geminiConfigured": bool(load_gemini_api_key()),
    }


@app.post("/api/v1/chat")
def chat_v1(req: ChatRequest):
    try:
        # CASE A — User is NOT Logged In
        if not req.session_user_id or not req.session_role:
            api_key = load_gemini_api_key()
            if is_personal_data_query(req.query.lower()):
                return {
                    "reply": (
                        "For privacy and security, I cannot access personal records while you are logged out. "
                        "Please log in with your account ID to view your personal data."
                    ),
                    "model": "privacy-guard",
                }
            if api_key:
                try:
                    client = genai.Client(api_key=api_key)
                    sys_prompt = (
                        f"You are the GLOBAL HEALTH MediSense AI 2.0 Assistant. Respond STRICTLY in {req.target_language}. "
                        "The user is currently LOGGED OUT. Do NOT access, invent, or reveal any personal or patient records. "
                        "Answer general questions about GLOBAL HEALTH, greetings, and healthcare workflows helpfully."
                    )
                    contents = [
                        types.Content(role="user" if h.sender == "user" else "model", parts=[types.Part.from_text(text=h.text)])
                        for h in req.history[-6:]
                    ]
                    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=req.query)]))
                    for model_name in ("gemini-4-hydrogen", "gemini-3.5-flash-lite"):
                        try:
                            resp = client.models.generate_content(
                                model=model_name,
                                contents=contents,
                                config=types.GenerateContentConfig(system_instruction=sys_prompt, temperature=0.3),
                            )
                            if resp and resp.text:
                                return {"reply": resp.text.strip(), "model": model_name}
                        except Exception as exc:
                            logger.warning("Gemini logged-out error (%s): %s", model_name, exc)
                except Exception as exc:
                    logger.warning("Gemini client error: %s", exc)
            return {"reply": answer_logged_out_general(req.query), "model": "general-helper"}

        # CASE B — User IS Logged In
        authorized_pid = (
            req.session_user_id.strip()
            if req.session_role == "patient"
            else (req.patient_id or "").strip()
        )

        # Reject mismatched patient_id for patients
        if req.session_role == "patient" and req.patient_id and req.patient_id.strip().upper() != req.session_user_id.strip().upper():
            return {
                "reply": f"For privacy and security, I can only access the currently logged-in account's records ({req.session_user_id}). I cannot view another person's medical records.",
                "model": "privacy-guard",
            }

        # Check if logged-in user is asking about ANOTHER user's ID or name
        q_upper = req.query.upper()
        q_lower = req.query.lower()
        for other_id in get_other_user_identifiers(authorized_pid):
            if len(other_id) >= 3 and (
                re.search(rf"\b{re.escape(other_id)}\b", q_upper if other_id.isupper() else q_lower)
            ):
                return {
                    "reply": f"For privacy and security, I can only access the currently logged-in account's records ({authorized_pid or req.session_user_id}). I cannot view another person's medical records.",
                    "model": "privacy-guard",
                }

        # Doctor logged in with no patient unlocked yet
        if req.session_role == "doctor" and not authorized_pid:
            return {
                "reply": f"Logged in as {req.doctor_profile.get('fullName', 'Doctor') if req.doctor_profile else req.session_user_id}. Please unlock a patient record with their Health ID and Consent Access Token to query their Excel records.",
                "model": "doctor-awaiting-unlock",
            }

        # Parse Excel strictly for the authorized logged-in user ID
        excel_data = load_excel_for_user(authorized_pid)
        logged_in_user_excel_data = merge_excel_and_session_context(excel_data, req.patient_context)
        excel_json = json.dumps(logged_in_user_excel_data, ensure_ascii=False, indent=2)

        api_key = load_gemini_api_key()
        if api_key:
            try:
                client = genai.Client(api_key=api_key)
                system_instruction = (
                    f"You are the GLOBAL HEALTH MediSense AI 2.0 Assistant. Respond STRICTLY in {req.target_language}.\n"
                    f"1. Personal Record Queries: Analyze ONLY the LOGGED_IN_USER_EXCEL_DATA JSON below and answer accurately with exact values, dates, and bullet points.\n"
                    f"2. If a requested detail is missing from their Excel rows, clearly say: 'That detail is not present in your current records.' Never hallucinate medical values.\n"
                    f"3. General & Normal Conversation: Answer greetings and app usage questions naturally and helpfully.\n"
                    f"4. Never provide an automated medical diagnosis or prescribe treatment.\n\n"
                    f"LOGGED_IN_USER_EXCEL_DATA (ONLY FOR {authorized_pid}):\n{excel_json}"
                )
                contents = [
                    types.Content(role="user" if h.sender == "user" else "model", parts=[types.Part.from_text(text=h.text)])
                    for h in req.history[-8:]
                ]
                contents.append(types.Content(role="user", parts=[types.Part.from_text(text=req.query)]))
                for model_name in ("gemini-4-hydrogen", "gemini-3.5-flash-lite"):
                    try:
                        resp = client.models.generate_content(
                            model=model_name,
                            contents=contents,
                            config=types.GenerateContentConfig(system_instruction=system_instruction, temperature=0.2),
                        )
                        if resp and resp.text:
                            return {"reply": resp.text.strip(), "model": model_name}
                    except Exception as exc:
                        logger.warning("Gemini logged-in error (%s): %s", model_name, exc)
            except Exception as exc:
                logger.warning("Gemini client error: %s", exc)

        # Fallback to strict per-user Excel row search
        reply = smart_excel_fallback(req.query, logged_in_user_excel_data, authorized_pid)
        return {"reply": reply, "model": "excel-per-user-fallback"}

    except Exception as exc:
        logger.exception("Unhandled error in /api/v1/chat: %s", exc)
        return {
            "reply": "I encountered a temporary issue reading your request, but your session is safe. Please try again.",
            "model": "safe-error-recovery",
        }
