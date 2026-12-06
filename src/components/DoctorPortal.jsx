import React, { useState, useEffect } from 'react';
import {
  Search,
  ShieldCheck,
  LogOut,
  Pill,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Radio,
  Server,
  Siren,
  Baby,
  Eye,
  Download,
  Sparkles,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import DocumentViewerModal, { downloadRecordDocument } from './DocumentViewerModal';
import { calculateAge, calculateChildAgeText, evaluateCareLoopStatus } from '../data/demoData';
import { LANGUAGES, t } from '../data/translations';

export default function DoctorPortal({
  lang = 'en',
  setLang,
  doctor,
  patients,
  onLogout,
  onActivePatientChange,
  onAddCareLoopToPatient,
  onResolveCareGap,
  onLogAuditAccess,
  onVerifyRecordForPatient,
  onAddClinicalNote,
  onPrescribeMedicine,
}) {
  const [lookupId, setLookupId] = useState('GH-PAT-1001');
  const [consentToken, setConsentToken] = useState('');
  const [activePatientId, setActivePatientId] = useState(null);
  const [accessMode, setAccessMode] = useState('token'); // 'token' | 'break-glass'
  const [lookupError, setLookupError] = useState('');
  const [breakGlassReason, setBreakGlassReason] = useState('');
  const [viewingRecord, setViewingRecord] = useState(null);
  const [viewingReceiptMed, setViewingReceiptMed] = useState(null);
  const [showSummary, setShowSummary] = useState(false);

  // Doctor 2-way action forms
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSummary, setNoteSummary] = useState('');
  const [rxName, setRxName] = useState('');
  const [rxDosage, setRxDosage] = useState('');
  const [rxSchedule, setRxSchedule] = useState('');
  const [rxPurpose, setRxPurpose] = useState('');

  // New Referral / CareLoop form
  const [loopTitle, setLoopTitle] = useState('');
  const [loopDue, setLoopDue] = useState('');
  const [loopDueTime, setLoopDueTime] = useState('');
  const [loopNotes, setLoopNotes] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);

  const activePatient = patients.find((p) => p.id === activePatientId) || null;

  const findPatientByIdOrAbha = (query) => {
    const q = query.trim().toLowerCase();
    return patients.find(
      (p) =>
        p.id.toLowerCase() === q ||
        (p.abhaId && p.abhaId.toLowerCase() === q)
    );
  };

  const handleLoadActiveDemo = () => {
    const demo =
      patients.find((p) => p.consentToken && (!p.tokenExpiresAt || p.tokenExpiresAt > Date.now())) ||
      patients[0];
    if (!demo) return;
    setLookupId(demo.id);
    setConsentToken(demo.consentToken || '');
    setLookupError('');
  };

  const handleLookup = (e) => {
    e.preventDefault();
    setLookupError('');
    const found = findPatientByIdOrAbha(lookupId);
    if (!found) {
      setLookupError('Patient Health ID or 14-Digit ABHA ID not found.');
      return;
    }
    if (found.consents && found.consents.doctorTokenSharing === false) {
      setLookupError('Patient has withdrawn Doctor Token Sharing consent in DPDP Privacy Center. Use Emergency Break-Glass only if medically required.');
      return;
    }
    if (!found.consentToken) {
      setLookupError('Patient has revoked their active Consent Access Token. Ask the patient to generate a new 30-Min Access Token.');
      return;
    }
    if (found.tokenExpiresAt && found.tokenExpiresAt < Date.now()) {
      setLookupError('Consent Access Token has expired. Ask the patient to generate a new 30-Min Access Token.');
      return;
    }
    if (found.consentToken.toUpperCase() !== consentToken.trim().toUpperCase()) {
      setLookupError('Invalid Consent Access Token for this Patient Health ID.');
      return;
    }
    setActivePatientId(found.id);
    onActivePatientChange?.(found.id);
    setAccessMode('token');
    onLogAuditAccess(found.id, {
      actor: `${doctor.id} (${doctor.hospitalName})`,
      scope: 'Read & Update: Full Timeline, Dosages & CareLoops',
      method: '30-Min Consent Token',
    });
  };

  const handleBreakGlass = (e) => {
    e.preventDefault();
    setLookupError('');
    const found = findPatientByIdOrAbha(lookupId);
    if (!found) {
      setLookupError('Enter a valid Patient Health ID or ABHA ID for Emergency Break-Glass.');
      return;
    }
    if (!breakGlassReason.trim()) {
      setLookupError('DPDP Sec. 7 requires documenting the medical emergency justification.');
      return;
    }
    setActivePatientId(found.id);
    onActivePatientChange?.(found.id);
    setAccessMode('break-glass');
    onLogAuditAccess(found.id, {
      actor: `${doctor.id} (${doctor.hospitalName})`,
      scope: `EMERGENCY BREAK-GLASS (DPDP Sec. 7): ${breakGlassReason.trim()}`,
      method: 'Emergency Break-Glass',
    });
    setBreakGlassReason('');
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!activePatient || !noteTitle.trim() || !noteSummary.trim()) return;
    onAddClinicalNote(
      activePatient.id,
      {
        id: `REC-${Math.floor(100 + Math.random() * 899)}`,
        date: new Date().toISOString().slice(0, 10),
        title: noteTitle.trim(),
        facility: doctor.hospitalName,
        doctor: doctor.fullName,
        category: 'Prescription',
        status: 'verified',
        summary: noteSummary.trim(),
        findings: ['Entered directly by attending clinician'],
        followUpDate: '',
        attachedFile: 'clinical_note_synced.pdf',
      },
      doctor.id
    );
    setNoteTitle('');
    setNoteSummary('');
  };

  const handlePrescribe = (e) => {
    e.preventDefault();
    if (!activePatient || !rxName.trim() || !rxDosage.trim()) return;
    onPrescribeMedicine(
      activePatient.id,
      {
        id: `MED-${Math.floor(100 + Math.random() * 899)}`,
        name: rxName.trim(),
        dosage: rxDosage.trim(),
        schedule: rxSchedule.trim() || 'Once daily',
        prescribedBy: doctor.fullName,
        startDate: new Date().toISOString().slice(0, 10),
        status: 'active',
        verificationStatus: 'verified',
        purpose: rxPurpose.trim() || 'Clinical prescription',
      },
      doctor.id
    );
    setRxName('');
    setRxDosage('');
    setRxSchedule('');
    setRxPurpose('');
  };

  const handleCreateCareLoop = (e) => {
    e.preventDefault();
    if (!activePatient || !loopTitle.trim() || !loopDue) return;
    const effectiveTime = loopDueTime && /^\d{2}:\d{2}/.test(loopDueTime) ? loopDueTime : '23:59';
    onAddCareLoopToPatient(activePatient.id, {
      id: `CL-${Math.floor(100 + Math.random() * 899)}`,
      title: loopTitle.trim(),
      orderedBy: doctor.fullName,
      facility: doctor.hospitalName,
      dueDate: loopDue,
      dueTime: effectiveTime,
      dueDatetime: `${loopDue}T${effectiveTime}:00`,
      status: 'pending',
      qrToken: `QR-GH-${Math.floor(1000 + Math.random() * 8999)}`,
      notes: loopNotes.trim() || 'Ordered via Clinical CareLoop Portal.',
    });
    setLoopTitle('');
    setLoopDue('');
    setLoopDueTime('');
    setLoopNotes('');
  };

  return (
    <div style={{ paddingBottom: 90 }}>
      {/* Top Clinical Header */}
      <header style={{ position: 'sticky', top: 14, zIndex: 40, padding: '0 14px', marginTop: 14 }}>
        <div
          className="glass-nav container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 20px',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <BrandLogo />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ textAlign: 'right' }} className="hide-mobile">
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{doctor.fullName}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                {doctor.staffRole} • {doctor.hospitalName} ({doctor.registrationId})
              </div>
            </div>
            {setLang && (
              <select
                aria-label="Language Switcher"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="glass-select"
                style={{ padding: '6px 12px', borderRadius: 9999, fontSize: '0.8rem', fontWeight: 600, width: 'auto', cursor: 'pointer' }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.native}</option>
                ))}
              </select>
            )}
            <button type="button" className="btn-danger-glass" onClick={onLogout}>
              <LogOut size={15} /> {t(lang, 'logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Patient Record Lookup Panel */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="badge badge-aqua">
                  <ShieldCheck size={13} /> {t(lang, 'feat2Title')}
                </span>
                <span className="badge badge-emerald">
                  <Server size={12} /> {t(lang, 'dataLocalized')}
                </span>
              </div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{t(lang, 'doctorPortalTitle')}</h1>
            </div>
            <button
              type="button"
              className="btn-glass"
              style={{ padding: '7px 14px', fontSize: '0.8rem' }}
              onClick={handleLoadActiveDemo}
            >
              Load Active Demo Patient &amp; Token
            </button>
          </div>

          <form onSubmit={handleLookup} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div>
              <label className="field-label">{t(lang, 'patientHealthIdLabel')}</label>
              <input
                className="glass-input"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="GH-PAT-1001 or 14-Digit ABHA ID"
                required
              />
            </div>
            <div>
              <label className="field-label">{t(lang, 'consentAccessTokenLabel')}</label>
              <input
                className="glass-input"
                value={consentToken}
                onChange={(e) => setConsentToken(e.target.value)}
                placeholder="e.g. TOK-8492"
                required
              />
            </div>
            <button type="submit" className="btn-primary">
              <Search size={16} /> {t(lang, 'unlockRecord')}
            </button>
          </form>

          {/* Logged Emergency Break-Glass (DPDP Sec. 7) */}
          <form
            onSubmit={handleBreakGlass}
            className="glass-subcard"
            style={{
              marginTop: 14,
              padding: 12,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              borderColor: 'rgba(244, 63, 94, 0.3)',
            }}
          >
            <span className="badge badge-coral">
              <Siren size={13} /> {t(lang, 'breakGlassTitle')}
            </span>
            <input
              className="glass-input"
              style={{ flex: 1, minWidth: 220, padding: '8px 12px', fontSize: '0.82rem' }}
              value={breakGlassReason}
              onChange={(e) => setBreakGlassReason(e.target.value)}
              placeholder="Document medical emergency reason (logged to Audit Log)..."
            />
            <button type="submit" className="btn-danger-glass">
              {t(lang, 'breakGlassBtn')}
            </button>
          </form>

          {lookupError && (
            <div style={{ color: '#BE123C', fontSize: '0.84rem', marginTop: 10, fontWeight: 600 }}>{lookupError}</div>
          )}
        </div>

        {activePatient && (
          <>
            {/* Patient Banner */}
            <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className={`badge ${accessMode === 'break-glass' ? 'badge-coral' : 'badge-emerald'}`}>
                    {accessMode === 'break-glass' ? 'Emergency Break-Glass Active (Logged)' : `Token Verified • ${activePatient.id}`}
                  </span>
                  <span className="badge badge-aqua">
                    ABHA: {activePatient.abhaId || 'Not linked'}
                  </span>
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{activePatient.fullName}</h2>
                <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                  {activePatient.gender} • {calculateAge(activePatient.dob)} yrs • Blood Group {activePatient.bloodGroup} • Emergency: {activePatient.emergencyContact}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="badge badge-aqua">{activePatient.records.length} Reports</span>
                <span className="badge badge-aqua">{activePatient.medicines.filter((m) => m.status === 'active').length} Active Meds</span>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                  onClick={() => setShowSummary(true)}
                >
                  <Sparkles size={15} /> Patient Health Summary
                </button>
              </div>
            </div>

            <div className="grid-2">
              {/* Active Medications & Prescribe New */}
              <div className="glass-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Pill size={18} color="#3898B3" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t(lang, 'activeMedsHeading')}</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activePatient.medicines
                    .filter((m) => m.status === 'active')
                    .map((m) => (
                      <div key={m.id} className="glass-subcard" style={{ padding: 13 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                          <strong>{m.name}</strong>
                          <span className="badge badge-aqua">{m.dosage}</span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: 4 }}>
                          {m.schedule} • {m.purpose}
                        </div>
                        {m.receiptPhotoUrl && (
                          <div style={{ marginTop: 8 }}>
                            <button
                              type="button"
                              className="btn-glass"
                              style={{ padding: '4px 10px', fontSize: '0.74rem', minHeight: 30 }}
                              onClick={() => setViewingReceiptMed(m)}
                            >
                              <Eye size={12} color="#2B829C" /> View Medical Receipt
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>

                {/* Doctor Prescribe Medication Form (Syncs Live to Patient) */}
                <form onSubmit={handlePrescribe} className="glass-subcard" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#2B829C' }}>Prescribe / Update Dosage (Syncs to Patient)</div>
                  <div className="grid-2" style={{ gap: 8 }}>
                    <input className="glass-input" placeholder="Drug Name" value={rxName} onChange={(e) => setRxName(e.target.value)} required style={{ padding: '8px 10px', fontSize: '0.82rem' }} />
                    <input className="glass-input" placeholder="Dosage (e.g. 500 mg)" value={rxDosage} onChange={(e) => setRxDosage(e.target.value)} required style={{ padding: '8px 10px', fontSize: '0.82rem' }} />
                  </div>
                  <div className="grid-2" style={{ gap: 8 }}>
                    <input className="glass-input" placeholder="Schedule" value={rxSchedule} onChange={(e) => setRxSchedule(e.target.value)} style={{ padding: '8px 10px', fontSize: '0.82rem' }} />
                    <input className="glass-input" placeholder="Purpose" value={rxPurpose} onChange={(e) => setRxPurpose(e.target.value)} style={{ padding: '8px 10px', fontSize: '0.82rem' }} />
                  </div>
                  <button type="submit" className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
                    <Plus size={14} /> Prescribe &amp; Sync
                  </button>
                </form>
              </div>

              {/* Verified History + Add Clinical Note */}
              <div className="glass-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={18} color="#3898B3" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t(lang, 'timelineTitle')}</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activePatient.records.map((r) => (
                    <div key={r.id} className="glass-subcard" style={{ padding: 13 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, fontSize: '0.78rem', color: '#64748B' }}>
                        <span>{r.date} • {r.category}</span>
                        <span className={`badge ${r.status === 'verified' ? 'badge-emerald' : 'badge-amber'}`}>
                          {r.status === 'verified' ? t(lang, 'staffVerified') : t(lang, 'pendingStaffVerification')}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: 4 }}>{r.title}</div>
                      <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: 4 }}>{r.summary}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                        <button
                          type="button"
                          className="btn-glass"
                          style={{ padding: '5px 11px', fontSize: '0.75rem', minHeight: 32 }}
                          onClick={() => setViewingRecord(r)}
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          type="button"
                          className="btn-glass"
                          style={{ padding: '5px 11px', fontSize: '0.75rem', minHeight: 32 }}
                          onClick={() => downloadRecordDocument(r, activePatient.fullName)}
                        >
                          <Download size={13} /> Download
                        </button>
                        {r.status !== 'verified' && onVerifyRecordForPatient && (
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ padding: '5px 12px', fontSize: '0.76rem', minHeight: 32 }}
                            onClick={() => onVerifyRecordForPatient(activePatient.id, r.id, doctor.id)}
                          >
                            <CheckCircle2 size={13} /> {t(lang, 'verifyAndApprove')}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Clinical Note Form (Syncs Live to Patient) */}
                <form onSubmit={handleAddNote} className="glass-subcard" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#2B829C' }}>Add Clinical Note (Syncs to Patient)</div>
                  <input className="glass-input" placeholder="Consultation / Note Title" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} required style={{ padding: '8px 10px', fontSize: '0.82rem' }} />
                  <textarea rows={2} className="glass-textarea" placeholder="Clinical assessment & instructions..." value={noteSummary} onChange={(e) => setNoteSummary(e.target.value)} required style={{ padding: '8px 10px', fontSize: '0.82rem' }} />
                  <button type="submit" className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
                    <Plus size={14} /> Save Clinical Note
                  </button>
                </form>
              </div>
            </div>

            {/* Conditional Child Health (0–5 Yrs) Readout for Female Patients */}
            {activePatient.gender === 'Female' && (
              <div className="glass-card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Baby size={18} color="#3898B3" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t(lang, 'childTabTitle')}</h3>
                </div>
                {(activePatient.children || []).length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: '#64748B' }}>No child records registered under this mother profile.</div>
                ) : (
                  <div className="grid-2">
                    {activePatient.children.map((c) => (
                      <div key={c.id} className="glass-subcard" style={{ padding: 14 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name} ({calculateChildAgeText(c.dob)} • {c.bloodGroup})</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: 3 }}>Allergies: {c.allergies} • Birth: {c.birthNotes}</div>
                        <div style={{ fontSize: '0.78rem', color: '#2B829C', marginTop: 6 }}>
                          Vaccines: {c.vaccinations.filter((v) => v.status === 'completed').length} completed, {c.vaccinations.filter((v) => v.status === 'due').length} due
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CareGap Alerts & Create Referral / CareLoop */}
            <div className="grid-2">
              <div className="glass-card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <Radio size={18} color="#3898B3" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t(lang, 'careLoopsQR')}</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activePatient.careLoops.map((c) => {
                    const ev = evaluateCareLoopStatus(c, nowMs);
                    return (
                    <div key={c.id} className="glass-subcard" style={{ padding: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.title}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                          Due: {c.dueDate}{c.dueTime ? ` ${c.dueTime}` : ''} • {ev.timeText} • {c.qrToken}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {ev.effectiveStatus === 'overdue' && (
                          <span className="badge badge-coral"><AlertTriangle size={12} /> Overdue — CareGap</span>
                        )}
                        {ev.effectiveStatus === 'pending' && <span className="badge badge-amber">Pending Follow-Up</span>}
                        {ev.effectiveStatus === 'completed' && (
                          <span className="badge badge-emerald"><CheckCircle2 size={12} /> Completed</span>
                        )}
                        {ev.effectiveStatus !== 'completed' && (
                          <button
                            type="button"
                            className="btn-glass"
                            style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                            onClick={() => onResolveCareGap(activePatient.id, c.id)}
                          >
                            Close
                          </button>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleCreateCareLoop} className="glass-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t(lang, 'createCareLoopTitle')}</h3>
                <input
                  className="glass-input"
                  placeholder="Follow-up or Lab Order Title (e.g. Lipid Panel)"
                  value={loopTitle}
                  onChange={(e) => setLoopTitle(e.target.value)}
                  required
                />
                <div className="grid-2" style={{ gap: 8 }}>
                  <div>
                    <label className="field-label">Due Date *</label>
                    <input
                      type="date"
                      className="glass-input"
                      value={loopDue}
                      onChange={(e) => setLoopDue(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="field-label">Due Time (Optional)</label>
                    <input
                      type="time"
                      className="glass-input"
                      value={loopDueTime}
                      onChange={(e) => setLoopDueTime(e.target.value)}
                    />
                  </div>
                </div>
                <input
                  className="glass-input"
                  placeholder="Clinical instructions"
                  value={loopNotes}
                  onChange={(e) => setLoopNotes(e.target.value)}
                />
                <button type="submit" className="btn-primary" style={{ marginTop: 4 }}>
                  <Plus size={16} /> {t(lang, 'orderCareLoopBtn')}
                </button>
              </form>
            </div>
          </>
        )}
      </main>

      <DocumentViewerModal
        record={viewingRecord}
        patientName={activePatient?.fullName}
        onClose={() => setViewingRecord(null)}
      />

      {/* Conditional Medical Receipt Photo Modal (Only when photo uploaded) */}
      {viewingReceiptMed && viewingReceiptMed.receiptPhotoUrl && activePatient && (
        <div className="modal-backdrop" onClick={() => setViewingReceiptMed(null)}>
          <div
            className="glass-panel-solid modal-content"
            style={{ maxWidth: 560, padding: 26, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewingReceiptMed(null)}
              aria-label="Close receipt"
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: '1px solid rgba(168,213,229,0.6)',
                background: 'rgba(255,255,255,0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748B',
              }}
            >
              <X size={18} />
            </button>
            <span className="badge badge-aqua" style={{ marginBottom: 8 }}>Medical Receipt Photo</span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 10 }}>
              {viewingReceiptMed.name} ({viewingReceiptMed.dosage})
            </h3>
            <div className="glass-subcard" style={{ padding: 12, marginBottom: 12, fontSize: '0.82rem' }}>
              <div><strong>Patient:</strong> {activePatient.fullName} ({activePatient.id})</div>
              <div><strong>Schedule:</strong> {viewingReceiptMed.schedule} • <strong>Purpose:</strong> {viewingReceiptMed.purpose}</div>
            </div>
            <div className="glass-subcard" style={{ padding: 10, textAlign: 'center' }}>
              <img
                src={viewingReceiptMed.receiptPhotoUrl}
                alt={`Receipt for ${viewingReceiptMed.name}`}
                style={{ maxWidth: '100%', maxHeight: 360, borderRadius: 12, objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Structured Quick Patient Health History Summary Modal */}
      {showSummary && activePatient && (
        <div className="modal-backdrop" onClick={() => setShowSummary(false)}>
          <div
            className="glass-panel-solid modal-content"
            style={{ maxWidth: 740, padding: 28, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowSummary(false)}
              aria-label="Close summary"
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: '1px solid rgba(168,213,229,0.6)',
                background: 'rgba(255,255,255,0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748B',
              }}
            >
              <X size={18} />
            </button>

            <span className="badge badge-aqua" style={{ marginBottom: 8 }}>
              <Sparkles size={13} /> Quick Clinical Snapshot • {activePatient.id}
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 12 }}>
              {activePatient.fullName} — Structured Health Summary
            </h2>

            {/* Few-Sentence Concise Overview */}
            <div className="glass-subcard" style={{ padding: 16, marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#2B829C', marginBottom: 6 }}>
                Updated Health History Overview
              </div>
              <p style={{ fontSize: '0.88rem', color: '#1E293B', lineHeight: 1.6 }}>
                {activePatient.fullName} is a {calculateAge(activePatient.dob)}-year-old {activePatient.gender.toLowerCase()} patient (Blood Group {activePatient.bloodGroup}) with {activePatient.records.length} documented clinical record(s) and {activePatient.medicines.filter((m) => m.status === 'active').length} active medication(s).{' '}
                {activePatient.records[0]
                  ? `Most recent record is "${activePatient.records[0].title}" (${activePatient.records[0].date}): ${activePatient.records[0].summary} `
                  : ''}
                {activePatient.careLoops.filter((c) => c.status !== 'completed').length > 0
                  ? `There are ${activePatient.careLoops.filter((c) => c.status !== 'completed').length} open CareLoop follow-up(s) (next due: ${activePatient.careLoops.find((c) => c.status !== 'completed')?.dueDate}).`
                  : 'All ordered CareLoops are currently closed.'}
              </p>
            </div>

            {/* Structured Medicine Details & Medication Instructions */}
            <div className="glass-subcard" style={{ padding: 16, marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Pill size={16} color="#3898B3" /> Structured Medicine Details &amp; Medication Instructions
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activePatient.medicines.filter((m) => m.status === 'active').map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: 8,
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.75)',
                      border: '1px solid rgba(168,213,229,0.45)',
                      fontSize: '0.82rem',
                    }}
                  >
                    <div><strong>Medication:</strong> {m.name}</div>
                    <div><strong>Dosage:</strong> {m.dosage}</div>
                    <div><strong>Instructions:</strong> {m.schedule}</div>
                    <div><strong>Purpose:</strong> {m.purpose}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Structured Documentation */}
            <div className="glass-subcard" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FileText size={16} color="#3898B3" /> Structured Documentation ({activePatient.records.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activePatient.records.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.75)',
                      border: '1px solid rgba(168,213,229,0.45)',
                      fontSize: '0.82rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{r.date} — {r.title}</div>
                      <div style={{ color: '#64748B' }}>{r.category} • {r.facility} • {r.status === 'verified' ? 'Staff Verified' : 'Pending Verification'}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ padding: '5px 10px', fontSize: '0.75rem', minHeight: 30 }}
                        onClick={() => setViewingRecord(r)}
                      >
                        <Eye size={12} /> View
                      </button>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ padding: '5px 10px', fontSize: '0.75rem', minHeight: 30 }}
                        onClick={() => downloadRecordDocument(r, activePatient.fullName)}
                      >
                        <Download size={12} /> Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
