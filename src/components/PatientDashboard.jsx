import React, { useState, useEffect } from 'react';
import {
  Globe,
  FileText,
  Pill,
  Radio,
  ShieldCheck,
  AlertTriangle,
  QrCode,
  FileCheck2,
  Baby,
  Upload,
  CheckCircle2,
  Clock,
  Menu,
  X,
  Copy,
  Ban,
  Home,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import ProfileModal from './ProfileModal';
import { MEDICAL_PHOTOS } from './MedicalPhotos';
import MedicalRecordTab from './MedicalRecordTab';
import MedicineRecordTab from './MedicineRecordTab';
import CareLoopQRTab from './CareLoopQRTab';
import InsuranceTab from './InsuranceTab';
import ChildHealthTab from './ChildHealthTab';
import { LANGUAGES, t } from '../data/translations';
import { calculateAge, evaluateCareLoopStatus } from '../data/demoData';

export default function PatientDashboard({
  lang,
  setLang,
  patient,
  onUpdatePatient,
  onLogout,
  onAddRecord,
  onAddMedicine,
  onToggleMedicineStatus,
  onCompleteCareLoopViaQR,
  onUpdateChildren,
  onGenerate30MinToken,
  onRevokeToken,
  onVerifyRecord,
  onVerifyMedicine,
}) {
  const [activeTab, setActiveTab] = useState('home');
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedField, setCopiedField] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingMs =
    patient.consentToken && patient.tokenExpiresAt
      ? Math.max(0, patient.tokenExpiresAt - nowMs)
      : 0;
  const tokenActive = Boolean(patient.consentToken && remainingMs > 0);
  const minsLeft = Math.floor(remainingMs / 60000);
  const secsLeft = Math.floor((remainingMs % 60000) / 1000);
  const countdownText = `${String(minsLeft).padStart(2, '0')}:${String(secsLeft).padStart(2, '0')}`;

  const copyValue = (key, val) => {
    navigator.clipboard?.writeText(val);
    setCopiedField(key);
    setTimeout(() => setCopiedField(''), 1600);
  };

  const isFemale = patient.gender === 'Female';
  const activeMeds = (patient.medicines || []).filter((m) => m.status === 'active');
  const evaluatedCareLoops = (patient.careLoops || []).map((c) => ({
    ...c,
    ...evaluateCareLoopStatus(c, nowMs),
  }));
  const overdueLoops = evaluatedCareLoops.filter((c) => c.effectiveStatus === 'overdue');
  const openLoops = evaluatedCareLoops.filter((c) => c.effectiveStatus !== 'completed');

  const navItems = [
    { id: 'home', label: t(lang, 'navHome') },
    { id: 'medical', label: t(lang, 'navMedicalRecord') },
    { id: 'medicine', label: t(lang, 'navMedicineRecord') },
    { id: 'careloop', label: t(lang, 'careLoopsQR') },
    { id: 'insurance', label: t(lang, 'navInsurance') },
    ...(isFemale ? [{ id: 'child', label: t(lang, 'navChildHealth') }] : []),
    { id: 'about', label: t(lang, 'navAboutUs') },
  ];

  // If user edits gender away from Female while on child tab, return to home
  if (!isFemale && activeTab === 'child') {
    setActiveTab('home');
  }

  const initials = (patient.fullName || 'GH')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{ paddingBottom: 90 }}>
      {/* Top Navigation Bar */}
      <header style={{ position: 'sticky', top: 16, zIndex: 40, padding: '0 22px', marginTop: 16 }}>
        <div
          className="glass-nav container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <BrandLogo compact onClick={() => setActiveTab('home')} />

          <nav className="hide-mobile-tablet" style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    border: 'none',
                    borderRadius: 9999,
                    padding: '8px 13px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: active
                      ? 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)'
                      : 'transparent',
                    color: active ? '#FFFFFF' : '#1E293B',
                    boxShadow: active ? '0 4px 12px rgba(43,130,156,0.3)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="hide-mobile" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Globe
                size={14}
                color="#3898B3"
                style={{ position: 'absolute', left: 10, pointerEvents: 'none' }}
              />
              <select
                aria-label="Language Switcher"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="glass-select"
                style={{
                  padding: '7px 12px 7px 29px',
                  borderRadius: 9999,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  width: 'auto',
                  cursor: 'pointer',
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="btn-glass"
              style={{ padding: '5px 12px 5px 6px', gap: 8 }}
            >
              {patient.photoUrl ? (
                <img
                  src={patient.photoUrl}
                  alt={patient.fullName}
                  style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)',
                    color: '#FFFFFF',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {initials}
                </div>
              )}
              <span className="hide-mobile" style={{ fontSize: '0.83rem' }}>{t(lang, 'profile')}</span>
            </button>

            <button
              type="button"
              aria-label="Open patient navigation drawer"
              className="btn-glass show-mobile-tablet"
              onClick={() => setDrawerOpen(true)}
              style={{ padding: '8px 10px', minHeight: 44 }}
            >
              <Menu size={20} color="#2B829C" />
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible Mobile / Tablet Navigation Drawer */}
      {drawerOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <BrandLogo compact />
              <button
                type="button"
                aria-label="Close drawer"
                className="btn-glass"
                style={{ padding: 8, minHeight: 40 }}
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={active ? 'btn-primary' : 'btn-glass'}
                    style={{ justifyContent: 'flex-start', width: '100%' }}
                    onClick={() => {
                      setActiveTab(item.id);
                      setDrawerOpen(false);
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="field-label">Language</label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="glass-select"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.native})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container" style={{ marginTop: 26 }}>
        {activeTab === 'home' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Welcome Banner */}
            <div
              className="glass-panel-solid"
              style={{
                padding: '28px 30px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 18,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className="badge badge-aqua">{t(lang, 'healthId')}: {patient.id}</span>
                  <span className="badge badge-emerald">
                    <ShieldCheck size={13} /> Consent Token: {patient.consentToken}
                  </span>
                </div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
                  {t(lang, 'welcomeBack')}, {patient.fullName}
                </h1>
                <p style={{ fontSize: '0.9rem', color: '#64748B', marginTop: 4 }}>
                  {patient.gender} • {calculateAge(patient.dob)} yrs • Blood Group {patient.bloodGroup} • {patient.insuranceProvider}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn-primary" onClick={() => setActiveTab('medical')}>
                  <Upload size={15} /> {t(lang, 'uploadReport')}
                </button>
                <button type="button" className="btn-glass" onClick={onGenerate30MinToken}>
                  <ShieldCheck size={15} color="#3898B3" /> {t(lang, 'generate30MinToken')}
                </button>
                <button type="button" className="btn-glass" onClick={() => setActiveTab('careloop')}>
                  <QrCode size={15} color="#3898B3" /> {t(lang, 'careLoopsQR')}
                </button>
              </div>
            </div>

            {/* Front-and-Center Share with Doctor Card */}
            <div
              className="glass-card"
              style={{
                padding: '22px 24px',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(226,244,250,0.85) 100%)',
                border: '1px solid rgba(56, 152, 179, 0.35)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={22} color="#2B829C" />
                  <div>
                    <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>{t(lang, 'shareWithDoctorTitle')}</h2>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      {t(lang, 'feat2Title')}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn-primary" onClick={onGenerate30MinToken}>
                    <Clock size={15} /> {t(lang, 'generate30MinToken')}
                  </button>
                  {tokenActive && (
                    <button type="button" className="btn-danger-glass" onClick={onRevokeToken}>
                      <Ban size={14} /> {t(lang, 'revokeToken')}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="glass-subcard" style={{ padding: '13px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>{t(lang, 'patientHealthIdLabel')}</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1E293B', letterSpacing: '0.03em' }}>{patient.id}</div>
                  </div>
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => copyValue('id', patient.id)}
                  >
                    <Copy size={13} /> {copiedField === 'id' ? t(lang, 'copied') : t(lang, 'copyId')}
                  </button>
                </div>

                <div className="glass-subcard" style={{ padding: '13px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B' }}>{t(lang, 'consentAccessTokenLabel')}</div>
                    {tokenActive ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#2B829C', letterSpacing: '0.04em' }}>
                          {patient.consentToken}
                        </span>
                        <span className="badge badge-emerald">
                          <Clock size={11} /> {countdownText}
                        </span>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#BE123C' }}>
                        {t(lang, 'noActiveToken')}
                      </div>
                    )}
                  </div>
                  {tokenActive && (
                    <button
                      type="button"
                      className="btn-glass"
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      onClick={() => copyValue('token', patient.consentToken)}
                    >
                      <Copy size={13} /> {copiedField === 'token' ? t(lang, 'copied') : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* CareGap Alert Banner if overdue */}
            {overdueLoops.length > 0 && (
              <div
                className="glass-card"
                style={{
                  padding: '16px 22px',
                  background: 'rgba(244, 63, 94, 0.08)',
                  borderColor: 'rgba(244, 63, 94, 0.35)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#BE123C' }}>
                  <AlertTriangle size={20} />
                  <div>
                    <strong>CareGap Radar Alert:</strong> {overdueLoops.length} follow-up(s) missed due date ({overdueLoops[0].title}).
                  </div>
                </div>
                <button type="button" className="btn-danger-glass" onClick={() => setActiveTab('careloop')}>
                  Resolve via Lab QR
                </button>
              </div>
            )}

            {/* 4 Metric Cards */}
            <div className="grid-4">
              <div className="glass-card glass-card-hover" style={{ padding: 20, cursor: 'pointer' }} onClick={() => setActiveTab('medicine')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'activeMeds')}</span>
                  <Pill size={18} color="#3898B3" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 8, color: '#1E293B' }}>{activeMeds.length}</div>
                <div style={{ fontSize: '0.77rem', color: '#2B829C', marginTop: 4 }}>Exact dosages & conflict check →</div>
              </div>

              <div className="glass-card glass-card-hover" style={{ padding: 20, cursor: 'pointer' }} onClick={() => setActiveTab('medical')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'verifiedReports')}</span>
                  <FileText size={18} color="#3898B3" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 8, color: '#1E293B' }}>{patient.records.length}</div>
                <div style={{ fontSize: '0.77rem', color: '#047857', marginTop: 4 }}>HealthMemory Timeline →</div>
              </div>

              <div className="glass-card glass-card-hover" style={{ padding: 20, cursor: 'pointer' }} onClick={() => setActiveTab('careloop')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'openCareLoops')}</span>
                  <Radio size={18} color="#3898B3" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 8, color: '#1E293B' }}>{openLoops.length}</div>
                <div style={{ fontSize: '0.77rem', color: '#B45309', marginTop: 4 }}>
                  {overdueLoops.length} overdue alert(s) →
                </div>
              </div>

              <div className="glass-card glass-card-hover" style={{ padding: 20, cursor: 'pointer' }} onClick={() => setActiveTab('insurance')}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'navInsurance')}</span>
                  <FileCheck2 size={18} color="#3898B3" />
                </div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 10, color: '#047857' }}>Ready</div>
                <div style={{ fontSize: '0.77rem', color: '#2B829C', marginTop: 6 }}>1-Click Claim Packet →</div>
              </div>
            </div>

            {/* Conditional Female Mother Child Health Quick Card */}
            {isFemale && (
              <div
                className="glass-card"
                style={{
                  padding: 22,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 14,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(224,244,250,0.82) 100%)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <img
                    src={MEDICAL_PHOTOS.motherChild}
                    alt="Mother and child pediatric care"
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 16,
                      objectFit: 'cover',
                      border: '2px solid #FFFFFF',
                      boxShadow: '0 4px 12px rgba(43,130,156,0.18)',
                    }}
                  />
                  <div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                      {t(lang, 'childModuleTitle')}
                    </h3>
                    <p style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      {(patient.children || []).length} registered child(ren). {t(lang, 'zeroTrackingBadge')}.
                    </p>
                  </div>
                </div>
                <button type="button" className="btn-primary" onClick={() => setActiveTab('child')}>
                  {t(lang, 'openChildHealth')}
                </button>
              </div>
            )}

            {/* Recent Timeline & Active Meds Preview */}
            <div className="grid-2">
              <div className="glass-card" style={{ padding: 22 }}>
                <h3 style={{ fontSize: '1.06rem', fontWeight: 700, marginBottom: 12 }}>{t(lang, 'recentCareLoops')}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {evaluatedCareLoops.slice(0, 3).map((c) => (
                    <div key={c.id} className="glass-subcard" style={{ padding: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.title}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>Due: {c.dueDate}{c.dueTime ? ` ${c.dueTime}` : ''} • {c.timeText}</div>
                      </div>
                      <span className={`badge ${c.effectiveStatus === 'completed' ? 'badge-emerald' : c.effectiveStatus === 'overdue' ? 'badge-coral' : 'badge-amber'}`}>
                        {c.effectiveStatus === 'completed' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {c.effectiveStatus === 'completed' ? 'Completed' : c.effectiveStatus === 'overdue' ? 'Overdue' : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card" style={{ padding: 22 }}>
                <h3 style={{ fontSize: '1.06rem', fontWeight: 700, marginBottom: 12 }}>{t(lang, 'activePrescriptions')}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activeMeds.slice(0, 3).map((m) => (
                    <div key={m.id} className="glass-subcard" style={{ padding: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{m.name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>{m.schedule}</div>
                      </div>
                      <span className="badge badge-aqua">{m.dosage}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'medical' && (
          <MedicalRecordTab lang={lang} patient={patient} onAddRecord={onAddRecord} onVerifyRecord={onVerifyRecord} />
        )}

        {activeTab === 'medicine' && (
          <MedicineRecordTab
            lang={lang}
            patient={patient}
            onAddMedicine={onAddMedicine}
            onToggleMedicineStatus={onToggleMedicineStatus}
            onVerifyMedicine={onVerifyMedicine}
          />
        )}

        {activeTab === 'careloop' && (
          <CareLoopQRTab
            lang={lang}
            patient={patient}
            onCompleteCareLoopViaQR={onCompleteCareLoopViaQR}
          />
        )}

        {activeTab === 'insurance' && <InsuranceTab lang={lang} patient={patient} />}

        {activeTab === 'child' && isFemale && (
          <ChildHealthTab lang={lang} patient={patient} onUpdateChildren={onUpdateChildren} />
        )}

        {activeTab === 'about' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="glass-panel-solid" style={{ padding: 28 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="badge badge-aqua">About GLOBAL HEALTH</span>
                <span className="badge badge-emerald">Hackkshetra 3.0 • Team Orbit 3.0</span>
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 10 }}>
                MediSense AI 2.0 / CareLoop Architecture
              </h2>
              <p style={{ fontSize: '0.94rem', color: '#475569', lineHeight: 1.65, maxWidth: 860, marginBottom: 14 }}>
                GLOBAL HEALTH is a patient-centric digital health documentation, care-continuity, and insurance-readiness platform built for <strong>Hackkshetra 3.0</strong> by <strong>Team Orbit 3.0</strong> (<strong>Kishor S V</strong>, <strong>Yashas Gowda A V</strong>, <strong>Yogananda H S</strong>, and <strong>Aishwarya</strong> from <strong>Mysuru Royal Institute of Technology</strong>).
              </p>
              <div className="grid-3">
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 4 }}>Public Entry &amp; Dual Portals</div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    Light sky-blue liquid-glass home page leading into separate Patient and Hospital / Doctor login or registration flows (credentials &amp; Google sign-in).
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 4 }}>Patient Workspace</div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    Multi-language switching, editable profile &amp; photo, and a conditional Child Health Vault (Ages 0–5) exclusively for female patient accounts.
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 4 }}>Always-On Context Assistant</div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    Floating assistant grounded in the active user’s profile, records, medications, CareLoops, and insurance items with DPDP &amp; ABDM safeguards.
                  </p>
                </div>
              </div>
            </div>

            {/* Core Problems */}
            <div className="glass-card" style={{ padding: 26 }}>
              <span className="badge badge-coral" style={{ marginBottom: 8 }}>Core Problems Addressed</span>
              <h3 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: 14 }}>Why Healthcare Continuity Breaks Today</h3>
              <div className="grid-2">
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>1. Fragmented Hard Copies &amp; Siloed Records</h4>
                  <p style={{ fontSize: '0.83rem', color: '#64748B', lineHeight: 1.55 }}>
                    Patients leave appointments with scattered paper prescriptions, lab slips, and discharge notes rather than one organized soft-copy record tied to a single ID, leading to misplaced documents and repeat tests.
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>2. Incomplete Visibility (&ldquo;Blind Treatment&rdquo;)</h4>
                  <p style={{ fontSize: '0.83rem', color: '#64748B', lineHeight: 1.55 }}>
                    Unsafe care affects ~1 in 10 patients globally, causing 3M+ deaths/year and &gt;50% preventable harm (half linked to medications; 5–20% of encounters involving diagnostic errors).
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>3. Unmonitored Follow-Ups &amp; Disconnected Labs</h4>
                  <p style={{ fontSize: '0.83rem', color: '#64748B', lineHeight: 1.55 }}>
                    Existing portals store files passively without alerting teams when follow-ups are missed, while neighborhood clinics and labs lack expensive hospital EHR integrations.
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>4. Insurance Claim Friction &amp; Deductions</h4>
                  <p style={{ fontSize: '0.83rem', color: '#64748B', lineHeight: 1.55 }}>
                    Missing clinical history and unorganized bills drive disputes—reflected in IRDAI&rsquo;s Bima Bharosa health insurance complaints reaching 64,365 (FY 2024–25) and 73,729 (FY 2025–26 up to Feb 2026).
                  </p>
                </div>
              </div>
            </div>

            {/* Proposed Solutions */}
            <div className="glass-card" style={{ padding: 26 }}>
              <span className="badge badge-emerald" style={{ marginBottom: 8 }}>Proposed Solutions in GLOBAL HEALTH</span>
              <h3 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: 14 }}>Closed-Loop Architecture</h3>
              <div className="grid-3">
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 5 }}>ID-Linked Digital Vault</h4>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    HealthMemory Timeline organizes prescriptions, scans, and lab soft copies chronologically under a unique Health ID (and optional ABHA ID).
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 5 }}>ReportSense AI + Human Verification</h4>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    Extracts clinical fields, dosages, and follow-up dates while keeping items marked for human verification before clinical reliance.
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 5 }}>Consent Tokens &amp; Audit Trails</h4>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    Time-limited 30-min doctor access tokens and DPDP Sec. 7 break-glass logging recorded in a security audit trail.
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 5 }}>CareLoop &amp; Lab QR Handshake</h4>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    CareGap Radar alerts on missed deadlines and a single-use QR upload flow lets external labs submit results with zero EHR integration.
                  </p>
                </div>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 5 }}>1-Click Insurance &amp; Child Vault</h4>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.5 }}>
                    Compiles verified history into NHCX/FHIR-ready claim packets, plus an optional DPDP Sec. 9 Child Health (Ages 0–5) tracker for mothers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <ProfileModal
        lang={lang}
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        patient={patient}
        onUpdatePatient={onUpdatePatient}
        onLogout={() => {
          setProfileOpen(false);
          onLogout();
        }}
      />

      {/* Mobile Phone Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Bottom Navigation">
        {[
          { id: 'home', icon: Home, label: t(lang, 'navHome') },
          { id: 'medical', icon: FileText, label: t(lang, 'navMedicalRecord') },
          { id: 'medicine', icon: Pill, label: t(lang, 'navMedicineRecord') },
          { id: 'careloop', icon: QrCode, label: 'QR' },
          ...(isFemale
            ? [{ id: 'child', icon: Baby, label: '0–5' }]
            : [{ id: 'insurance', icon: FileCheck2, label: t(lang, 'navInsurance') }]),
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              style={{
                border: 'none',
                background: active ? 'rgba(56, 152, 179, 0.14)' : 'transparent',
                color: active ? '#2B829C' : '#64748B',
                borderRadius: 16,
                padding: '6px 10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                fontSize: '0.66rem',
                fontWeight: active ? 700 : 600,
                cursor: 'pointer',
                minWidth: 52,
              }}
            >
              <Icon size={18} />
              <span style={{ maxWidth: 64, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
