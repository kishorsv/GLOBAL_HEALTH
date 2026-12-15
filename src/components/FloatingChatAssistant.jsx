import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, MicOff, Volume2, VolumeX, Square } from 'lucide-react';
import { BrandIcon } from './BrandLogo';
import { LANGUAGES, t } from '../data/translations';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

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
  en: 'Hello! Ask any question about your logged-in records, medications, CareLoops, or insurance.',
  hi: 'नमस्ते! अपने लॉगिन किए गए रिकॉर्ड, दवाओं, केयरलूप या बीमा के बारे में कोई भी प्रश्न पूछें।',
  kn: 'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಲಾಗಿನ್ ದಾಖಲೆಗಳು, ಔಷಧಿಗಳು, ಕೇರ್‌ಲೂಪ್‌ಗಳು ಅಥವಾ ವಿಮೆಯ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
  ta: 'வணக்கம்! உங்கள் கணக்கு பதிவுகள், மருந்துகள், கேர்லூப்கள் அல்லது காப்பீடு பற்றி எந்தக் கேள்வியும் கேளுங்கள்.',
  te: 'నమస్కారం! మీ లాగిన్ రికార్డులు, మందులు, కేర్‌లూప్స్ లేదా బీమా గురించి ఏ ప్రశ్నైనా అడగండి.',
};

export default function FloatingChatAssistant({ lang, currentUser, userRole, unlockedPatient = null }) {
  const [open, setOpen] = useState(false);
  const [chatLang, setChatLang] = useState(lang || 'en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const messagesEndRef = useRef(null);
  const sessionEpochRef = useRef(0);

  const [messages, setMessages] = useState([
    { sender: 'ai', text: INITIAL_GREETING[lang] || INITIAL_GREETING.en },
  ]);

  useEffect(() => {
    setChatLang(lang || 'en');
  }, [lang]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, open]);

  // Keep closed by default on login/logout; clear chat history and close on logout or user/patient switch
  useEffect(() => {
    sessionEpochRef.current += 1;
    recognitionRef.current?.stop?.();
    window.speechSynthesis?.cancel?.();
    setListening(false);
    setInput('');
    setVoiceStatus('');
    setLoading(false);
    setOpen(false);
    setMessages([
      { sender: 'ai', text: INITIAL_GREETING[lang] || INITIAL_GREETING.en },
    ]);
  }, [currentUser?.id, userRole, unlockedPatient?.id]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel?.();
    setSpeakingIdx(null);
  };

  const speakReply = (text, targetLang, msgIdx = null) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const detectedLang = detectScriptLanguage(text, targetLang);
      const clean = text.replace(/[•⚠️]/g, '').replace(/\n+/g, '. ');
      const utter = new SpeechSynthesisUtterance(clean);
      const locale = SPEECH_LOCALE[detectedLang] || 'en-IN';
      utter.lang = locale;
      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(detectedLang));
      if (matched) utter.voice = matched;
      utter.rate = 1.0;
      utter.onend = () => setSpeakingIdx(null);
      utter.onerror = () => setSpeakingIdx(null);
      setSpeakingIdx(msgIdx);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeakingIdx(null);
    }
  };

  const processMessage = async (text) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const effectiveLang = detectScriptLanguage(clean, chatLang);
    const snapshot = messages.filter((m, idx) => !m.isError && !(idx === 0 && m.sender === 'ai'));
    setMessages((prev) => [...prev, { sender: 'user', text: clean }]);
    setLoading(true);

    const activePatient =
      userRole === 'patient'
        ? currentUser
        : userRole === 'doctor'
          ? unlockedPatient
          : null;

    const patientContext = activePatient
      ? {
          id: activePatient.id,
          fullName: activePatient.fullName,
          dob: activePatient.dob,
          gender: activePatient.gender,
          bloodGroup: activePatient.bloodGroup,
          phone: activePatient.phone,
          email: activePatient.email,
          address: activePatient.address,
          emergencyContact: activePatient.emergencyContact,
          abhaId: activePatient.abhaId,
          consentToken: activePatient.consentToken,
          consents: activePatient.consents,
          records: activePatient.records,
          medicines: activePatient.medicines,
          careLoops: activePatient.careLoops,
          children: activePatient.gender === 'Female' ? activePatient.children : undefined,
          insuranceProvider: activePatient.insuranceProvider,
          policyNumber: activePatient.policyNumber,
          auditLog: activePatient.auditLog,
        }
      : null;

    const doctorProfile =
      userRole === 'doctor' && currentUser
        ? {
            id: currentUser.id,
            fullName: currentUser.fullName,
            hospitalName: currentUser.hospitalName,
            staffRole: currentUser.staffRole,
            department: currentUser.department,
            registrationId: currentUser.registrationId,
          }
        : null;

    const requestEpoch = sessionEpochRef.current;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          query: clean,
          history: snapshot,
          patient_id: activePatient?.id || null,
          session_user_id: currentUser?.id || null,
          session_role: userRole || null,
          target_language: LANG_NAME[effectiveLang] || 'English',
          patient_context: patientContext,
          doctor_profile: doctorProfile,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (requestEpoch !== sessionEpochRef.current) return;
      if (!res.ok) {
        const errMsg = data?.detail || data?.error || `Unable to process query (${res.status}).`;
        setMessages((prev) => [...prev, { sender: 'ai', text: errMsg, isError: true }]);
      } else if (!data || typeof data.reply !== 'string') {
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text: 'Unexpected response from the AI backend. Please try again.', isError: true },
        ]);
      } else {
        setMessages((prev) => {
          const next = [...prev, { sender: 'ai', text: data.reply }];
          if (voiceEnabled) speakReply(data.reply, effectiveLang, next.length - 1);
          return next;
        });
      }
    } catch (err) {
      if (requestEpoch !== sessionEpochRef.current) return;
      let msg = 'Unable to reach the AI backend service. Please try again.';
      if (err?.name === 'AbortError') {
        msg = 'The AI assistant request timed out. Please try again.';
      }
      setMessages((prev) => [...prev, { sender: 'ai', text: msg, isError: true }]);
    } finally {
      clearTimeout(timeoutId);
      if (requestEpoch === sessionEpochRef.current) {
        setLoading(false);
      }
    }
  };

  const handleSend = async (e, customPrompt) => {
    if (e) e.preventDefault();
    const text = (customPrompt || input).trim();
    if (!text || loading) return;
    if (!customPrompt) setInput('');
    await processMessage(text);
  };

  const sendAudioBlob = async (audioBlob) => {
    const requestEpoch = sessionEpochRef.current;
    const activePatient =
      userRole === 'patient'
        ? currentUser
        : userRole === 'doctor'
          ? unlockedPatient
          : null;
    const doctorProfile =
      userRole === 'doctor' && currentUser
        ? {
            id: currentUser.id,
            fullName: currentUser.fullName,
            hospitalName: currentUser.hospitalName,
            staffRole: currentUser.staffRole,
            department: currentUser.department,
            registrationId: currentUser.registrationId,
          }
        : null;
    const snapshot = messages.filter((m, idx) => !m.isError && !(idx === 0 && m.sender === 'ai')).slice(-6);
    setMessages((prev) => [...prev, { sender: 'user', text: '🎤 Voice message' }]);
    setLoading(true);
    setVoiceStatus('Processing voice...');
    try {
      const form = new FormData();
      form.append('audio', audioBlob, 'voice.webm');
      form.append('history', JSON.stringify(snapshot));
      if (activePatient?.id) form.append('patient_id', activePatient.id);
      if (currentUser?.id) form.append('session_user_id', currentUser.id);
      if (userRole) form.append('session_role', userRole);
      form.append('target_language', LANG_NAME[chatLang] || 'English');
      if (activePatient) form.append('patient_context', JSON.stringify(activePatient));
      if (doctorProfile) form.append('doctor_profile', JSON.stringify(doctorProfile));
      const res = await fetch(`${API_BASE_URL}/api/v1/chat-audio`, { method: 'POST', body: form });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (requestEpoch !== sessionEpochRef.current) return;
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text: data?.detail || data?.error || 'Unable to process audio input.', isError: true },
        ]);
      } else if (!data || typeof data.reply !== 'string') {
        setMessages((prev) => [
          ...prev,
          { sender: 'ai', text: 'Unexpected response from the AI backend.', isError: true },
        ]);
      } else {
        setMessages((prev) => {
          const next = [...prev, { sender: 'ai', text: data.reply }];
          if (voiceEnabled) speakReply(data.reply, chatLang, next.length - 1);
          return next;
        });
      }
    } catch {
      if (requestEpoch === sessionEpochRef.current) {
        setMessages((prev) => [...prev, { sender: 'ai', text: 'Unable to send audio to the AI backend.', isError: true }]);
      }
    } finally {
      if (requestEpoch === sessionEpochRef.current) {
        setLoading(false);
        setVoiceStatus('');
      }
    }
  };

  const toggleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop?.();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setListening(false);
      setVoiceStatus('');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
        navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
          const recorder = new MediaRecorder(stream);
          const chunks = [];
          recorder.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
          recorder.onstop = () => {
            stream.getTracks().forEach((tr) => tr.stop());
            if (chunks.length) sendAudioBlob(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
          };
          mediaRecorderRef.current = recorder;
          recorder.start();
          setListening(true);
          setVoiceStatus('Recording... Tap mic again to send.');
        }).catch(() => {
          setVoiceStatus('Microphone permission denied. Please type your message.');
        });
        return;
      }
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
        setVoiceStatus(`Listening in ${LANG_NAME[chatLang] || 'English'}...`);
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
          setVoiceStatus('');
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
          {/* Clean Chat Header */}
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
                  {currentUser ? `${currentUser.fullName} (${currentUser.id})` : t(chatLang, 'chatPublicGuide')}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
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
                      : m.isError
                        ? 'rgba(254, 242, 242, 0.94)'
                        : 'rgba(255, 255, 255, 0.88)',
                  color: m.sender === 'user' ? '#FFFFFF' : m.isError ? '#B91C1C' : '#1E293B',
                  border:
                    m.sender === 'user'
                      ? 'none'
                      : m.isError
                        ? '1px solid rgba(248, 113, 113, 0.65)'
                        : '1px solid rgba(168,213,229,0.6)',
                }}
              >
                <div>{m.text}</div>
                {m.sender === 'ai' && !m.isError && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => (speakingIdx === idx ? stopSpeaking() : speakReply(m.text, chatLang, idx))}
                      title={speakingIdx === idx ? 'Stop Speaking' : 'Read Aloud'}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#3898B3',
                        padding: 2,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: '0.68rem',
                        fontWeight: 600,
                      }}
                    >
                      {speakingIdx === idx ? <Square size={11} /> : <Volume2 size={12} />}
                      {speakingIdx === idx ? 'Stop' : 'Speak'}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontStyle: 'italic' }}>
                Responding...
              </div>
            )}
            {voiceStatus && (
              <div style={{ fontSize: '0.76rem', color: '#2B829C', fontWeight: 600 }}>
                {voiceStatus}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Chips */}
          <div style={{ padding: '0 12px 6px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[t(chatLang, 'chatChipMeds'), t(chatLang, 'chatChipLoops'), t(chatLang, 'chatChipReport')].map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                className="btn-glass"
                style={{ padding: '4px 10px', fontSize: '0.73rem', minHeight: 28, opacity: loading ? 0.6 : 1 }}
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
              disabled={loading}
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
              disabled={loading}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={loading || !input.trim()} className="btn-primary" style={{ padding: '8px 13px', minHeight: 38 }}>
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
