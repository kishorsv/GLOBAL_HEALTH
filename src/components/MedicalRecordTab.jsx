import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Search,
  CheckCircle2,
  Sparkles,
  Calendar,
  Building2,
  X,
  Paperclip,
  Eye,
  Download,
} from 'lucide-react';
import { SAMPLE_AI_REPORTS } from '../data/demoData';
import { t } from '../data/translations';
import DocumentViewerModal, { downloadRecordDocument } from './DocumentViewerModal';

export default function MedicalRecordTab({ lang = 'en', patient, onAddRecord, onVerifyRecord }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showUpload, setShowUpload] = useState(false);
  const [viewingRecord, setViewingRecord] = useState(null);

  // Upload & ReportSense AI state
  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [fileMimeType, setFileMimeType] = useState('');
  const [step, setStep] = useState('input'); // 'input' | 'verify'
  const [draft, setDraft] = useState({
    title: '',
    facility: '',
    doctor: '',
    category: 'Lab Report',
    date: new Date().toISOString().slice(0, 10),
    summary: '',
    findingsText: '',
    followUpDate: '',
    medName: '',
    medDosage: '',
    medSchedule: '',
  });

  const filtered = (patient.records || []).filter((r) => {
    const matchCat = category === 'All' || r.category === category;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.facility.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileMimeType(file.type || '');
    const reader = new FileReader();
    reader.onload = () => {
      setFileDataUrl(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
    if (!draft.title) {
      setDraft((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
        facility: 'Uploaded Soft-Copy Vault',
        summary: 'ReportSense AI parsed document structure. Please verify extracted findings below.',
        findingsText: 'Document scanned & indexed\nReference ranges flagged for review',
      }));
    }
  };

  const applySample = (sample) => {
    setFileName(`${sample.title.toLowerCase().replace(/\s+/g, '_')}.pdf`);
    setDraft({
      title: sample.title,
      facility: sample.facility,
      doctor: sample.doctor,
      category: sample.category,
      date: new Date().toISOString().slice(0, 10),
      summary: sample.summary,
      findingsText: sample.findings.join('\n'),
      followUpDate: sample.followUpDate || '',
      medName: sample.extractedMed?.name || '',
      medDosage: sample.extractedMed?.dosage || '',
      medSchedule: sample.extractedMed?.schedule || '',
    });
  };

  const runExtraction = (e) => {
    e.preventDefault();
    setStep('verify');
  };

  const confirmAndSave = () => {
    const newRecord = {
      id: `REC-${Math.floor(100 + Math.random() * 899)}`,
      date: draft.date,
      title: draft.title || 'Uploaded Medical Report',
      facility: draft.facility || 'Partner Clinic',
      doctor: draft.doctor || 'Attending Physician',
      category: draft.category,
      status: 'pending',
      summary: draft.summary || 'AI-extracted patient upload — pending staff verification.',
      findings: draft.findingsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      followUpDate: draft.followUpDate,
      attachedFile: fileName || 'uploaded_report.pdf',
      fileDataUrl: fileDataUrl || '',
      fileMimeType: fileMimeType || '',
    };

    const extractedMed = draft.medName
      ? {
          id: `MED-${Math.floor(100 + Math.random() * 899)}`,
          name: draft.medName,
          dosage: draft.medDosage || 'As directed',
          schedule: draft.medSchedule || 'Daily',
          prescribedBy: draft.doctor || 'Attending Physician',
          startDate: draft.date,
          status: 'active',
          verificationStatus: 'pending',
          purpose: `Extracted from ${newRecord.title}`,
        }
      : null;

    const extractedCareLoop = draft.followUpDate
      ? {
          id: `CL-${Math.floor(100 + Math.random() * 899)}`,
          title: `Follow-Up: ${newRecord.title}`,
          orderedBy: draft.doctor || 'Attending Physician',
          facility: draft.facility || 'Partner Clinic',
          dueDate: draft.followUpDate,
          status: 'pending',
          qrToken: `QR-GH-${Math.floor(1000 + Math.random() * 8999)}`,
          notes: 'Auto-created from ReportSense AI follow-up date.',
        }
      : null;

    onAddRecord(newRecord, extractedMed, extractedCareLoop);
    setShowUpload(false);
    setStep('input');
    setFileName('');
    setFileDataUrl('');
    setFileMimeType('');
    setDraft({
      title: '',
      facility: '',
      doctor: '',
      category: 'Lab Report',
      date: new Date().toISOString().slice(0, 10),
      summary: '',
      findingsText: '',
      followUpDate: '',
      medName: '',
      medDosage: '',
      medSchedule: '',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Bar */}
      <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t(lang, 'timelineTitle')}</h2>
          <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: 2 }}>
            {t(lang, 'timelineSub')}
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowUpload(true)}>
          <Upload size={16} /> {t(lang, 'uploadReport')}
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'All', label: t(lang, 'filterAll') },
            { id: 'Lab Report', label: t(lang, 'filterLab') },
            { id: 'Prescription', label: t(lang, 'filterRx') },
            { id: 'Imaging', label: t(lang, 'filterImaging') },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={category === cat.id ? 'btn-primary' : 'btn-glass'}
              style={{ padding: '7px 15px', fontSize: '0.83rem' }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 250 }}>
          <Search size={15} color="#64748B" style={{ position: 'absolute', left: 13, top: 12 }} />
          <input
            className="glass-input"
            style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
            placeholder={t(lang, 'searchReportsPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Timeline List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {filtered.length === 0 ? (
          <div className="glass-card" style={{ padding: 32, textAlign: 'center', color: '#64748B' }}>
            No matching medical records found. Click "Upload Report" to add one.
          </div>
        ) : (
          filtered.map((rec) => (
            <div key={rec.id} className="glass-card glass-card-hover" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span className="badge badge-aqua">{rec.category}</span>
                    {rec.status === 'verified' ? (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={12} /> {t(lang, 'staffVerified')}
                      </span>
                    ) : (
                      <span className="badge badge-amber">
                        {t(lang, 'pendingStaffVerification')}
                      </span>
                    )}
                    <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={13} /> {rec.date}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{rec.title}</h3>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748B', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600, color: '#1E293B' }}>
                    <Building2 size={14} color="#3898B3" /> {rec.facility}
                  </div>
                  <div>{rec.doctor}</div>
                </div>
              </div>

              <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.55, marginBottom: 12 }}>
                {rec.summary}
              </p>

              {rec.findings && rec.findings.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {rec.findings.map((f, idx) => (
                    <span key={idx} className="glass-subcard" style={{ padding: '5px 11px', fontSize: '0.79rem', fontWeight: 600, color: '#2B829C' }}>
                      {f}
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: '0.79rem', color: '#64748B' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Paperclip size={13} /> {rec.attachedFile}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ padding: '5px 11px', fontSize: '0.76rem', minHeight: 32 }}
                    onClick={() => setViewingRecord(rec)}
                  >
                    <Eye size={13} /> View
                  </button>
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ padding: '5px 11px', fontSize: '0.76rem', minHeight: 32 }}
                    onClick={() => downloadRecordDocument(rec, patient.fullName)}
                  >
                    <Download size={13} /> Download
                  </button>
                  {rec.followUpDate && (
                    <span className="badge badge-amber">Follow-up Due: {rec.followUpDate}</span>
                  )}
                  {rec.status !== 'verified' && onVerifyRecord && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '5px 12px', fontSize: '0.76rem' }}
                      onClick={() => onVerifyRecord(rec.id)}
                    >
                      <CheckCircle2 size={13} /> {t(lang, 'verifyAndApprove')}
                    </button>
                  )}
                </div>
              </div>
              <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(168,213,229,0.35)', fontSize: '0.71rem', color: '#64748B' }}>
                {t(lang, 'cdscoDisclaimer')}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Report Modal */}
      {showUpload && (
        <div className="modal-backdrop" onClick={() => setShowUpload(false)}>
          <div
            className="glass-panel-solid modal-content"
            style={{ maxWidth: 580, padding: 28, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowUpload(false)}
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '1px solid rgba(168,213,229,0.6)',
                background: 'rgba(255,255,255,0.85)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={16} />
            </button>

            <span className="badge badge-aqua" style={{ marginBottom: 8 }}>
              <Sparkles size={13} /> ReportSense AI Extraction
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 14 }}>
              {step === 'input' ? 'Upload Report or Prescription' : 'Human Verification Required'}
            </h3>

            {step === 'input' ? (
              <form onSubmit={runExtraction} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="glass-subcard" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B', marginBottom: 8 }}>
                    Quick-Load Sample Report (or upload your own file below):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {SAMPLE_AI_REPORTS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        className="btn-glass"
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                        onClick={() => applySample(s)}
                      >
                        <FileText size={13} /> {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="field-label">Attach PDF / Image</label>
                  <input type="file" accept=".pdf,image/*" onChange={handleFilePick} className="glass-input" />
                  {fileName && <div style={{ fontSize: '0.76rem', color: '#047857', marginTop: 4 }}>Selected: {fileName}</div>}
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div>
                    <label className="field-label">Report Title *</label>
                    <input className="glass-input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required placeholder="e.g. Lipid Profile" />
                  </div>
                  <div>
                    <label className="field-label">Category</label>
                    <select className="glass-select" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                      <option value="Lab Report">Lab Report</option>
                      <option value="Prescription">Prescription</option>
                      <option value="Imaging">Imaging</option>
                    </select>
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div>
                    <label className="field-label">Lab / Hospital</label>
                    <input className="glass-input" value={draft.facility} onChange={(e) => setDraft({ ...draft, facility: e.target.value })} placeholder="Facility Name" />
                  </div>
                  <div>
                    <label className="field-label">Doctor Name</label>
                    <input className="glass-input" value={draft.doctor} onChange={(e) => setDraft({ ...draft, doctor: e.target.value })} placeholder="Dr. Name" />
                  </div>
                </div>

                <div>
                  <label className="field-label">Clinical Summary</label>
                  <textarea rows={2} className="glass-textarea" value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} placeholder="Key findings or notes..." />
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div>
                    <label className="field-label">Extracted Medication (Optional)</label>
                    <input className="glass-input" value={draft.medName} onChange={(e) => setDraft({ ...draft, medName: e.target.value })} placeholder="Drug Name" />
                  </div>
                  <div>
                    <label className="field-label">Dosage & Schedule</label>
                    <input className="glass-input" value={draft.medDosage} onChange={(e) => setDraft({ ...draft, medDosage: e.target.value })} placeholder="e.g. 500 mg once daily" />
                  </div>
                </div>

                <div>
                  <label className="field-label">Follow-Up Date (Creates CareLoop)</label>
                  <input type="date" className="glass-input" value={draft.followUpDate} onChange={(e) => setDraft({ ...draft, followUpDate: e.target.value })} />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                  <Sparkles size={16} /> Extract & Proceed to Verification
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="glass-subcard" style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>{draft.title}</div>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', marginBottom: 8 }}>
                    {draft.category} • {draft.facility || 'Partner Clinic'} • {draft.date}
                  </div>
                  <p style={{ fontSize: '0.88rem', marginBottom: 10 }}>{draft.summary}</p>
                  {draft.medName && (
                    <div className="badge badge-aqua" style={{ marginRight: 8 }}>
                      Extracted Rx: {draft.medName} ({draft.medDosage})
                    </div>
                  )}
                  {draft.followUpDate && (
                    <div className="badge badge-amber">
                      CareLoop Due: {draft.followUpDate}
                    </div>
                  )}
                </div>

                <div style={{ fontSize: '0.82rem', color: '#047857', fontWeight: 600 }}>
                  Please confirm that the extracted findings, dosage, and follow-up date match your original document.
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={confirmAndSave}>
                    <CheckCircle2 size={16} /> Verify & Save to Vault
                  </button>
                  <button type="button" className="btn-glass" onClick={() => setStep('input')}>
                    Back to Edit
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <DocumentViewerModal
        record={viewingRecord}
        patientName={patient.fullName}
        onClose={() => setViewingRecord(null)}
      />
    </div>
  );
}
