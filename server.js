import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.join(__dirname, '.env');
const PORT = process.env.PORT || 3001;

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

  const q = String(message || '').trim().toLowerCase();
  const tokens = q.split(/\W+/).filter((w) => w.length >= 2);
  const role = ctx.role;
  const p = role === 'doctor' ? ctx.unlockedPatient : ctx.profile;
  const doc = role === 'doctor' ? ctx.profile : null;

  if (role === 'doctor' && doc) {
    if (q.includes('my name') || q.includes('who am i') || (q.includes('doctor') && !p)) {
      return `Logged in as ${doc.fullName} (${doc.staffRole}, ${doc.department}) at ${doc.hospitalName} (ID: ${doc.id}, Reg: ${doc.registrationId}).`;
    }
    if (!p) {
      return `Logged in as ${doc.fullName} (${doc.id}, ${doc.hospitalName}). Unlock a patient record on this page using their Health ID & Consent Token to query their records.`;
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

  if (q.includes('emergency')) {
    return `Emergency Contact for ${p.fullName}: ${p.emergencyContact || 'Not specified'}.`;
  }
  if (q.includes('address')) {
    return `Address for ${p.fullName}: ${p.address || 'Not specified'}.`;
  }
  if (q.includes('phone') || q.includes('mobile')) {
    return `Phone for ${p.fullName}: ${p.phone || 'Not specified'}.`;
  }
  if (q.includes('email')) {
    return `Email for ${p.fullName}: ${p.email || 'Not specified'}.`;
  }
  if (q.includes('blood')) {
    return `${p.fullName}'s Blood Group is ${p.bloodGroup || 'Not specified'}.`;
  }
  if (q.includes('dob') || q.includes('birth')) {
    return `${p.fullName}'s Date of Birth is ${p.dob || 'Not specified'}.`;
  }
  if (q.includes('abha')) {
    return `ABHA ID for ${p.fullName}: ${p.abhaId || 'Not linked'}.`;
  }
  if (q.includes('token') || q.includes('consent')) {
    return `Active Consent Token for ${p.fullName} (${p.id}): ${p.consentToken || 'No active token (revoked/expired)'}.`;
  }
  if (q.includes('audit') || q.includes('security') || q.includes('log')) {
    if (auditLog.length === 0) return `No audit log entries for ${p.fullName}.`;
    return `Audit Log for ${p.fullName} (${auditLog.length} entries):\n` +
      auditLog.slice(0, 4).map((a) => `• ${a.timestamp} — ${a.actor} (${a.method}): ${a.scope}`).join('\n');
  }

  const matchedMed = meds.find((m) =>
    tokens.some((tok) => tok.length >= 3 && `${m.name} ${m.purpose}`.toLowerCase().includes(tok))
  );
  if (matchedMed) {
    return `${matchedMed.name} (${matchedMed.status}): Dosage ${matchedMed.dosage}, Schedule: ${matchedMed.schedule}. Purpose: ${matchedMed.purpose}. Prescribed by: ${matchedMed.prescribedBy}.`;
  }

  const matchedRec = records.find((r) => {
    const hay = `${r.title} ${r.facility} ${r.doctor} ${r.category} ${r.summary} ${(r.findings || []).join(' ')}`.toLowerCase();
    return tokens.some((tok) => tok.length >= 3 && hay.includes(tok));
  });
  if (matchedRec) {
    return `Report "${matchedRec.title}" (${matchedRec.date}, ${matchedRec.facility}):\n${matchedRec.summary}\nFindings: ${(matchedRec.findings || []).join(' | ')}\nStatus: ${matchedRec.status === 'verified' ? 'Staff Verified' : 'Pending Verification'}.`;
  }

  const matchedLoop = loops.find((c) => {
    const hay = `${c.title} ${c.facility} ${c.orderedBy} ${c.notes} ${c.qrToken}`.toLowerCase();
    return tokens.some((tok) => tok.length >= 3 && hay.includes(tok));
  });
  if (matchedLoop) {
    return `CareLoop "${matchedLoop.title}": Status ${matchedLoop.status.toUpperCase()}, Due ${matchedLoop.dueDate}, QR Token: ${matchedLoop.qrToken}. ${matchedLoop.notes}`;
  }

  if (
    q.includes('child') || q.includes('baby') || q.includes('vaccin') || q.includes('kid') ||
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

  if (q.includes('med') || q.includes('drug') || q.includes('dosage') || q.includes('pill') || q.includes('rx') || q.includes('दवा') || q.includes('ಔಷಧ') || q.includes('மருந்து') || q.includes('మందు')) {
    if (meds.length === 0) return `${p.fullName} has no medications recorded.`;
    return `Active Medications (${activeMeds.length}):\n` +
      activeMeds.map((m) => `• ${m.name} — ${m.dosage} (${m.schedule})`).join('\n') +
      (pastMeds.length > 0 ? `\n\nPast Medications (${pastMeds.length}):\n` + pastMeds.map((m) => `• ${m.name} (${m.dosage})`).join('\n') : '');
  }

  if (q.includes('careloop') || q.includes('follow') || q.includes('qr') || q.includes('due') || q.includes('alert') || q.includes('ಕೇರ್') || q.includes('केयरलूप')) {
    if (loops.length === 0) return `${p.fullName} has no CareLoops recorded.`;
    return `CareLoops for ${p.fullName}:\n` +
      loops.map((c) => `• ${c.title} — ${c.status.toUpperCase()} (Due: ${c.dueDate}, QR: ${c.qrToken})`).join('\n');
  }

  if (q.includes('insur') || q.includes('policy') || q.includes('claim') || q.includes('fhir') || q.includes('nhcx') || q.includes('बीमा') || q.includes('ವಿಮೆ')) {
    return `Insurance for ${p.fullName}: ${p.insuranceProvider || 'N/A'} (Policy: ${p.policyNumber || 'N/A'}). ${records.filter((r) => r.status === 'verified').length} verified report(s) and ${activeMeds.length} active med(s) ready for 1-click claim packet.`;
  }

  if (q.includes('record') || q.includes('report') || q.includes('lab') || q.includes('history') || q.includes('summary') || q.includes('detail') || q.includes('रिपोर्ट') || q.includes('ವರದಿ')) {
    if (records.length === 0) return `${p.fullName} has no medical records uploaded yet.`;
    return `Medical Records for ${p.fullName} (${records.length}):\n` +
      records.map((r) => `• ${r.date} — ${r.title} (${r.facility}): ${r.summary}`).join('\n');
  }

  return [
    `Account Summary for ${p.fullName} (${p.id}):`,
    `• Demographics: ${p.gender}, DOB ${p.dob}, Blood Group ${p.bloodGroup}`,
    `• Active Medications (${activeMeds.length}): ${activeMeds.map((m) => `${m.name} ${m.dosage}`).join(', ') || 'None'}`,
    `• Medical Reports (${records.length}): ${records.map((r) => `${r.title} (${r.date})`).join(', ') || 'None'}`,
    `• Open CareLoops (${openLoops.length}): ${openLoops.map((c) => `${c.title} (Due ${c.dueDate})`).join(', ') || 'None'}`,
    `• Insurance: ${p.insuranceProvider || 'N/A'} (${p.policyNumber || 'N/A'})`,
  ].join('\n');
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
