import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, MicOff, Volume2, VolumeX, KeyRound } from 'lucide-react';
import { BrandIcon } from './BrandLogo';
import { LANGUAGES, t } from '../data/translations';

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

function detectScriptLanguage(text, fallbackLang) {
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  return fallbackLang || 'en';
}

const INITIAL_GREETING = {
  en: 'Hello! I am connected directly to the Gemini backend. Ask any question in English, Hindi, Kannada, Tamil, or Telugu.',
  hi: 'नमस्ते! मैं सीधे Gemini बैकएंड से जुड़ा हूँ। हिंदी में कोई भी प्रश्न पूछें या बोलें।',
  kn: 'ನಮಸ್ಕಾರ! ನಾನು ನೇರವಾಗಿ Gemini ಬ್ಯಾಕ್‌ಎಂಡ್‌ಗೆ ಸಂಪರ್ಕಗೊಂಡಿದ್ದೇನೆ. ಕನ್ನಡದಲ್ಲಿ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
  ta: 'வணக்கம்! நான் நேரடியாக Gemini பின்தளத்துடன் இணைக்கப்பட்டுள்ளேன். தமிழில் எந்தக் கேள்வியும் கேளுங்கள்.',
  te: 'నమస్కారం! నేను నేరుగా Gemini బ్యాకెండ్‌కు కనెక్ట్ అయ్యాను. తెలుగులో ఏ ప్రశ్నైనా అడగండి.',
};

export default function FloatingChatAssistant({ lang, currentUser, userRole, unlockedPatient = null }) {
  const [open, setOpen] = useState(false);
  const [chatLang, setChatLang] = useState(lang || 'en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [backendConnected, setBackendConnected] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [keyStatus, setKeyStatus] = useState('');
  const recognitionRef = useRef(null);

  const [messages, setMessages] = useState([
    { sender: 'ai', text: INITIAL_GREETING[lang] || INITIAL_GREETING.en },
  ]);

  useEffect(() => {
    setChatLang(lang || 'en');
  }, [lang]);

  // Check Gemini backend health when chat opens
  useEffect(() => {
    if (!open) return;
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setBackendConnected(Boolean(d?.geminiConfigured)))
      .catch(() => setBackendConnected(false));
  }, [open]);

  // Automatically clear chat history, stop voice, and exit (close) on logout or user switch
  useEffect(() => {
    recognitionRef.current?.stop?.();
    window.speechSynthesis?.cancel?.();
    setListening(false);
    setInput('');
    setVoiceStatus('');
    setLoading(false);
    setMessages([
      { sender: 'ai', text: INITIAL_GREETING[lang] || INITIAL_GREETING.en },
    ]);
    if (!currentUser) {
      setOpen(false);
    }
  }, [currentUser?.id, userRole]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  const speakReply = (text, targetLang) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[•⚠️]/g, '').replace(/\n+/g, '. ');
      const utter = new SpeechSynthesisUtterance(clean);
      const locale = SPEECH_LOCALE[targetLang] || 'en-IN';
      utter.lang = locale;
      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang));
      if (matched) utter.voice = matched;
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore TTS errors
    }
  };

  const handleSaveBackendKey = async (e) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    setKeyStatus('Saving...');
    try {
      const res = await fetch('/api/set-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: trimmed }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setBackendConnected(true);
        setShowKeyBox(false);
        setKeyInput('');
        setKeyStatus('');
      } else {
        setKeyStatus(data.error || 'Failed to save key');
      }
    } catch {
      setKeyStatus('Backend server unreachable. Run "npm run server".');
    }
  };

  const processMessage = async (text) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const effectiveLang = detectScriptLanguage(clean, chatLang);
    const snapshot = [...messages];
    setMessages((prev) => [...prev, { sender: 'user', text: clean }]);
    setLoading(true);

    const userContext = currentUser
      ? JSON.stringify({
          role: userRole,
          profile: {
            id: currentUser.id,
            fullName: currentUser.fullName,
            dob: currentUser.dob,
            gender: currentUser.gender,
            bloodGroup: currentUser.bloodGroup,
            phone: currentUser.phone,
            email: currentUser.email,
            address: currentUser.address,
            emergencyContact: currentUser.emergencyContact,
            abhaId: currentUser.abhaId,
            consentToken: currentUser.consentToken,
            consents: currentUser.consents,
            hospitalName: currentUser.hospitalName,
            staffRole: currentUser.staffRole,
            department: currentUser.department,
            registrationId: currentUser.registrationId,
            records: currentUser.records,
            medicines: currentUser.medicines,
            careLoops: currentUser.careLoops,
            children: currentUser.gender === 'Female' ? currentUser.children : undefined,
            insuranceProvider: currentUser.insuranceProvider,
            policyNumber: currentUser.policyNumber,
            auditLog: currentUser.auditLog,
          },
          unlockedPatient:
            userRole === 'doctor' && unlockedPatient
              ? {
                  id: unlockedPatient.id,
                  fullName: unlockedPatient.fullName,
                  dob: unlockedPatient.dob,
                  gender: unlockedPatient.gender,
                  bloodGroup: unlockedPatient.bloodGroup,
                  phone: unlockedPatient.phone,
                  email: unlockedPatient.email,
                  address: unlockedPatient.address,
                  emergencyContact: unlockedPatient.emergencyContact,
                  abhaId: unlockedPatient.abhaId,
                  consentToken: unlockedPatient.consentToken,
                  records: unlockedPatient.records,
                  medicines: unlockedPatient.medicines,
                  careLoops: unlockedPatient.careLoops,
                  children: unlockedPatient.gender === 'Female' ? unlockedPatient.children : undefined,
                  insuranceProvider: unlockedPatient.insuranceProvider,
                  policyNumber: unlockedPatient.policyNumber,
                  auditLog: unlockedPatient.auditLog,
                }
              : null,
        })
      : null;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          targetLanguage: LANG_NAME[effectiveLang] || 'English',
          history: snapshot,
          userContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 400) {
          setShowKeyBox(true);
          setBackendConnected(false);
        }
        const errMsg = data?.error || `Backend error (${res.status}).`;
        setMessages((prev) => [...prev, { sender: 'ai', text: `⚠️ ${errMsg}` }]);
      } else {
        setBackendConnected(true);
        setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
        speakReply(data.reply, effectiveLang);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: '⚠️ Cannot reach Gemini backend server on port 3001. Ensure `npm run server` is running.',
        },
      ]);
    } finally {
      setLoading(false);
    }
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
      recognition.lang = SPEECH_LOCALE[chatLang] || 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
        setVoiceStatus(`Listening in ${LANG_NAME[chatLang] || 'English'}... speak to fill input`);
      };

      recognition.onresult = (event) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        setInput(fullTranscript);
        const lastResult = event.results[event.results.length - 1];
        if (lastResult && lastResult.isFinal) {
          setListening(false);
          setVoiceStatus('Voice recognized in input box — press Send or edit.');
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
            width: 375,
            maxWidth: 'calc(100vw - 24px)',
            height: 'min(500px, 70vh)',
            marginBottom: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Chat Header */}
          <div
            style={{
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)',
              color: '#FFFFFF',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <BrandIcon size={30} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {t(chatLang, 'chatTitle')}
                </div>
                <div style={{ fontSize: '0.68rem', opacity: 0.9 }}>
                  {currentUser ? `${currentUser.fullName} (${currentUser.id})` : t(chatLang, 'chatPublicGuide')} • {backendConnected ? 'Gemini Backend' : 'Key Required'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <button
                type="button"
                onClick={() => setShowKeyBox(!showKeyBox)}
                title="Configure Backend Gemini API Key"
                style={{
                  background: backendConnected ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.45)',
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
                <KeyRound size={14} />
              </button>
              <select
                aria-label="Voice & Reply Language"
                value={chatLang}
                onChange={(e) => setChatLang(e.target.value)}
                style={{
                  background: 'rgba(255,255,255,0.22)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.35)',
                  borderRadius: 9999,
                  padding: '3px 7px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} style={{ color: '#1E293B' }}>
                    {l.native}
                  </option>
                ))}
              </select>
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

          {/* Backend Gemini API Key Configuration */}
          {showKeyBox && (
            <form
              onSubmit={handleSaveBackendKey}
              style={{
                padding: '10px 12px',
                background: 'rgba(234,244,248,0.95)',
                borderBottom: '1px solid rgba(168,213,229,0.6)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  type="password"
                  className="glass-input"
                  style={{ padding: '6px 10px', fontSize: '0.76rem', minHeight: 32 }}
                  placeholder="Enter Gemini API Key (saved to backend .env)"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary" style={{ padding: '6px 10px', fontSize: '0.74rem', minHeight: 32 }}>
                  Save
                </button>
              </div>
              {keyStatus && <div style={{ fontSize: '0.72rem', color: '#BE123C' }}>{keyStatus}</div>}
            </form>
          )}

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
                Asking Gemini...
              </div>
            )}
            {voiceStatus && (
              <div style={{ fontSize: '0.76rem', color: '#2B829C', fontWeight: 600 }}>
                {voiceStatus}
              </div>
            )}
          </div>

          {/* Quick Chips */}
          <div style={{ padding: '0 12px 6px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[t(chatLang, 'chatChipMeds'), t(chatLang, 'chatChipLoops'), t(chatLang, 'chatChipReport')].map((chip) => (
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
            {t(chatLang, 'chatDisclaimer')}
          </div>

          {/* Input + Voice-to-Text Mic Button */}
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
              title={`Speak in ${LANG_NAME[chatLang] || 'English'} to auto-fill`}
              aria-label="Voice Assistant Input"
              className={listening ? 'btn-danger-glass' : 'btn-glass'}
              style={{ padding: '8px 10px', minHeight: 38, borderRadius: '50%' }}
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} color="#2B829C" />}
            </button>
            <input
              className="glass-input"
              style={{ padding: '8px 12px', fontSize: '0.84rem' }}
              placeholder={t(chatLang, 'chatPlaceholder')}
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
