import React, { useState } from 'react';
import {
  X,
  Camera,
  LogOut,
  Edit3,
  Check,
  Shield,
  Phone,
  MapPin,
  Droplets,
  Calendar,
  Lock,
  Server,
  FileWarning,
  Copy,
  QrCode,
} from 'lucide-react';
import { calculateAge } from '../data/demoData';
import { t } from '../data/translations';

export default function ProfileModal({ lang = 'en', isOpen, onClose, patient, onUpdatePatient, onLogout }) {
  const [section, setSection] = useState('profile'); // 'profile' | 'privacy'
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...patient });
  const [erasureRequested, setErasureRequested] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [showIdQr, setShowIdQr] = useState(false);

  if (!isOpen || !patient) return null;

  const handleCopyId = () => {
    navigator.clipboard?.writeText(patient.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const consents = patient.consents || {
    storeRecords: true,
    doctorTokenSharing: true,
    insurancePacket: true,
  };

  const startEdit = () => {
    setForm({ ...patient });
    setEditing(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photoUrl: reader.result }));
      if (!editing) {
        onUpdatePatient({ ...patient, photoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onUpdatePatient(form);
    setEditing(false);
  };

  const toggleConsent = (key) => {
    const updatedConsents = { ...consents, [key]: !consents[key] };
    const newAudit = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
      actor: `${patient.id} (Patient Self)`,
      scope: `Consent "${key}" set to ${updatedConsents[key] ? 'GRANTED' : 'WITHDRAWN'}`,
      method: 'DPDP Consent Manager',
    };
    onUpdatePatient({
      ...patient,
      consents: updatedConsents,
      auditLog: [newAudit, ...(patient.auditLog || [])],
    });
  };

  const handleRequestErasure = () => {
    setErasureRequested(true);
    const newAudit = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
      actor: `${patient.id} (Patient Self)`,
      scope: 'Submitted DPDP Correction / Erasure Request (Clinical retention rules apply)',
      method: 'Privacy & Consent Center',
    };
    onUpdatePatient({
      ...patient,
      auditLog: [newAudit, ...(patient.auditLog || [])],
    });
  };

  const initials = (patient.fullName || 'GH')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="glass-panel-solid modal-content"
        style={{ maxWidth: 600, padding: 26, position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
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

        {/* Header Avatar + ID + Residency Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            {(editing ? form.photoUrl : patient.photoUrl) ? (
              <img
                src={editing ? form.photoUrl : patient.photoUrl}
                alt={patient.fullName}
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  objectFit: 'cover',
                  border: '2px solid #FFFFFF',
                  boxShadow: '0 8px 20px rgba(43,130,156,0.2)',
                }}
              />
            ) : (
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.3rem',
                  fontWeight: 800,
                }}
              >
                {initials}
              </div>
            )}
            <label
              title="Upload Profile Photo"
              style={{
                position: 'absolute',
                bottom: -4,
                right: -4,
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: '#FFFFFF',
                border: '1px solid #A8D5E5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Camera size={13} color="#2B829C" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </label>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 4 }}>
              <span className="badge badge-aqua">{patient.id}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="btn-glass"
                style={{ padding: '3px 9px', fontSize: '0.72rem', minHeight: 26 }}
                title="Copy Unique Health ID"
              >
                <Copy size={11} /> {copiedId ? t(lang, 'copied') : t(lang, 'copyId')}
              </button>
              <button
                type="button"
                onClick={() => setShowIdQr(!showIdQr)}
                className="btn-glass"
                style={{ padding: '3px 9px', fontSize: '0.72rem', minHeight: 26 }}
                title="Show Health ID QR"
              >
                <QrCode size={11} /> {t(lang, 'idQr')}
              </button>
              <span className="badge badge-emerald">
                <Server size={11} /> {t(lang, 'dataLocalized')}
              </span>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{patient.fullName}</h2>
            <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
              ABHA ID: {patient.abhaId || 'Not linked'} • {patient.gender} • {calculateAge(patient.dob)} yrs • {patient.bloodGroup}
            </div>
          </div>
        </div>

        {showIdQr && (
          <div className="glass-subcard" style={{ padding: 14, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 14 }}>
            <svg viewBox="0 0 64 64" width="58" height="58" style={{ background: '#FFFFFF', padding: 4, borderRadius: 10, flexShrink: 0 }}>
              <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="#1E293B" strokeWidth="3.5" />
              <rect x="9" y="9" width="8" height="8" fill="#3898B3" />
              <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="#1E293B" strokeWidth="3.5" />
              <rect x="47" y="9" width="8" height="8" fill="#3898B3" />
              <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="#1E293B" strokeWidth="3.5" />
              <rect x="9" y="47" width="8" height="8" fill="#3898B3" />
              <rect x="28" y="28" width="10" height="10" rx="2" fill="#2B829C" />
              <rect x="44" y="44" width="14" height="14" fill="#1E293B" />
            </svg>
            <div style={{ fontSize: '0.8rem' }}>
              <div style={{ fontWeight: 700, color: '#1E293B' }}>Health ID QR: {patient.id}</div>
              <div style={{ color: '#64748B' }}>Scan at partner clinics to verify identity &amp; link CareLoops.</div>
            </div>
          </div>
        )}

        {/* Section Switcher: Profile Details vs Privacy & Consent Center */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            className={section === 'profile' ? 'btn-primary' : 'btn-glass'}
            style={{ flex: 1, padding: '8px 12px', fontSize: '0.84rem' }}
            onClick={() => setSection('profile')}
          >
            {t(lang, 'profileDetailsTab')}
          </button>
          <button
            type="button"
            className={section === 'privacy' ? 'btn-primary' : 'btn-glass'}
            style={{ flex: 1, padding: '8px 12px', fontSize: '0.84rem' }}
            onClick={() => { setEditing(false); setSection('privacy'); }}
          >
            <Lock size={14} /> {t(lang, 'privacyCenterTab')}
          </button>
        </div>

        {section === 'profile' ? (
          editing ? (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <div className="grid-2" style={{ gap: 10 }}>
                <div>
                  <label className="field-label">Full Name</label>
                  <input className="glass-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                </div>
                <div>
                  <label className="field-label">Phone</label>
                  <input className="glass-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>

              <div className="grid-3" style={{ gap: 10 }}>
                <div>
                  <label className="field-label">Date of Birth</label>
                  <input type="date" className="glass-input" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
                </div>
                <div>
                  <label className="field-label">Gender</label>
                  <select className="glass-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Blood Group</label>
                  <select className="glass-select" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label">14-Digit ABHA ID (Optional)</label>
                <input className="glass-input" value={form.abhaId || ''} onChange={(e) => setForm({ ...form, abhaId: e.target.value })} placeholder="91-XXXX-XXXX-XXXX" />
              </div>

              <div>
                <label className="field-label">Address</label>
                <input className="glass-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>

              <div>
                <label className="field-label">Emergency Contact</label>
                <input className="glass-input" value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  <Check size={16} /> Save Changes
                </button>
                <button type="button" className="btn-glass" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="glass-subcard" style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16 }}>
                <div style={infoRowStyle}>
                  <Calendar size={15} color="#3898B3" />
                  <span><strong>DOB:</strong> {patient.dob} ({calculateAge(patient.dob)} years)</span>
                </div>
                <div style={infoRowStyle}>
                  <Droplets size={15} color="#3898B3" />
                  <span><strong>Blood Group:</strong> {patient.bloodGroup} • <strong>ABHA ID:</strong> {patient.abhaId || 'Not linked'}</span>
                </div>
                <div style={infoRowStyle}>
                  <Phone size={15} color="#3898B3" />
                  <span><strong>Phone:</strong> {patient.phone} • <strong>Email:</strong> {patient.email}</span>
                </div>
                <div style={infoRowStyle}>
                  <MapPin size={15} color="#3898B3" />
                  <span><strong>Address:</strong> {patient.address}</span>
                </div>
                <div style={infoRowStyle}>
                  <Shield size={15} color="#3898B3" />
                  <span><strong>Emergency:</strong> {patient.emergencyContact}</span>
                </div>
                <div style={infoRowStyle}>
                  <Shield size={15} color="#047857" />
                  <span><strong>Doctor Access Token:</strong> <code>{patient.consentToken}</code> ({patient.consentTokenExpiresAt || '30 mins'})</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <button type="button" className="btn-glass" onClick={startEdit} style={{ flex: 1 }}>
                  <Edit3 size={15} /> {t(lang, 'editProfile')}
                </button>
                <button type="button" className="btn-danger-glass" onClick={onLogout}>
                  <LogOut size={15} /> {t(lang, 'logout')}
                </button>
              </div>
            </>
          )
        ) : (
          /* Privacy & Consent Center */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="glass-subcard" style={{ padding: 14, fontSize: '0.8rem', lineHeight: 1.48 }}>
              <strong>DPDP Rule 3 Privacy Notice:</strong> Your identity, clinical reports, and medication history are stored in India (Mumbai Region) exclusively for health record coordination. You can withdraw optional consents in 1 click below.
            </div>

            {/* 1-Click Consent Withdrawal Toggles */}
            <div className="glass-subcard" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t(lang, 'consentManagerTitle')}</div>
              {[
                { key: 'storeRecords', label: t(lang, 'consentRequired') },
                { key: 'doctorTokenSharing', label: t(lang, 'consentDoctor') },
                { key: 'insurancePacket', label: t(lang, 'consentInsurance') },
              ].map((c) => (
                <div key={c.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: '0.8rem' }}>
                  <span>{c.label}</span>
                  <button
                    type="button"
                    onClick={() => toggleConsent(c.key)}
                    className={`badge ${consents[c.key] ? 'badge-emerald' : 'badge-coral'}`}
                    style={{ cursor: 'pointer', padding: '5px 10px' }}
                  >
                    {consents[c.key] ? 'Granted (Withdraw)' : 'Withdrawn (Grant)'}
                  </button>
                </div>
              ))}
            </div>

            {/* Correction / Erasure & Grievance Officer */}
            <div className="glass-subcard" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: '0.8rem' }}>
                  <strong>{t(lang, 'grievanceOfficer')}</strong> Priya Menon • <code>grievance@globalhealth.demo</code>
                </div>
                <button
                  type="button"
                  className="btn-glass"
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  onClick={handleRequestErasure}
                >
                  <FileWarning size={14} /> {t(lang, 'requestErasure')}
                </button>
              </div>
              {erasureRequested && (
                <div style={{ fontSize: '0.77rem', color: '#047857' }}>
                  Request logged. Non-clinical profile data can be erased; clinical records follow mandatory statutory retention rules.
                </div>
              )}
            </div>

            {/* Security & Access Audit Log */}
            <div className="glass-subcard" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: '0.88rem' }}>{t(lang, 'auditLogTitle')}</strong>
                <span className="badge badge-emerald">
                  <Lock size={11} /> {t(lang, 'aesEncrypted')}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 160, overflowY: 'auto' }}>
                {(patient.auditLog || []).map((log) => (
                  <div key={log.id} style={{ fontSize: '0.77rem', borderBottom: '1px solid rgba(168,213,229,0.35)', paddingBottom: 6 }}>
                    <div style={{ fontWeight: 600, color: '#1E293B' }}>{log.actor} • <span style={{ color: '#2B829C' }}>{log.method}</span></div>
                    <div style={{ color: '#64748B' }}>{log.timestamp} — {log.scope}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const infoRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  fontSize: '0.85rem',
  color: '#1E293B',
};
