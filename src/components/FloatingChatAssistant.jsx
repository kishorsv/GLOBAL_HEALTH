import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { BrandIcon } from './BrandLogo';
import { t } from '../data/translations';
import { calculateAge, calculateChildAgeText, DRUG_INTERACTIONS } from '../data/demoData';

const SPEECH_LOCALE = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
};

const LANG_NAME = {
  en: 'English',
  hi: 'Hindi',
  kn: 'Kannada',
  ta: 'Tamil',
  te: 'Telugu',
};

export default function FloatingChatAssistant({ lang, currentUser, userRole }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! Ask or speak to me in English, Hindi, Kannada, Tamil, or Telugu about your medications, dosages, lab reports, CareLoops, child health, or insurance packet.',
    },
  ]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  const speakReply = (text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[•⚠️]/g, '').replace(/\n+/g, '. ');
      const utter = new SpeechSynthesisUtterance(clean);
      const targetLocale = SPEECH_LOCALE[lang] || 'en-IN';
      utter.lang = targetLocale;
      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lang));
      if (matched) utter.voice = matched;
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore TTS errors on unsupported browsers
    }
  };

  const buildLocalDynamicReply = (query) => {
    const q = query.trim().toLowerCase();

    if (
      q.includes('about') ||
      q.includes('explain') ||
      q.includes('web') ||
      q.includes('wed') ||
      q.includes('site') ||
      q.includes('platform') ||
      q.includes('team') ||
      q.includes('hackkshetra') ||
      q.includes('orbit') ||
      q.includes('mysuru') ||
      q.includes('aishwarya')
    ) {
      return 'GLOBAL HEALTH (MediSense AI 2.0 / CareLoop) is a patient-centric digital health documentation, care-continuity, and insurance-readiness platform built for Hackkshetra 3.0 by Team Orbit 3.0 (Kishor S V, Yashas Gowda A V, Yogananda H S, and Aishwarya from Mysuru Royal Institute of Technology).\n\nKey Features:\n• ID-Linked Digital Vault (HealthMemory Timeline) & ReportSense AI with Human Verification\n• Two-Code Consent Doctor Access (30-Min Token + DPDP Sec. 7 Break-Glass) & Audit Log\n• CareLoop Silence Detection & Zero-Integration Lab QR Handshake\n• 1-Click Structured Insurance & FHIR/NHCX Claim Bundles\n• Dedicated Child Health Vault (Ages 0–5) for Female accounts';
    }

    if (!currentUser) {
      return `You asked: "${query}". You are currently viewing the public home page. Sign in as GH-PAT-1001 (or GH-PAT-1002, or DOC-4421) so I can answer directly from live health records.`;
    }

    if (userRole === 'doctor') {
      return `Signed in as ${currentUser.fullName} (${currentUser.staffRole}, ${currentUser.hospitalName}). Regarding "${query}": use Clinical Lookup with a patient's Health ID or 14-Digit ABHA ID + 30-min Consent Token (or DPDP Sec. 7 Break-Glass) to review dosages, verify reports, and order CareLoops.`;
    }

    const p = currentUser;
    const meds = p.medicines || [];
    const activeMeds = meds.filter((m) => m.status === 'active');
    const records = p.records || [];
    const loops = p.careLoops || [];
    const pendingLoops = loops.filter((c) => c.status !== 'completed');
    const overdueLoops = loops.filter((c) => c.status === 'overdue');

    // 1. Specific medication by name
    const matchedMed = meds.find((m) => q.includes(m.name.toLowerCase().split(' ')[0]));
    if (matchedMed) {
      return `${matchedMed.name}: Dosage is ${matchedMed.dosage}, schedule "${matchedMed.schedule}" (Purpose: ${matchedMed.purpose}). Status: ${matchedMed.status.toUpperCase()} (${matchedMed.verificationStatus === 'pending' ? 'Pending Staff Verification' : 'Staff Verified'}). Prescribed by ${matchedMed.prescribedBy}.`;
    }

    // 2. Drug interactions
    const interactionMatch = DRUG_INTERACTIONS.find((rule) =>
      rule.pair.some((kw) => q.includes(kw.toLowerCase()))
    );
    if (q.includes('interact') || q.includes('conflict') || q.includes('safe') || interactionMatch) {
      const activeNames = activeMeds.map((m) => m.name.toLowerCase());
      const hits = DRUG_INTERACTIONS.filter((rule) =>
        rule.pair.some((kw) => q.includes(kw.toLowerCase()) || activeNames.some((n) => n.includes(kw.toLowerCase())))
      );
      if (interactionMatch) {
        return `${interactionMatch.severity} Interaction Alert (${interactionMatch.pair.join(' + ')}): ${interactionMatch.message}`;
      }
      if (hits.length > 0) {
        return `Relevant interaction rules for your active meds (${activeMeds.map((m) => m.name).join(', ')}):\n` +
          hits.map((h) => `• [${h.severity}] ${h.pair.join(' + ')}: ${h.message}`).join('\n');
      }
      return `No known conflicts found for "${query}" against your ${activeMeds.length} active medication(s).`;
    }

    // 3. Specific report / lab metric
    const matchedRec = records.find(
      (r) =>
        q.includes(r.title.toLowerCase().split(' ')[0]) ||
        r.findings.some((f) => q.includes(f.split(':')[0].toLowerCase())) ||
        r.summary.toLowerCase().split(/\W+/).some((w) => w.length > 4 && q.includes(w))
    );
    if (matchedRec) {
      return `Report "${matchedRec.title}" (${matchedRec.date} at ${matchedRec.facility}):\n${matchedRec.summary}\nFindings: ${matchedRec.findings.join(' | ')}\nStatus: ${matchedRec.status === 'verified' ? 'Staff Verified' : 'Pending Staff Verification'}.`;
    }

    // 4. Medications (multi-language keywords)
    if (
      q.includes('med') || q.includes('drug') || q.includes('dosage') || q.includes('pill') ||
      q.includes('दवा') || q.includes('गोली') || q.includes('ಔಷಧ') || q.includes('ಮಾತ್ರೆ') ||
      q.includes('மருந்து') || q.includes('மாத்திரை') || q.includes('మందు')
    ) {
      if (activeMeds.length === 0) return `${p.fullName}, you currently have no active medications on file.`;
      return `${p.fullName}, your ${activeMeds.length} active medication(s):\n` +
        activeMeds.map((m) => `• ${m.name} (${m.dosage}) — ${m.schedule}`).join('\n');
    }

    // 5. CareLoop / QR / due / alert (multi-language keywords)
    if (
      q.includes('careloop') || q.includes('follow') || q.includes('qr') || q.includes('alert') || q.includes('due') ||
      q.includes('केयरलूप') || q.includes('ಕೇರ್') || q.includes('கேர்லூப்') || q.includes('కేర్')
    ) {
      if (pendingLoops.length === 0) return `All ${loops.length} of your CareLoops are closed and verified!`;
      return `${overdueLoops.length > 0 ? `⚠️ ${overdueLoops.length} Overdue CareGap Alert(s)!\n` : ''}` +
        pendingLoops.map((c) => `• ${c.title} — Due ${c.dueDate} (${c.status.toUpperCase()}, QR: ${c.qrToken})`).join('\n');
    }

    // 6. Child health (multi-language keywords)
    if (
      q.includes('child') || q.includes('baby') || q.includes('vaccin') || q.includes('kid') || q.includes('ananya') ||
      q.includes('बच्च') || q.includes('बाल') || q.includes('ಮಗು') || q.includes('ಮಕ್ಕಳ') ||
      q.includes('குழந்தை') || q.includes('శిశు') || q.includes('పిల్ల')
    ) {
      if (p.gender !== 'Female') {
        return `Child Health (Ages 0–5) is only enabled for Female patient profiles (current profile gender: ${p.gender}).`;
      }
      if (!p.children || p.children.length === 0) {
        return 'No children added yet. Open the "Child Health (0–5)" tab to register a child up to age 5 with DPDP Sec. 9 Guardian Consent.';
      }
      return p.children
        .map((c) => {
          const due = c.vaccinations.filter((v) => v.status === 'due');
          return `• ${c.name} (${calculateChildAgeText(c.dob)}, Blood ${c.bloodGroup}): ${c.vaccinations.length} vaccines (${due.length > 0 ? `Next due: ${due.map((d) => `${d.name} on ${d.date}`).join(', ')}` : 'all completed'}), Allergies: ${c.allergies}`;
        })
        .join('\n');
    }

    // 7. Insurance / FHIR (multi-language keywords)
    if (
      q.includes('insur') || q.includes('claim') || q.includes('packet') || q.includes('fhir') || q.includes('nhcx') ||
      q.includes('बीमा') || q.includes('ವಿಮೆ') || q.includes('காப்பீடு') || q.includes('బీమా')
    ) {
      return `Insurance for ${p.fullName}: ${p.insuranceProvider} (Policy: ${p.policyNumber}). You have ${records.filter((r) => r.status === 'verified').length} Staff-Verified report(s) and ${activeMeds.length} active med(s) ready for 1-click JSON or FHIR/NHCX bundle export.`;
    }

    // 8. Profile / ABHA / Consent / Audit
    if (q.includes('abha') || q.includes('token') || q.includes('consent') || q.includes('audit') || q.includes('blood') || q.includes('age') || q.includes('id')) {
      return `Identity for ${p.fullName}: Health ID ${p.id}, ABHA ID ${p.abhaId || 'Not linked'}, Age ${calculateAge(p.dob)} yrs, Blood Group ${p.bloodGroup}. Active 30-min Doctor Token: ${p.consentToken || 'Revoked'}. Audit Log entries: ${(p.auditLog || []).length}.`;
    }

    // 9. Reports (multi-language keywords)
    if (
      q.includes('record') || q.includes('report') || q.includes('lab') || q.includes('history') ||
      q.includes('रिपोर्ट') || q.includes('ವರದಿ') || q.includes('அறிக்கை') || q.includes('రిపోర్ట్')
    ) {
      const latest = records[0];
      return latest
        ? `You have ${records.length} record(s). Latest: "${latest.title}" (${latest.date}, ${latest.facility}) — ${latest.summary}`
        : 'No medical records uploaded yet. Open Medical Record to upload via ReportSense AI.';
    }

    const sampleMed = activeMeds[0]?.name || 'your medications';
    const sampleLoop = pendingLoops[0]?.title || 'your CareLoops';
    return `For ${p.fullName} (${p.id}) regarding "${query}":\n• ${activeMeds.length} active med(s) (e.g., ${sampleMed})\n• ${records.length} medical report(s)\n• ${pendingLoops.length} open CareLoop(s) (e.g., ${sampleLoop})\nTry asking about a specific medicine, report, due date, or insurance packet!`;
  };

  const callGeminiOrFallback = async (userText) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return buildLocalDynamicReply(userText);
    }
    try {
      const contextPayload = currentUser
        ? JSON.stringify({
            role: userRole,
            profile: {
              id: currentUser.id,
              fullName: currentUser.fullName,
              gender: currentUser.gender,
              bloodGroup: currentUser.bloodGroup,
              abhaId: currentUser.abhaId,
              records: currentUser.records,
              medicines: currentUser.medicines,
              careLoops: currentUser.careLoops,
              children: currentUser.gender === 'Female' ? currentUser.children : undefined,
              insuranceProvider: currentUser.insuranceProvider,
              policyNumber: currentUser.policyNumber,
            },
          })
        : 'Public visitor (not logged in).';

      const targetLanguage = LANG_NAME[lang] || 'English';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: `You are the GLOBAL HEALTH MediSense AI 2.0 CareLoop Voice & Chat Assistant. Understand the user's message in any language (English, Hindi, Kannada, Tamil, Telugu, etc.) and reply in ${targetLanguage} (or match the user's spoken language) concisely and accurately using ONLY this live user context: ${contextPayload}. Never diagnose or prescribe.`,
                },
              ],
            },
            contents: [{ role: 'user', parts: [{ text: userText }] }],
          }),
        }
      );
      if (!res.ok) return buildLocalDynamicReply(userText);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || buildLocalDynamicReply(userText);
    } catch {
      return buildLocalDynamicReply(userText);
    }
  };

  const processMessage = async (text) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setMessages((prev) => [...prev, { sender: 'user', text: clean }]);
    setLoading(true);
    const reply = await callGeminiOrFallback(clean);
    setMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
    setLoading(false);
    speakReply(reply);
  };

  const handleSend = async (e, customPrompt) => {
    if (e) e.preventDefault();
    const text = (customPrompt || input).trim();
    if (!text || loading) return;
    if (!customPrompt) setInput('');
    await processMessage(text);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      setVoiceStatus('');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceStatus('Voice input not supported in this browser. Please type your message.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = SPEECH_LOCALE[lang] || 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
        setVoiceStatus(`Listening (${LANG_NAME[lang] || 'English'})...`);
      };

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setListening(false);
        setVoiceStatus('');
        if (transcript.trim()) {
          setInput('');
          processMessage(transcript);
        }
      };

      recognition.onerror = () => {
        setListening(false);
        setVoiceStatus('Could not capture voice. Please check mic permissions.');
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setVoiceStatus('Microphone unavailable.');
    }
  };

  return (
    <div
      className={`floating-chat-wrap ${userRole === 'patient' ? '' : 'public-view'}`}
      style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 90 }}
    >
      {open && (
        <div
          className="glass-panel-solid"
          style={{
            width: 370,
            maxWidth: 'calc(100vw - 24px)',
            height: 'min(485px, 68vh)',
            marginBottom: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Chat Header */}
          <div
            style={{
              padding: '13px 16px',
              background: 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)',
              color: '#FFFFFF',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BrandIcon size={30} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t(lang, 'chatTitle')}</div>
                <div style={{ fontSize: '0.7rem', opacity: 0.88 }}>
                  {currentUser ? `${currentUser.fullName} (${currentUser.id})` : t(lang, 'chatPublicGuide')}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => {
                  const next = !voiceEnabled;
                  setVoiceEnabled(next);
                  if (!next) window.speechSynthesis?.cancel?.();
                }}
                title={voiceEnabled ? 'Mute Voice Replies' : 'Enable Voice Replies'}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: 28,
                  height: 28,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: 28,
                  height: 28,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '86%',
                  padding: '10px 13px',
                  borderRadius: 16,
                  fontSize: '0.83rem',
                  lineHeight: 1.48,
                  whiteSpace: 'pre-line',
                  background:
                    m.sender === 'user'
                      ? 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)'
                      : 'rgba(255, 255, 255, 0.88)',
                  color: m.sender === 'user' ? '#FFFFFF' : '#1E293B',
                  border: m.sender === 'user' ? 'none' : '1px solid rgba(168,213,229,0.6)',
                }}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontStyle: 'italic' }}>
                Checking your live records...
              </div>
            )}
            {voiceStatus && (
              <div style={{ fontSize: '0.77rem', color: '#2B829C', fontWeight: 600 }}>
                {voiceStatus}
              </div>
            )}
          </div>

          {/* Quick Chips */}
          <div style={{ padding: '0 12px 6px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[t(lang, 'chatChipMeds'), t(lang, 'chatChipLoops'), t(lang, 'chatChipReport')].map((chip) => (
              <button
                key={chip}
                type="button"
                className="btn-glass"
                style={{ padding: '4px 10px', fontSize: '0.73rem', minHeight: 28 }}
                onClick={() => handleSend(null, chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Disclaimer */}
          <div style={{ padding: '3px 14px 6px', fontSize: '0.68rem', color: '#64748B', lineHeight: 1.35 }}>
            {t(lang, 'chatDisclaimer')}
          </div>

          {/* Input + Voice Mic Button */}
          <form
            onSubmit={handleSend}
            style={{
              padding: '10px 12px',
              borderTop: '1px solid rgba(168,213,229,0.5)',
              display: 'flex',
              gap: 8,
              background: 'rgba(255,255,255,0.65)',
              alignItems: 'center',
            }}
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={`Voice Input (${LANG_NAME[lang] || 'English'})`}
              aria-label="Voice Assistant Input"
              className={listening ? 'btn-danger-glass' : 'btn-glass'}
              style={{ padding: '8px 10px', minHeight: 38, borderRadius: '50%' }}
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} color="#2B829C" />}
            </button>
            <input
              className="glass-input"
              style={{ padding: '8px 12px', fontSize: '0.84rem' }}
              placeholder={t(lang, 'chatPlaceholder')}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ padding: '8px 13px', minHeight: 38 }}>
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open MediSense AI Assistant"
        className="btn-glass"
        style={{
          width: 60,
          height: 60,
          padding: 0,
          borderRadius: '50%',
          background: open ? 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)' : 'rgba(255, 255, 255, 0.92)',
          color: open ? '#FFFFFF' : '#1E293B',
          boxShadow: '0 14px 32px rgba(43, 130, 156, 0.34)',
        }}
      >
        {open ? <X size={24} /> : <BrandIcon size={40} />}
      </button>
    </div>
  );
}
