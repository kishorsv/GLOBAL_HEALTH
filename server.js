import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.join(__dirname, '.env');
const PORT = process.env.PORT || 3001;

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
  'are', 'was', 'were', 'is', 'am', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must',
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'these', 'those',
  'there', 'their', 'they', 'them', 'you', 'your', 'yours', 'my', 'mine',
  'me', 'our', 'ours', 'she', 'her', 'hers', 'he', 'him', 'his', 'its',
  'all', 'any', 'some', 'give', 'tell', 'show', 'get', 'please', 'about',
  'info', 'details', 'detail', 'data', 'check', 'know', 'need', 'want',
  'particular', 'current', 'currently', 'active', 'list', 'see', 'find',
]);

function loadEnvKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  if (process.env.VITE_GEMINI_API_KEY) return process.env.VITE_GEMINI_API_KEY.trim();
  try {
    if (fs.existsSync(ENV_PATH)) {
      const content = fs.readFileSync(ENV_PATH, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const match = line.match(/^\s*(?:VITE_)?GEMINI_API_KEY\s*=\s*(.+?)\s*$/);
        if (match && match[1]) {
          return match[1].replace(/^['"]|['"]$/g, '').trim();
        }
      }
    }
  } catch {
    // ignore
  }
  return '';
}

function saveEnvKey(key) {
  const clean = key.trim();
  process.env.GEMINI_API_KEY = clean;
  try {
    let lines = [];
    if (fs.existsSync(ENV_PATH)) {
      lines = fs
        .readFileSync(ENV_PATH, 'utf8')
        .split(/\r?\n/)
        .filter((l) => l.trim() && !/^\s*(?:VITE_)?GEMINI_API_KEY\s*=/.test(l));
    }
    lines.push(`GEMINI_API_KEY=${clean}`);
    fs.writeFileSync(ENV_PATH, lines.join('\n') + '\n', 'utf8');
  } catch {
    // ignore
  }
}

function calcAge(dob) {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return Math.max(0, age);
}

function scoreMatch(keywords, text) {
  if (!keywords.length || !text) return 0;
  const words = new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  let score = 0;
  for (const kw of keywords) {
    if (words.has(kw)) score += 2;
    else if (kw.length >= 4 && text.toLowerCase().includes(kw)) score += 1;
  }
  return score;
}

/**
 * Deterministic strict per-user Knowledge Base (KB) responder.
 * Answers strictly and ONLY from the provided `userContext` JSON of the logged-in page.
 */
function answerFromUserKB(message, userContextStr) {
  if (!userContextStr) {
    return 'Please log in first. Once logged in, I will answer strictly from your account data.';
  }

  let ctx;
  try {
    ctx = typeof userContextStr === 'string' ? JSON.parse(userContextStr) : userContextStr;
  } catch {
    return 'Unable to read logged-in user context.';
  }

  const rawMsg = String(message || '').trim();
  const q = rawMsg.toLowerCase();
  const keywords = q
    .split(/[^a-z0-9\u0900-\u0D7F]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const role = ctx.role;
  const p = role === 'doctor' ? ctx.unlockedPatient : ctx.profile;
  const doc = role === 'doctor' ? ctx.profile : null;

  if (role === 'doctor' && doc) {
    if (q.includes('my name') || q.includes('who am i') || (!p && (q.includes('doctor') || q.includes('hospital')))) {
      return `Logged in as ${doc.fullName} (${doc.staffRole}, ${doc.department}) at ${doc.hospitalName} (ID: ${doc.id}, Reg: ${doc.registrationId}).`;
    }
    if (!p) {
      return `Logged in as ${doc.fullName} (${doc.id}, ${doc.hospitalName}). Unlock a patient record on this page using their Health ID & Consent Token to ask about that patient.`;
    }
  }

  if (!p) {
    return 'No patient record data is currently loaded on this login page.';
  }

  const meds = Array.isArray(p.medicines) ? p.medicines : [];
  const activeMeds = meds.filter((m) => m.status === 'active');
  const pastMeds = meds.filter((m) => m.status !== 'active');
  const records = Array.isArray(p.records) ? p.records : [];
  const loops = Array.isArray(p.careLoops) ? p.careLoops : [];
  const openLoops = loops.filter((c) => c.status !== 'completed');
  const children = Array.isArray(p.children) ? p.children : [];
  const auditLog = Array.isArray(p.auditLog) ? p.auditLog : [];

  // 1. Specific Demographic / Identity questions
  if (q.includes('name') && !q.includes('drug') && !q.includes('med') && !q.includes('child') && !q.includes('doctor')) {
    return `Patient Name: ${p.fullName} (Health ID: ${p.id}).`;
  }
  if (q.includes('age') || q.includes('old') || q.includes('dob') || q.includes('birth')) {
    const age = calcAge(p.dob);
    return `${p.fullName} — Date of Birth: ${p.dob || 'Not specified'}${age !== null ? ` (${age} years old)` : ''}.`;
  }
  if (q.includes('gender') || q.includes('sex')) {
    return `${p.fullName}'s Gender: ${p.gender || 'Not specified'}.`;
  }
  if (q.includes('blood')) {
    return `${p.fullName}'s Blood Group: ${p.bloodGroup || 'Not specified'}.`;
  }
  if (q.includes('emergency')) {
    return `Emergency Contact for ${p.fullName}: ${p.emergencyContact || 'Not specified'}.`;
  }
  if (q.includes('address') || q.includes('live') || q.includes('location')) {
    return `Address for ${p.fullName}: ${p.address || 'Not specified'}.`;
  }
  if (q.includes('phone') || q.includes('mobile') || q.includes('number') && !q.includes('policy')) {
    return `Phone for ${p.fullName}: ${p.phone || 'Not specified'}.`;
  }
  if (q.includes('email') || q.includes('mail')) {
    return `Email for ${p.fullName}: ${p.email || 'Not specified'}.`;
  }
  if (q.includes('abha')) {
    return `ABHA ID for ${p.fullName}: ${p.abhaId || 'Not linked'}.`;
  }
  if (q.includes('token') || q.includes('consent')) {
    return `Consent Access Token for ${p.fullName} (${p.id}): ${p.consentToken || 'No active token (revoked/expired)'}.`;
  }
  if (q.includes('audit') || q.includes('security') || q.includes('log')) {
    if (auditLog.length === 0) return `No audit log entries for ${p.fullName}.`;
    return `Security & Access Audit Log (${auditLog.length} entries):\n` +
      auditLog.slice(0, 5).map((a) => `• ${a.timestamp} — ${a.actor} (${a.method}): ${a.scope}`).join('\n');
  }

  // 2. Doctor / Facility questions
  if (q.includes('doctor') || q.includes('physician') || q.includes('prescriber')) {
    const docs = [...new Set([
      ...records.map((r) => r.doctor).filter(Boolean),
      ...meds.map((m) => m.prescribedBy).filter(Boolean),
    ])];
    return docs.length > 0
      ? `Doctors on ${p.fullName}'s records: ${docs.join(', ')}.`
      : `No doctor names recorded for ${p.fullName}.`;
  }
  if (q.includes('hospital') || q.includes('clinic') || q.includes('facility')) {
    const facs = [...new Set([
      ...records.map((r) => r.facility).filter(Boolean),
      ...loops.map((c) => c.facility).filter(Boolean),
    ])];
    return facs.length > 0
      ? `Facilities/Labs on ${p.fullName}'s records: ${facs.join(', ')}.`
      : `No facilities recorded for ${p.fullName}.`;
  }

  // 3. Best-match search across Medicines, Reports, CareLoops (using non-stop-word keywords)
  let bestMed = null;
  let bestMedScore = 0;
  for (const m of meds) {
    const sc = scoreMatch(keywords, `${m.name} ${m.dosage} ${m.purpose} ${m.schedule}`);
    if (sc > bestMedScore) {
      bestMedScore = sc;
      bestMed = m;
    }
  }

  let bestRec = null;
  let bestRecScore = 0;
  for (const r of records) {
    const sc = scoreMatch(keywords, `${r.title} ${r.category} ${r.summary} ${(r.findings || []).join(' ')}`);
    if (sc > bestRecScore) {
      bestRecScore = sc;
      bestRec = r;
    }
  }

  let bestLoop = null;
  let bestLoopScore = 0;
  for (const c of loops) {
    const sc = scoreMatch(keywords, `${c.title} ${c.notes} ${c.qrToken} ${c.status}`);
    if (sc > bestLoopScore) {
      bestLoopScore = sc;
      bestLoop = c;
    }
  }

  // Return highest-scoring specific item if it's a clear match (>= 2)
  if (bestMedScore >= 2 && bestMedScore >= bestRecScore && bestMedScore >= bestLoopScore) {
    return `${bestMed.name} (${bestMed.status}): Dosage ${bestMed.dosage}, Schedule: ${bestMed.schedule}. Purpose: ${bestMed.purpose}. Prescribed by: ${bestMed.prescribedBy}.`;
  }
  if (bestRecScore >= 2 && bestRecScore >= bestLoopScore) {
    return `Report "${bestRec.title}" (${bestRec.date}, ${bestRec.facility}):\n${bestRec.summary}\nFindings: ${(bestRec.findings || []).join(' | ')}\nStatus: ${bestRec.status === 'verified' ? 'Staff Verified' : 'Pending Verification'}.`;
  }
  if (bestLoopScore >= 2) {
    return `CareLoop "${bestLoop.title}": Status ${bestLoop.status.toUpperCase()}, Due ${bestLoop.dueDate}, QR Token: ${bestLoop.qrToken}. ${bestLoop.notes}`;
  }

  // 4. Child Health (Ages 0-5)
  if (
    q.includes('child') || q.includes('baby') || q.includes('vaccin') || q.includes('kid') || q.includes('allerg') ||
    children.some((c) => q.includes(c.name.toLowerCase().split(' ')[0]))
  ) {
    if (p.gender !== 'Female') {
      return `Child Health (0–5 yrs) is only available for Female patient accounts (current gender: ${p.gender}).`;
    }
    if (children.length === 0) {
      return `No children are registered under ${p.fullName}'s account yet.`;
    }
    return children
      .map((c) => {
        const due = (c.vaccinations || []).filter((v) => v.status === 'due');
        const done = (c.vaccinations || []).filter((v) => v.status === 'completed');
        return `Child: ${c.name} (DOB: ${c.dob}, Blood: ${c.bloodGroup})\n• Allergies: ${c.allergies}\n• Birth Notes: ${c.birthNotes}\n• Vaccinations: ${done.length} completed, ${due.length} due (${due.map((d) => `${d.name} on ${d.date}`).join(', ') || 'none'})\n• Checkups: ${(c.checkups || []).map((k) => `${k.date}: ${k.notes}`).join('; ') || 'None'}\n• Prescriptions: ${(c.prescriptions || []).map((rx) => `${rx.drug} (${rx.dosage})`).join(', ') || 'None'}`;
      })
      .join('\n\n');
  }

  // 5. Broad category queries
  if (q.includes('med') || q.includes('drug') || q.includes('dosage') || q.includes('pill') || q.includes('rx') || q.includes('दवा') || q.includes('ಔಷಧ') || q.includes('மருந்து') || q.includes('మందు')) {
    if (meds.length === 0) return `${p.fullName} has no medications recorded.`;
    return `Active Medications (${activeMeds.length}):\n` +
      activeMeds.map((m) => `• ${m.name} — ${m.dosage} (${m.schedule})`).join('\n') +
      (pastMeds.length > 0 ? `\n\nPast Medications (${pastMeds.length}):\n` + pastMeds.map((m) => `• ${m.name} (${m.dosage})`).join('\n') : '');
  }

  if (q.includes('careloop') || q.includes('follow') || q.includes('qr') || q.includes('due') || q.includes('alert') || q.includes('upcoming') || q.includes('next') || q.includes('ಕೇರ್') || q.includes('केयरलूप')) {
    if (loops.length === 0) return `${p.fullName} has no CareLoops recorded.`;
    return `CareLoops for ${p.fullName} (${openLoops.length} open):\n` +
      loops.map((c) => `• ${c.title} — ${c.status.toUpperCase()} (Due: ${c.dueDate}, QR: ${c.qrToken})`).join('\n');
  }

  if (q.includes('insur') || q.includes('policy') || q.includes('claim') || q.includes('fhir') || q.includes('nhcx') || q.includes('बीमा') || q.includes('ವಿಮೆ')) {
    return `Insurance for ${p.fullName}: ${p.insuranceProvider || 'N/A'} (Policy: ${p.policyNumber || 'N/A'}). ${records.filter((r) => r.status === 'verified').length} verified report(s) and ${activeMeds.length} active med(s) ready for 1-click claim packet.`;
  }

  if (q.includes('record') || q.includes('report') || q.includes('lab') || q.includes('history') || q.includes('summary') || q.includes('रिपोर्ट') || q.includes('ವರದಿ')) {
    if (records.length === 0) return `${p.fullName} has no medical records uploaded yet.`;
    return `Medical Records for ${p.fullName} (${records.length}):\n` +
      records.map((r) => `• ${r.date} — ${r.title} (${r.facility}): ${r.summary}`).join('\n');
  }

  // 6. Specific answer when query didn't match any stored field (never repeat a generic canned block)
  return `No exact match found for "${rawMsg}" in ${p.fullName}'s (${p.id}) stored records.\nYou can ask about:\n• Medications (${activeMeds.map((m) => m.name).join(', ') || 'none'})\n• Reports (${records.map((r) => r.title).join(', ') || 'none'})\n• CareLoops (${openLoops.map((c) => c.title).join(', ') || 'none'})\n• Profile (age, blood group, ABHA, emergency contact, insurance${p.gender === 'Female' ? ', child health' : ''}).`;
}

async function callGeminiBackend({ apiKey, message, targetLanguage, history, userContext }) {
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  const systemText = userContext
    ? [
        `You are the GLOBAL HEALTH MediSense AI 2.0 CareLoop Assistant.`,
        `Respond STRICTLY and ONLY in ${targetLanguage || 'English'}.`,
        `CRITICAL RULE: Answer the user's question using ONLY the logged-in person's data provided in USER STORED DATA below.`,
        `Do NOT reference any other patient or external data. Do NOT invent or assume any values not present in USER STORED DATA.`,
        `If the requested detail is not present in USER STORED DATA, clearly state that it is not available in their logged-in account data.`,
        `Never provide a medical diagnosis or prescribe drugs.`,
        ``,
        `USER STORED DATA (LOGGED-IN PAGE ONLY):`,
        userContext,
      ].join('\n')
    : [
        `You are the GLOBAL HEALTH MediSense AI 2.0 CareLoop Assistant.`,
        `Respond STRICTLY and ONLY in ${targetLanguage || 'English'}.`,
        `The user is NOT logged in. Do NOT provide any patient, doctor, or personal health record data.`,
        `Politely ask them to log in to their Patient or Hospital/Doctor account first.`,
      ].join('\n');

  const contents = [
    ...(Array.isArray(history) ? history.slice(-8) : []).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: String(m.text || '') }],
    })),
    { role: 'user', parts: [{ text: String(message || '') }] },
  ];

  let lastError = 'Gemini request failed.';
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return { reply, model };
    }
    lastError = data?.error?.message || `HTTP ${res.status} from ${model}`;
  }
  throw new Error(lastError);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2_000_000) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  if (req.url === '/api/health' && req.method === 'GET') {
    const key = loadEnvKey();
    return sendJson(res, 200, { ok: true, geminiConfigured: Boolean(key), kbReady: true });
  }

  if (req.url === '/api/set-key' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (!body.apiKey || !String(body.apiKey).trim()) {
        return sendJson(res, 400, { error: 'API key is required.' });
      }
      saveEnvKey(String(body.apiKey));
      return sendJson(res, 200, { ok: true, geminiConfigured: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Invalid JSON' });
    }
  }

  if (req.url === '/api/chat' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const apiKey = loadEnvKey();
      if (apiKey) {
        try {
          const result = await callGeminiBackend({
            apiKey,
            message: body.message,
            targetLanguage: body.targetLanguage,
            history: body.history,
            userContext: body.userContext,
          });
          return sendJson(res, 200, result);
        } catch {
          // Fall back cleanly to strict per-user KB on the backend
        }
      }
      const kbReply = answerFromUserKB(body.message, body.userContext);
      return sendJson(res, 200, { reply: kbReply, model: 'per-user-kb' });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Invalid request' });
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`GLOBAL HEALTH Backend (Gemini + Strict Per-User KB) listening on http://localhost:${PORT}`);
});
