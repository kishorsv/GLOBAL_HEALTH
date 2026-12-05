import React from 'react';
import { X, Download, FileText, Building2, Calendar, CheckCircle2 } from 'lucide-react';

export function downloadRecordDocument(rec, patientName = 'Patient') {
  if (rec.fileDataUrl) {
    const a = document.createElement('a');
    a.href = rec.fileDataUrl;
    a.download = rec.attachedFile || `${rec.id}.pdf`;
    a.click();
    return;
  }
  const content = [
    `GLOBAL HEALTH — DIGITAL SOFT-COPY REPORT`,
    `=========================================`,
    `Patient: ${patientName}`,
    `Report ID: ${rec.id}`,
    `Title: ${rec.title}`,
    `Category: ${rec.category}`,
    `Date: ${rec.date}`,
    `Facility: ${rec.facility}`,
    `Doctor: ${rec.doctor}`,
    `Verification Status: ${rec.status === 'verified' ? 'Staff Verified' : 'Pending Staff Verification'}`,
    ``,
    `Clinical Summary:`,
    rec.summary || 'N/A',
    ``,
    `Structured Findings:`,
    ...(rec.findings || []).map((f) => `- ${f}`),
    ``,
    `Follow-Up Date: ${rec.followUpDate || 'None scheduled'}`,
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (rec.attachedFile || `${rec.id}_report`).replace(/\.[^/.]+$/, '') + '.txt';
  a.click();
  URL.revokeObjectURL(url);
}

export default function DocumentViewerModal({ record, patientName, onClose }) {
  if (!record) return null;

  const isImage = record.fileDataUrl && record.fileMimeType?.startsWith('image/');
  const isPdf = record.fileDataUrl && record.fileMimeType === 'application/pdf';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="glass-panel-solid modal-content"
        style={{ maxWidth: 680, padding: 26, position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close document viewer"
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <span className="badge badge-aqua">{record.category}</span>
          <span className={`badge ${record.status === 'verified' ? 'badge-emerald' : 'badge-amber'}`}>
            <CheckCircle2 size={12} /> {record.status === 'verified' ? 'Staff Verified' : 'Pending Staff Verification'}
          </span>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 4 }}>{record.title}</h3>
        <div style={{ fontSize: '0.82rem', color: '#64748B', display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 16 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={13} /> {record.date}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Building2 size={13} /> {record.facility} ({record.doctor})
          </span>
        </div>

        {isImage && (
          <div className="glass-subcard" style={{ padding: 10, marginBottom: 16, textAlign: 'center' }}>
            <img
              src={record.fileDataUrl}
              alt={record.title}
              style={{ maxWidth: '100%', maxHeight: 360, borderRadius: 12, objectFit: 'contain' }}
            />
          </div>
        )}

        {isPdf && (
          <div className="glass-subcard" style={{ padding: 10, marginBottom: 16 }}>
            <iframe
              src={record.fileDataUrl}
              title={record.title}
              style={{ width: '100%', height: 360, border: 'none', borderRadius: 12 }}
            />
          </div>
        )}

        <div className="glass-subcard" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FileText size={15} color="#3898B3" /> Structured Clinical Summary
          </div>
          <p style={{ fontSize: '0.88rem', color: '#1E293B', lineHeight: 1.55, marginBottom: 10 }}>
            {record.summary}
          </p>
          {record.findings && record.findings.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {record.findings.map((f, idx) => (
                <span key={idx} className="badge badge-aqua">{f}</span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
            File: {record.attachedFile || `${record.id}.pdf`}
          </span>
          <button
            type="button"
            className="btn-primary"
            onClick={() => downloadRecordDocument(record, patientName)}
          >
            <Download size={15} /> Download Document
          </button>
        </div>
      </div>
    </div>
  );
}
