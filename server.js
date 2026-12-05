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
    // ignore write errors
  }
}

async function callGeminiBackend({ apiKey, message, targetLanguage, history, userContext }) {
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  const systemText = userContext
    ? [
        `You are the GLOBAL HEALTH MediSense AI 2.0 CareLoop Assistant connected directly via backend to Gemini.`,
        `Respond STRICTLY and ONLY in ${targetLanguage || 'English'}.`,
        `CRITICAL RULE: Answer the user's question using ONLY the logged-in person's data provided in USER STORED DATA below.`,
        `Do NOT reference any other patient or external medical records. Do NOT invent or guess any values not present in USER STORED DATA.`,
        `If the requested detail is not present in USER STORED DATA, clearly state that it is not in their logged-in account data.`,
        `Never provide a medical diagnosis or prescribe drugs.`,
        ``,
        `USER STORED DATA (LOGGED-IN PERSON ONLY):`,
        userContext,
      ].join('\n')
    : [
        `You are the GLOBAL HEALTH MediSense AI 2.0 CareLoop Assistant.`,
        `Respond STRICTLY and ONLY in ${targetLanguage || 'English'}.`,
        `The user is NOT logged in. Do NOT provide any patient, doctor, or personal health record data.`,
        `Politely ask them to log in to their Patient or Hospital/Doctor account so you can answer from their personal records.`,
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
    return sendJson(res, 200, { ok: true, geminiConfigured: Boolean(key) });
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
    const apiKey = loadEnvKey();
    if (!apiKey) {
      return sendJson(res, 400, {
        error: 'GEMINI_API_KEY is not configured on the backend. Add GEMINI_API_KEY in .env or click the Key icon to save it.',
      });
    }
    try {
      const body = await readJsonBody(req);
      const result = await callGeminiBackend({
        apiKey,
        message: body.message,
        targetLanguage: body.targetLanguage,
        history: body.history,
        userContext: body.userContext,
      });
      return sendJson(res, 200, result);
    } catch (err) {
      return sendJson(res, 502, { error: err.message || 'Gemini API error' });
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`GLOBAL HEALTH Gemini Backend listening on http://localhost:${PORT}`);
});
