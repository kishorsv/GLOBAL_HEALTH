import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, MicOff, Volume2, VolumeX, KeyRound } from 'lucide-react';
import { BrandIcon } from './BrandLogo';
import { LANGUAGES, t } from '../data/translations';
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

function detectScriptLanguage(text, fallbackLang) {
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  return fallbackLang || 'en';
}

const LOCALIZED_REPLIES = {
  en: {
    greeting: 'Hello! Speak or type in English, Hindi, Kannada, Tamil, or Telugu. Voice fills the input box automatically.',
    about: (name) =>
      `GLOBAL HEALTH (MediSense AI 2.0 / CareLoop) is a patient-centric digital health vault, care-continuity, and insurance platform built for Hackkshetra 3.0 by Team Orbit 3.0 (Kishor S V, Yashas Gowda A V, Yogananda H S, and Aishwarya — Mysuru Royal Institute of Technology).`,
    publicInfo: (q) =>
      `Please log in first to ask about your health records, medications, CareLoops, or insurance. No data is shown before login.`,
    doctorInfo: (doc, q) =>
      `Signed in as ${doc.fullName} (${doc.staffRole}, ${doc.hospitalName}). Regarding "${q}": unlock any patient using Health ID or ABHA ID + 30-Min Token.`,
    noMeds: (name) => `${name}, you currently have no active medications.`,
    medsList: (name, count, lines) => `${name}, your ${count} active medication(s):\n${lines}`,
    allLoopsClosed: (count) => `All ${count} CareLoops are closed and verified.`,
    loopsList: (overdueCount, lines) =>
      `${overdueCount > 0 ? `⚠️ ${overdueCount} Overdue CareGap Alert(s)!\n` : ''}${lines}`,
    childFemaleOnly: (g) => `Child Health (0–5 yrs) is only enabled for Female profiles (current: ${g}).`,
    noChildren: 'No children registered yet. Open Child Health (0–5) to add a child.',
    childSummary: (lines) => `Child Health (0–5 yrs) Summary:\n${lines}`,
    insurance: (p, verifiedCount, activeCount) =>
      `Insurance for ${p.fullName}: ${p.insuranceProvider} (Policy: ${p.policyNumber}). ${verifiedCount} verified report(s) and ${activeCount} active med(s) ready for 1-click claim packet or FHIR/NHCX export.`,
    identity: (p, age) =>
      `Identity: ${p.fullName} (${p.id}), ABHA: ${p.abhaId || 'Not linked'}, Age: ${age} yrs, Blood: ${p.bloodGroup}. Active Token: ${p.consentToken || 'Revoked'}.`,
    latestReport: (count, latest) =>
      `You have ${count} report(s). Latest: "${latest.title}" (${latest.date}, ${latest.facility}) — ${latest.summary}`,
    noReports: 'No medical records uploaded yet.',
    summary: (p, activeCount, recCount, openCount) =>
      `${p.fullName} (${p.id}): ${activeCount} active medication(s), ${recCount} medical report(s), ${openCount} open CareLoop(s).`,
  },
  kn: {
    greeting: 'ನಮಸ್ಕಾರ! ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ. ನಿಮ್ಮ ಧ್ವನಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಇನ್‌ಪುಟ್ ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಭರ್ತಿಯಾಗುತ್ತದೆ.',
    about: () =>
      'GLOBAL HEALTH (ಮೆಡಿಸೆನ್ಸ್ AI 2.0 / ಕೇರ್‌ಲೂಪ್) ಹ್ಯಾಕ್‌ಕ್ಷೇತ್ರ 3.0 ಗಾಗಿ Team Orbit 3.0 (ಕಿಶೋರ್ ಎಸ್ ವಿ, ಯಶಸ್ ಗೌಡ ಎ ವಿ, ಯೋಗಾನಂದ ಎಚ್ ಎಸ್, ಐಶ್ವರ್ಯ — ಮೈಸೂರು ರಾಯಲ್ ಇನ್‌ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಟೆಕ್ನಾಲಜಿ) ನಿರ್ಮಿಸಿದ ಡಿಜಿಟಲ್ ಆರೋಗ್ಯ ವಾಲ್ಟ್ ಮತ್ತು ಕೇರ್‌ಲೂಪ್ ವೇದಿಕೆಯಾಗಿದೆ.',
    publicInfo: () =>
      `ದಯವಿಟ್ಟು ಮೊದಲು ಲಾಗಿನ್ ಆಗಿ. ಲಾಗಿನ್ ಆದ ನಂತರ ಮಾತ್ರ ನಿಮ್ಮ ಸಂಗ್ರಹಿಸಿದ ಆರೋಗ್ಯ ದಾಖಲೆಗಳ ಮಾಹಿತಿಯನ್ನು ನೀಡಲಾಗುತ್ತದೆ.`,
    doctorInfo: (doc, q) =>
      `${doc.fullName} (${doc.hospitalName}) ಆಗಿ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ. "${q}" ಕುರಿತು ರೋಗಿಯ ಹೆಲ್ತ್ ID ಮತ್ತು 30-ನಿಮಿಷದ ಟೋಕನ್ ಬಳಸಿ ದಾಖಲೆ ತೆರೆಯಿರಿ.`,
    noMeds: (name) => `${name}, ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸಕ್ರಿಯ ಔಷಧಿಗಳಿಲ್ಲ.`,
    medsList: (name, count, lines) => `${name}, ನಿಮ್ಮ ${count} ಸಕ್ರಿಯ ಔಷಧಿಗಳು:\n${lines}`,
    allLoopsClosed: (count) => `ಎಲ್ಲಾ ${count} ಕೇರ್‌ಲೂಪ್‌ಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ ಮತ್ತು ದೃಢೀಕರಿಸಲಾಗಿದೆ.`,
    loopsList: (overdueCount, lines) =>
      `${overdueCount > 0 ? `⚠️ ${overdueCount} ಅವಧಿ ಮೀರಿದ ಕೇರ್‌ಗ್ಯಾಪ್ ಎಚ್ಚರಿಕೆಗಳಿವೆ!\n` : ''}${lines}`,
    childFemaleOnly: () => `ಮಕ್ಕಳ ಆರೋಗ್ಯ (0–5 ವರ್ಷ) ಮಾಡ್ಯೂಲ್ ಮಹಿಳಾ ಪ್ರೊಫೈಲ್‌ಗಳಿಗೆ ಮಾತ್ರ ಲಭ್ಯವಿದೆ.`,
    noChildren: 'ಇನ್ನೂ ಯಾವುದೇ ಮಗುವಿನ ದಾಖಲೆ ಸೇರಿಸಿಲ್ಲ. ಮಕ್ಕಳ ಆರೋಗ್ಯ (0–5) ಟ್ಯಾಬ್ ತೆರೆಯಿರಿ.',
    childSummary: (lines) => `ಮಕ್ಕಳ ಆರೋಗ್ಯ (0–5 ವರ್ಷ) ಸಾರಾಂಶ:\n${lines}`,
    insurance: (p, verifiedCount, activeCount) =>
      `${p.fullName} ಅವರ ವಿಮೆ: ${p.insuranceProvider} (ಪಾಲಿಸಿ: ${p.policyNumber}). ${verifiedCount} ದೃಢೀಕೃತ ವರದಿಗಳು ಮತ್ತು ${activeCount} ಸಕ್ರಿಯ ಔಷಧಿಗಳು 1-ಕ್ಲಿಕ್ ವಿಮಾ ಪ್ಯಾಕೆಟ್‌ಗೆ ಸಿದ್ಧವಾಗಿವೆ.`,
    identity: (p, age) =>
      `ಗುರುತು: ${p.fullName} (${p.id}), ABHA: ${p.abhaId || 'ಲಭ್ಯವಿಲ್ಲ'}, ವಯಸ್ಸು: ${age} ವರ್ಷ, ರಕ್ತದ ಗುಂಪು: ${p.bloodGroup}. ಸಕ್ರಿಯ ಟೋಕನ್: ${p.consentToken || 'ರದ್ದುಗೊಂಡಿದೆ'}.`,
    latestReport: (count, latest) =>
      `ನಿಮ್ಮಲ್ಲಿ ${count} ವರದಿಗಳಿವೆ. ಇತ್ತೀಚಿನದು: "${latest.title}" (${latest.date}, ${latest.facility}) — ${latest.summary}`,
    noReports: 'ಇನ್ನೂ ಯಾವುದೇ ವೈದ್ಯಕೀಯ ವರದಿಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿಲ್ಲ.',
    summary: (p, activeCount, recCount, openCount) =>
      `${p.fullName} (${p.id}): ${activeCount} ಸಕ್ರಿಯ ಔಷಧಿಗಳು, ${recCount} ವೈದ್ಯಕೀಯ ವರದಿಗಳು, ${openCount} ಬಾಕಿ ಕೇರ್‌ಲೂಪ್‌ಗಳು.`,
  },
  hi: {
    greeting: 'नमस्ते! हिंदी में बोलें या टाइप करें। आपकी आवाज़ अपने आप इनपुट बॉक्स में भर जाएगी।',
    about: () =>
      'GLOBAL HEALTH (मेडीसेंस AI 2.0 / केयरलूप) Hackkshetra 3.0 के लिए Team Orbit 3.0 (किशोर एस वी, यशस गौड़ा ए वी, योगानंद एच एस, ऐश्वर्या — मैसूरु रॉयल इंस्टीट्यूट ऑफ टेक्नोलॉजी) द्वारा बनाया गया डिजिटल स्वास्थ्य वॉल्ट है।',
    publicInfo: () =>
      `कृपया पहले लॉगिन करें। लॉगिन के बाद ही आपके खाते में संग्रहीत स्वास्थ्य डेटा से जानकारी दी जाएगी।`,
    doctorInfo: (doc, q) =>
      `${doc.fullName} (${doc.hospitalName}) के रूप में साइन इन हैं। "${q}" के लिए मरीज़ की हेल्थ ID और 30-मिनट टोकन से रिकॉर्ड खोलें।`,
    noMeds: (name) => `${name}, वर्तमान में कोई सक्रिय दवा नहीं है।`,
    medsList: (name, count, lines) => `${name}, आपकी ${count} सक्रिय दवाएं:\n${lines}`,
    allLoopsClosed: (count) => `सभी ${count} केयरलूप बंद और सत्यापित हैं।`,
    loopsList: (overdueCount, lines) =>
      `${overdueCount > 0 ? `⚠️ ${overdueCount} अतिदेय केयरगैप अलर्ट!\n` : ''}${lines}`,
    childFemaleOnly: () => `बाल स्वास्थ्य (0–5 वर्ष) केवल महिला प्रोफ़ाइल के लिए उपलब्ध है।`,
    noChildren: 'अभी कोई बच्चा पंजीकृत नहीं है। बाल स्वास्थ्य (0–5) टैब खोलें।',
    childSummary: (lines) => `बाल स्वास्थ्य (0–5 वर्ष) सारांश:\n${lines}`,
    insurance: (p, verifiedCount, activeCount) =>
      `${p.fullName} का बीमा: ${p.insuranceProvider} (पॉलिसी: ${p.policyNumber})। ${verifiedCount} सत्यापित रिपोर्ट और ${activeCount} सक्रिय दवाएं 1-क्लिक बीमा पैकेट के लिए तैयार हैं।`,
    identity: (p, age) =>
      `पहचान: ${p.fullName} (${p.id}), ABHA: ${p.abhaId || 'लिंक नहीं'}, आयु: ${age} वर्ष, ब्लड ग्रुप: ${p.bloodGroup}। सक्रिय टोकन: ${p.consentToken || 'रद्द'}।`,
    latestReport: (count, latest) =>
      `आपके पास ${count} रिपोर्ट हैं। नवीनतम: "${latest.title}" (${latest.date}, ${latest.facility}) — ${latest.summary}`,
    noReports: 'अभी तक कोई मेडिकल रिपोर्ट अपलोड नहीं की गई है।',
    summary: (p, activeCount, recCount, openCount) =>
      `${p.fullName} (${p.id}): ${activeCount} सक्रिय दवाएं, ${recCount} मेडिकल रिपोर्ट, ${openCount} खुले केयरलूप।`,
  },
  ta: {
    greeting: 'வணக்கம்! தமிழில் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள். உங்கள் குரல் தானாகவே உள்ளீட்டுப் பெட்டியில் நிரப்பப்படும்.',
    about: () =>
      'GLOBAL HEALTH (மெடிசென்ஸ் AI 2.0 / கேர்லூப்) Hackkshetra 3.0 க்காக Team Orbit 3.0 (கிஷோர் எஸ் வி, யஷஸ் கவுடா ஏ வி, யோகானந்தா எச் எஸ், ஐஸ்வர்யா — மைசூரு ராயல் இன்ஸ்டிடியூட் ஆஃப் டெக்னாலஜி) உருவாக்கிய டிஜிட்டல் சுகாதார வால்ட் ஆகும்.',
    publicInfo: () =>
      `தயவுசெய்து முதலில் உள்நுழையவும். உள்நுழைந்த பிறகு மட்டுமே உங்கள் கணக்கில் சேமிக்கப்பட்ட தரவுகளிலிருந்து பதில் அளிக்கப்படும்.`,
    doctorInfo: (doc, q) =>
      `${doc.fullName} (${doc.hospitalName}) ஆக உள்நுழைந்துள்ளீர்கள். "${q}" தொடர்பாக நோயாளியின் ஹெல்த் ID மற்றும் 30-நிமிட டோக்கனைப் பயன்படுத்தவும்.`,
    noMeds: (name) => `${name}, தற்போது செயலில் உள்ள மருந்துகள் எதுவும் இல்லை.`,
    medsList: (name, count, lines) => `${name}, உங்கள் ${count} செயலில் உள்ள மருந்துகள்:\n${lines}`,
    allLoopsClosed: (count) => `அனைத்து ${count} கேர்லூப்களும் மூடப்பட்டு சரிபார்க்கப்பட்டன.`,
    loopsList: (overdueCount, lines) =>
      `${overdueCount > 0 ? `⚠️ ${overdueCount} காலாவதியான கேர்கேப் எச்சரிக்கை!\n` : ''}${lines}`,
    childFemaleOnly: () => `குழந்தை நலம் (0–5 வயது) பெண் சுயவிவரங்களுக்கு மட்டுமே இயக்கப்பட்டுள்ளது.`,
    noChildren: 'இன்னும் குழந்தைகள் சேர்க்கப்படவில்லை. குழந்தை நலம் (0–5) தாவலைத் திறக்கவும்.',
    childSummary: (lines) => `குழந்தை நலம் (0–5 வயது) சுருக்கம்:\n${lines}`,
    insurance: (p, verifiedCount, activeCount) =>
      `${p.fullName} காப்பீடு: ${p.insuranceProvider} (பாலிசி: ${p.policyNumber}). ${verifiedCount} சரிபார்க்கப்பட்ட அறிக்கைகள் மற்றும் ${activeCount} மருந்துகள் தயாராக உள்ளன.`,
    identity: (p, age) =>
      `அடையாளம்: ${p.fullName} (${p.id}), ABHA: ${p.abhaId || 'இணைக்கப்படவில்லை'}, வயது: ${age}, இரத்த வகை: ${p.bloodGroup}. டோக்கன்: ${p.consentToken || 'ரத்து'}.`,
    latestReport: (count, latest) =>
      `உங்களிடம் ${count} அறிக்கைகள் உள்ளன. சமீபத்தியது: "${latest.title}" (${latest.date}, ${latest.facility}) — ${latest.summary}`,
    noReports: 'இன்னும் மருத்துவ அறிக்கைகள் எதுவும் பதிவேற்றப்படவில்லை.',
    summary: (p, activeCount, recCount, openCount) =>
      `${p.fullName} (${p.id}): ${activeCount} மருந்துகள், ${recCount} அறிக்கைகள், ${openCount} கேர்லூப்கள்.`,
  },
  te: {
    greeting: 'నమస్కారం! తెలుగులో మాట్లాడండి లేదా టైప్ చేయండి. మీ వాయిస్ ఆటోమేటిక్‌గా ఇన్‌పుట్ బాక్స్‌లో నింపబడుతుంది.',
    about: () =>
      'GLOBAL HEALTH (మెడిసెన్స్ AI 2.0 / కేర్‌లూప్) Hackkshetra 3.0 కోసం Team Orbit 3.0 (కిషోర్ ఎస్ వి, యశస్ గౌడ ఎ వి, యోగానంద హెచ్ ఎస్, ఐశ్వర్య — మైసూరు రాయల్ ఇన్‌స్టిట్యూట్ ఆఫ్ టెక్నాలజీ) నిర్మించిన డిజిటల్ ఆరోగ్య వాల్ట్.',
    publicInfo: () =>
      `దయచేసి ముందుగా లాగిన్ అవ్వండి. లాగిన్ అయిన తర్వాత మాత్రమే మీ ఖాతాలో నిల్వ ఉన్న ఆరోగ్య డేటా నుండి సమాచారం ఇవ్వబడుతుంది.`,
    doctorInfo: (doc, q) =>
      `${doc.fullName} (${doc.hospitalName}) గా లాగిన్ అయ్యారు. "${q}" కోసం రోగి హెల్త్ ID మరియు 30-నిమిషాల టోకెన్‌తో రికార్డ్ తెరవండి.`,
    noMeds: (name) => `${name}, ప్రస్తుతం యాక్టివ్ మందులు ఏవీ లేవు.`,
    medsList: (name, count, lines) => `${name}, మీ ${count} యాక్టివ్ మందులు:\n${lines}`,
    allLoopsClosed: (count) => `అన్ని ${count} కేర్‌లూప్స్ మూసివేయబడి ధృవీకరించబడ్డాయి.`,
    loopsList: (overdueCount, lines) =>
      `${overdueCount > 0 ? `⚠️ ${overdueCount} గడువు ముగిసిన కేర్‌గ్యాప్ అలర్ట్!\n` : ''}${lines}`,
    childFemaleOnly: () => `శిశు ఆరోగ్యం (0–5 సంవత్సరాలు) మహిళా ప్రొఫైల్‌లకు మాత్రమే అందుబాటులో ఉంది.`,
    noChildren: 'ఇంకా పిల్లల వివరాలు చేర్చలేదు. శిశు ఆరోగ్యం (0–5) ట్యాబ్ తెరవండి.',
    childSummary: (lines) => `శిశు ఆరోగ్యం (0–5 సం.) సారాంశం:\n${lines}`,
    insurance: (p, verifiedCount, activeCount) =>
      `${p.fullName} బీమా: ${p.insuranceProvider} (పాలసీ: ${p.policyNumber}). ${verifiedCount} ధృవీకరించిన రిపోర్టులు మరియు ${activeCount} మందులు 1-క్లిక్ క్లెయిమ్‌కు సిద్ధంగా ఉన్నాయి.`,
    identity: (p, age) =>
      `గుర్తింపు: ${p.fullName} (${p.id}), ABHA: ${p.abhaId || 'లింక్ కాలేదు'}, వయసు: ${age} సం., బ్లడ్ గ్రూప్: ${p.bloodGroup}. టోకెన్: ${p.consentToken || 'రద్దు'}.`,
    latestReport: (count, latest) =>
      `మీ వద్ద ${count} రిపోర్టులు ఉన్నాయి. తాజాది: "${latest.title}" (${latest.date}, ${latest.facility}) — ${latest.summary}`,
    noReports: 'ఇంకా మెడికల్ రిపోర్టులు అప్‌లోడ్ చేయలేదు.',
    summary: (p, activeCount, recCount, openCount) =>
      `${p.fullName} (${p.id}): ${activeCount} మందులు, ${recCount} రిపోర్టులు, ${openCount} యాక్టివ్ కేర్‌లూప్స్.`,
  },
};

export default function FloatingChatAssistant({ lang, currentUser, userRole }) {
  const [open, setOpen] = useState(false);
  const [chatLang, setChatLang] = useState(lang || 'en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(() => {
    try {
      return localStorage.getItem('global_health_gemini_key') || '';
    } catch {
      return '';
    }
  });
  const recognitionRef = useRef(null);

  const activeGeminiKey = import.meta.env.VITE_GEMINI_API_KEY || customApiKey.trim();

  useEffect(() => {
    setChatLang(lang || 'en');
  }, [lang]);

  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: LOCALIZED_REPLIES[lang]?.greeting || LOCALIZED_REPLIES.en.greeting,
    },
  ]);

  // Automatically clear chat history, stop voice, and exit (close) on logout or user switch
  useEffect(() => {
    recognitionRef.current?.stop?.();
    window.speechSynthesis?.cancel?.();
    setListening(false);
    setInput('');
    setVoiceStatus('');
    setLoading(false);
    setMessages([
      {
        sender: 'ai',
        text: LOCALIZED_REPLIES[lang]?.greeting || LOCALIZED_REPLIES.en.greeting,
      },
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

  const buildLocalDynamicReply = (query, targetLang) => {
    const L = LOCALIZED_REPLIES[targetLang] || LOCALIZED_REPLIES.en;
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter((w) => w.length >= 3);

    if (
      q.includes('about') || q.includes('explain') || q.includes('web') || q.includes('wed') ||
      q.includes('site') || q.includes('team') || q.includes('hackkshetra') || q.includes('orbit') ||
      q.includes('aishwarya') || q.includes('ಬಗ್ಗೆ') || q.includes('ವಿವರ') || q.includes('बारे') ||
      q.includes('பற்றி') || q.includes('గురించి')
    ) {
      return L.about();
    }

    if (!currentUser) {
      return L.publicInfo(query);
    }

    if (userRole === 'doctor') {
      return L.doctorInfo(currentUser, query);
    }

    const p = currentUser;
    const meds = p.medicines || [];
    const activeMeds = meds.filter((m) => m.status === 'active');
    const pastMeds = meds.filter((m) => m.status !== 'active');
    const records = p.records || [];
    const loops = p.careLoops || [];
    const pendingLoops = loops.filter((c) => c.status !== 'completed');
    const overdueLoops = loops.filter((c) => c.status === 'overdue');

    // 1. Direct Contact / Emergency / Address / Doctor / Profile field queries
    if (q.includes('emergency') || q.includes('contact')) {
      return `Emergency Contact for ${p.fullName}: ${p.emergencyContact} | Phone: ${p.phone}`;
    }
    if (q.includes('address') || q.includes('where') || q.includes('city')) {
      return `Registered Address: ${p.address}`;
    }
    if (q.includes('phone') || q.includes('mobile') || q.includes('email')) {
      return `Phone: ${p.phone} | Email: ${p.email}`;
    }
    if (q.includes('blood')) {
      return `${p.fullName}'s Blood Group is ${p.bloodGroup}.`;
    }
    if (q.includes('age') || q.includes('dob') || q.includes('birth')) {
      return `${p.fullName} — DOB: ${p.dob} (${calculateAge(p.dob)} years old).`;
    }
    if (q.includes('abha') || q.includes('token') || q.includes('consent') || q.includes('id')) {
      return L.identity(p, calculateAge(p.dob));
    }
    if (q.includes('audit') || q.includes('security') || q.includes('log') || q.includes('privacy')) {
      const latestLog = (p.auditLog || [])[0];
      return `Security Audit Log (${(p.auditLog || []).length} entries, AES-256 / TLS 1.3):\n` +
        (latestLog ? `Latest: ${latestLog.timestamp} — ${latestLog.actor} (${latestLog.method}): ${latestLog.scope}` : 'No audit events yet.');
    }

    // 2. Specific medication match (by any word in drug name or purpose)
    const matchedMed = meds.find((m) =>
      tokens.some((tok) => m.name.toLowerCase().includes(tok) || (m.purpose && m.purpose.toLowerCase().includes(tok)))
    );
    if (matchedMed) {
      return `${matchedMed.name} (${matchedMed.status.toUpperCase()}): Dosage ${matchedMed.dosage}, Schedule: ${matchedMed.schedule}. Purpose: ${matchedMed.purpose}. Prescribed by ${matchedMed.prescribedBy}.`;
    }

    // 3. Drug interaction query
    const interactionMatch = DRUG_INTERACTIONS.find((rule) =>
      rule.pair.some((kw) => q.includes(kw.toLowerCase()))
    );
    if (q.includes('interact') || q.includes('conflict') || interactionMatch) {
      if (interactionMatch) {
        return `[${interactionMatch.severity}] ${interactionMatch.pair.join(' + ')}: ${interactionMatch.message}`;
      }
      const activeNames = activeMeds.map((m) => m.name.toLowerCase());
      const hits = DRUG_INTERACTIONS.filter((rule) =>
        rule.pair.some((kw) => activeNames.some((n) => n.includes(kw.toLowerCase())))
      );
      return hits.length > 0
        ? hits.map((h) => `• [${h.severity}] ${h.pair.join(' + ')}: ${h.message}`).join('\n')
        : `No drug conflicts detected for your ${activeMeds.length} active medication(s).`;
    }

    // 4. Past medications
    if (q.includes('past') || q.includes('completed') || q.includes('old med')) {
      return pastMeds.length > 0
        ? `Past Medications (${pastMeds.length}):\n` + pastMeds.map((m) => `• ${m.name} (${m.dosage}) — ${m.purpose}`).join('\n')
        : 'No past medications recorded.';
    }

    // 5. Specific medical report / lab metric match (e.g., hba1c, tsh, ferritin, hemoglobin, bp, echo, xray)
    const matchedRec = records.find((r) => {
      const haystack = `${r.title} ${r.facility} ${r.doctor} ${r.category} ${r.summary} ${(r.findings || []).join(' ')}`.toLowerCase();
      return tokens.some((tok) => haystack.includes(tok));
    });
    if (matchedRec) {
      return `Report "${matchedRec.title}" (${matchedRec.date} • ${matchedRec.facility}):\n${matchedRec.summary}\nFindings: ${(matchedRec.findings || []).join(' | ')}\nStatus: ${matchedRec.status === 'verified' ? 'Staff Verified' : 'Pending Verification'}`;
    }

    // 6. Specific CareLoop match
    const matchedLoop = loops.find((c) => {
      const haystack = `${c.title} ${c.facility} ${c.orderedBy} ${c.notes} ${c.qrToken}`.toLowerCase();
      return tokens.some((tok) => haystack.includes(tok));
    });
    if (matchedLoop) {
      return `CareLoop "${matchedLoop.title}": Status ${matchedLoop.status.toUpperCase()}, Due ${matchedLoop.dueDate}, QR Token: ${matchedLoop.qrToken}. ${matchedLoop.notes}`;
    }

    // 7. Specific Child Health match (by child name, vaccine, allergy, checkup)
    if (
      p.gender === 'Female' &&
      (p.children || []).some((c) => q.includes(c.name.toLowerCase().split(' ')[0]))
    ) {
      const c = p.children.find((ch) => q.includes(ch.name.toLowerCase().split(' ')[0]));
      const due = c.vaccinations.filter((v) => v.status === 'due');
      return `${c.name} (${calculateChildAgeText(c.dob)}, Blood ${c.bloodGroup}):\n• Allergies: ${c.allergies}\n• Birth: ${c.birthNotes}\n• Due Vaccines: ${due.length > 0 ? due.map((v) => `${v.name} (${v.date})`).join(', ') : 'None'}\n• Latest Checkup: ${c.checkups[0]?.notes || 'N/A'}`;
    }

    // 8. Broad category intents (multi-language)
    if (
      q.includes('med') || q.includes('drug') || q.includes('dosage') || q.includes('pill') ||
      q.includes('दवा') || q.includes('गोली') || q.includes('ಔಷಧ') || q.includes('ಮಾತ್ರೆ') ||
      q.includes('மருந்து') || q.includes('மாத்திரை') || q.includes('మందు')
    ) {
      if (activeMeds.length === 0) return L.noMeds(p.fullName);
      const lines = activeMeds.map((m) => `• ${m.name} (${m.dosage}) — ${m.schedule}`).join('\n');
      return L.medsList(p.fullName, activeMeds.length, lines);
    }

    if (
      q.includes('careloop') || q.includes('follow') || q.includes('qr') || q.includes('alert') || q.includes('due') ||
      q.includes('केयरलूप') || q.includes('ಕೇರ್') || q.includes('கேர்லூப்') || q.includes('కేర్')
    ) {
      if (pendingLoops.length === 0) return L.allLoopsClosed(loops.length);
      const lines = pendingLoops.map((c) => `• ${c.title} — ${c.dueDate} (${c.qrToken})`).join('\n');
      return L.loopsList(overdueLoops.length, lines);
    }

    if (
      q.includes('child') || q.includes('baby') || q.includes('vaccin') || q.includes('kid') || q.includes('allerg') ||
      q.includes('बच्च') || q.includes('बाल') || q.includes('ಮಗು') || q.includes('ಮಕ್ಕಳ') ||
      q.includes('குழந்தை') || q.includes('శిశు') || q.includes('పిల్ల')
    ) {
      if (p.gender !== 'Female') return L.childFemaleOnly(p.gender);
      if (!p.children || p.children.length === 0) return L.noChildren;
      const lines = p.children
        .map((c) => {
          const due = c.vaccinations.filter((v) => v.status === 'due');
          return `• ${c.name} (${calculateChildAgeText(c.dob)}, ${c.bloodGroup}) — ${due.length} due`;
        })
        .join('\n');
      return L.childSummary(lines);
    }

    if (
      q.includes('insur') || q.includes('claim') || q.includes('packet') || q.includes('fhir') || q.includes('policy') ||
      q.includes('बीमा') || q.includes('ವಿಮೆ') || q.includes('காப்பீடு') || q.includes('బీమా')
    ) {
      return L.insurance(p, records.filter((r) => r.status === 'verified').length, activeMeds.length);
    }

    if (
      q.includes('record') || q.includes('report') || q.includes('lab') || q.includes('history') || q.includes('doctor') ||
      q.includes('रिपोर्ट') || q.includes('ವರದಿ') || q.includes('அறிக்கை') || q.includes('రిపోర్ట్')
    ) {
      return records[0] ? L.latestReport(records.length, records[0]) : L.noReports;
    }

    return L.summary(p, activeMeds.length, records.length, pendingLoops.length);
  };

  const callGeminiOrFallback = async (userText, targetLang, history = []) => {
    const apiKey = activeGeminiKey;
    if (!apiKey) {
      return buildLocalDynamicReply(userText, targetLang);
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const contextPayload = currentUser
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
              records: currentUser.records,
              medicines: currentUser.medicines,
              careLoops: currentUser.careLoops,
              children: currentUser.gender === 'Female' ? currentUser.children : undefined,
              insuranceProvider: currentUser.insuranceProvider,
              policyNumber: currentUser.policyNumber,
              auditLog: currentUser.auditLog,
            },
          })
        : 'User is NOT logged in (public landing page). Do NOT expose any private patient records; answer general or GLOBAL HEALTH website questions only.';

      const targetLanguage = LANG_NAME[targetLang] || 'English';
      const recentTurns = history
        .slice(-6)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }],
        }));

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: `You are the GLOBAL HEALTH MediSense AI 2.0 CareLoop Assistant powered by Gemini. GLOBAL HEALTH was built for Hackkshetra 3.0 by Team Orbit 3.0 (Kishor S V, Yashas Gowda A V, Yogananda H S, and Aishwarya from Mysuru Royal Institute of Technology). Respond STRICTLY and ONLY in ${targetLanguage}. Understand and answer ANY question the user asks—whether about the GLOBAL HEALTH website, general health concepts, or their personal stored records. When answering about personal records, use ONLY the USER STORED DATA below and never invent personal facts. Never provide a medical diagnosis or prescribe drugs.\n\nUSER STORED DATA:\n${contextPayload}`,
                },
              ],
            },
            contents: [...recentTurns, { role: 'user', parts: [{ text: userText }] }],
          }),
        }
      );
      clearTimeout(timeoutId);
      if (!res.ok) return buildLocalDynamicReply(userText, targetLang);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || buildLocalDynamicReply(userText, targetLang);
    } catch {
      clearTimeout(timeoutId);
      return buildLocalDynamicReply(userText, targetLang);
    }
  };

  const processMessage = async (text) => {
    const clean = text.trim();
    if (!clean || loading) return;
    const effectiveLang = detectScriptLanguage(clean, chatLang);
    const snapshot = [...messages];
    setMessages((prev) => [...prev, { sender: 'user', text: clean }]);
    setLoading(true);
    const reply = await callGeminiOrFallback(clean, effectiveLang, snapshot);
    setMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
    setLoading(false);
    speakReply(reply, effectiveLang);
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
        // Automatically fill the chat input field with recognized voice text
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
                  {currentUser ? `${currentUser.fullName} (${currentUser.id})` : t(chatLang, 'chatPublicGuide')} • {activeGeminiKey ? 'Gemini Live' : 'Smart Local'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <button
                type="button"
                onClick={() => setShowKeyBox(!showKeyBox)}
                title="Connect Gemini API Key"
                style={{
                  background: activeGeminiKey ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.2)',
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

          {/* Optional In-UI Gemini API Key Setup */}
          {showKeyBox && (
            <div style={{ padding: '10px 12px', background: 'rgba(234,244,248,0.9)', borderBottom: '1px solid rgba(168,213,229,0.6)', display: 'flex', gap: 6, alignItems: 'center' }}>
              <input
                type="password"
                className="glass-input"
                style={{ padding: '6px 10px', fontSize: '0.76rem', minHeight: 32 }}
                placeholder="Paste Gemini API Key (AIza...)"
                value={customApiKey}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomApiKey(val);
                  try {
                    localStorage.setItem('global_health_gemini_key', val.trim());
                  } catch {
                    // ignore
                  }
                }}
              />
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '6px 10px', fontSize: '0.74rem', minHeight: 32 }}
                onClick={() => setShowKeyBox(false)}
              >
                Save
              </button>
            </div>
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
                ...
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
