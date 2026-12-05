import React, { useState } from 'react';
import { Pill, AlertTriangle, CheckCircle2, Plus, ShieldAlert, Eye, X, Download, Image as ImageIcon } from 'lucide-react';
import { DRUG_INTERACTIONS } from '../data/demoData';
import { t } from '../data/translations';

export default function MedicineRecordTab({ lang = 'en', patient, onAddMedicine, onToggleMedicineStatus, onVerifyMedicine }) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [schedule, setSchedule] = useState('');
  const [purpose, setPurpose] = useState('');
  const [receiptPhotoUrl, setReceiptPhotoUrl] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [viewingReceiptMed, setViewingReceiptMed] = useState(null);
  const [checkDrug, setCheckDrug] = useState('');

  const activeMeds = (patient.medicines || []).filter((m) => m.status === 'active');
  const pastMeds = (patient.medicines || []).filter((m) => m.status !== 'active');

  // Check interactions among active meds + optional test drug
  const activeNames = [
    ...activeMeds.map((m) => m.name.toLowerCase()),
    ...(checkDrug.trim() ? [checkDrug.trim().toLowerCase()] : []),
  ];

  const detectedInteractions = DRUG_INTERACTIONS.filter((rule) =>
    rule.pair.every((keyword) =>
      activeNames.some((n) => n.includes(keyword.toLowerCase()))
    )
  );

  const handleReceiptPick = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setReceiptPhotoUrl(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) return;
    onAddMedicine({
      id: `MED-${Math.floor(100 + Math.random() * 899)}`,
      name: name.trim(),
      dosage: dosage.trim(),
      schedule: schedule.trim() || 'Once daily',
      prescribedBy: 'Self / Verified Rx',
      startDate: new Date().toISOString().slice(0, 10),
      status: 'active',
      purpose: purpose.trim() || 'Ongoing therapy',
      receiptPhotoUrl: receiptPhotoUrl || '',
      receiptFileName: receiptFileName || '',
    });
    setName('');
    setDosage('');
    setSchedule('');
    setPurpose('');
    setReceiptPhotoUrl('');
    setReceiptFileName('');
    setShowAdd(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t(lang, 'medTitle')}</h2>
          <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: 2 }}>
            {t(lang, 'medSub')}
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={16} /> {t(lang, 'addMedication')}
        </button>
      </div>

      {/* Add Medication Inline Form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>Add New Active Medication</h3>
          <div className="grid-4" style={{ gap: 10 }}>
            <input className="glass-input" placeholder="Drug Name (e.g. Ibuprofen)" value={name} onChange={(e) => setName(e.target.value)} required />
            <input className="glass-input" placeholder="Exact Dosage (e.g. 400 mg)" value={dosage} onChange={(e) => setDosage(e.target.value)} required />
            <input className="glass-input" placeholder="Schedule (e.g. Twice daily)" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
            <input className="glass-input" placeholder="Purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          </div>
          <div style={{ marginTop: 10 }}>
            <label className="field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ImageIcon size={14} color="#3898B3" /> Medical Receipt Photo (Optional — if photo is uploaded, View Receipt appears)
            </label>
            <input type="file" accept="image/*" onChange={handleReceiptPick} className="glass-input" />
            {receiptFileName && (
              <div style={{ fontSize: '0.76rem', color: '#047857', marginTop: 4 }}>
                Attached Receipt Photo: {receiptFileName}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button type="submit" className="btn-primary" style={{ padding: '8px 18px' }}>Save Medication</button>
            <button type="button" className="btn-glass" style={{ padding: '8px 16px' }} onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Drug Interaction Checker */}
      <div className="glass-card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={20} color="#3898B3" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{t(lang, 'drugCheckerTitle')}</h3>
          </div>
          <div style={{ minWidth: 260 }}>
            <input
              className="glass-input"
              placeholder={t(lang, 'testDrugPlaceholder')}
              value={checkDrug}
              onChange={(e) => setCheckDrug(e.target.value)}
              style={{ paddingTop: 8, paddingBottom: 8 }}
            />
          </div>
        </div>

        {detectedInteractions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {detectedInteractions.map((d, i) => (
              <div
                key={i}
                style={{
                  padding: '12px 16px',
                  borderRadius: 16,
                  background: d.severity === 'High' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(245, 158, 11, 0.12)',
                  border: `1px solid ${d.severity === 'High' ? 'rgba(244, 63, 94, 0.28)' : 'rgba(245, 158, 11, 0.3)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <AlertTriangle size={18} color={d.severity === 'High' ? '#BE123C' : '#B45309'} />
                <div style={{ fontSize: '0.86rem' }}>
                  <strong>{d.severity} Interaction ({d.pair.join(' + ')}):</strong> {d.message}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '11px 15px',
              borderRadius: 14,
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#047857',
              fontSize: '0.86rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={16} /> No drug conflicts detected across {activeMeds.length} active medication(s){checkDrug ? ` + "${checkDrug}"` : ''}.
          </div>
        )}
      </div>

      {/* Active vs Past Medications */}
      <div className="grid-2">
        <div className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 14 }}>
            {t(lang, 'activeMedsHeading')} ({activeMeds.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activeMeds.map((m) => (
              <div key={m.id} className="glass-subcard" style={{ padding: 15 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Pill size={17} color="#3898B3" />
                    <span style={{ fontWeight: 700, fontSize: '0.96rem' }}>{m.name}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="badge badge-aqua">{m.dosage}</span>
                    <span className={`badge ${m.verificationStatus === 'pending' ? 'badge-amber' : 'badge-emerald'}`}>
                      {m.verificationStatus === 'pending' ? t(lang, 'pendingStaffVerification') : t(lang, 'staffVerified')}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155', marginTop: 6 }}>{m.schedule}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>
                  {m.purpose} • By {m.prescribedBy}
                </div>
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
                  {m.receiptPhotoUrl && (
                    <button
                      type="button"
                      className="btn-glass"
                      style={{ padding: '5px 11px', fontSize: '0.76rem', minHeight: 32 }}
                      onClick={() => setViewingReceiptMed(m)}
                    >
                      <Eye size={13} color="#2B829C" /> View Medical Receipt
                    </button>
                  )}
                  {m.verificationStatus === 'pending' && onVerifyMedicine && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '5px 11px', fontSize: '0.76rem' }}
                      onClick={() => onVerifyMedicine(m.id)}
                    >
                      <CheckCircle2 size={13} /> {t(lang, 'verifyAndApprove')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ padding: '5px 11px', fontSize: '0.76rem' }}
                    onClick={() => onToggleMedicineStatus(m.id)}
                  >
                    {t(lang, 'markCompleted')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 14 }}>
            {t(lang, 'pastMedsHeading')} ({pastMeds.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {pastMeds.length === 0 ? (
              <div style={{ fontSize: '0.86rem', color: '#64748B' }}>No past medications recorded.</div>
            ) : (
              pastMeds.map((m) => (
                <div key={m.id} className="glass-subcard" style={{ padding: 15, opacity: 0.85 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{m.name}</span>
                    <span className="badge badge-emerald">Completed</span>
                  </div>
                  <div style={{ fontSize: '0.83rem', color: '#64748B', marginTop: 4 }}>
                    {m.dosage} • {m.schedule}
                  </div>
                  <div style={{ fontSize: '0.77rem', color: '#64748B', marginTop: 4 }}>
                    {m.purpose} • Started {m.startDate}
                  </div>
                  {m.receiptPhotoUrl && (
                    <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ padding: '5px 11px', fontSize: '0.76rem', minHeight: 32 }}
                        onClick={() => setViewingReceiptMed(m)}
                      >
                        <Eye size={13} color="#2B829C" /> View Medical Receipt
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Medical Receipt Photo + Stored Medicine Details Modal */}
      {viewingReceiptMed && viewingReceiptMed.receiptPhotoUrl && (
        <div className="modal-backdrop" onClick={() => setViewingReceiptMed(null)}>
          <div
            className="glass-panel-solid modal-content"
            style={{ maxWidth: 580, padding: 26, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewingReceiptMed(null)}
              aria-label="Close receipt viewer"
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
              <ImageIcon size={13} /> Medical Receipt &amp; Stored Medicine Details
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 12 }}>
              {viewingReceiptMed.name} ({viewingReceiptMed.dosage})
            </h3>

            <div className="glass-subcard" style={{ padding: 14, marginBottom: 14, fontSize: '0.84rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              <div><strong>Patient:</strong> {patient.fullName} ({patient.id})</div>
              <div><strong>Dosage:</strong> {viewingReceiptMed.dosage}</div>
              <div><strong>Schedule:</strong> {viewingReceiptMed.schedule}</div>
              <div><strong>Purpose:</strong> {viewingReceiptMed.purpose}</div>
              <div><strong>Prescribed By:</strong> {viewingReceiptMed.prescribedBy}</div>
              <div><strong>Start Date:</strong> {viewingReceiptMed.startDate}</div>
            </div>

            <div className="glass-subcard" style={{ padding: 10, textAlign: 'center', marginBottom: 14 }}>
              <img
                src={viewingReceiptMed.receiptPhotoUrl}
                alt={`Medical receipt for ${viewingReceiptMed.name}`}
                style={{ maxWidth: '100%', maxHeight: 360, borderRadius: 12, objectFit: 'contain' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                {viewingReceiptMed.receiptFileName || 'medical_receipt.jpg'}
              </span>
              <a
                href={viewingReceiptMed.receiptPhotoUrl}
                download={viewingReceiptMed.receiptFileName || `${viewingReceiptMed.name}_receipt.png`}
                className="btn-primary"
                style={{ textDecoration: 'none' }}
              >
                <Download size={15} /> Download Receipt Photo
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
