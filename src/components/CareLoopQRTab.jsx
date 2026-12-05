import React, { useState } from 'react';
import { QrCode, AlertTriangle, CheckCircle2, Clock, Radio, UploadCloud, X, Copy, Download, RefreshCw } from 'lucide-react';
import QRCode from 'qrcode';
import { t } from '../data/translations';
import RealQRCode from './RealQRCode';

export default function CareLoopQRTab({
  lang = 'en',
  patient,
  onSimulateOverdue,
  onCompleteCareLoopViaQR,
}) {
  const [qrLoop, setQrLoop] = useState(null);
  const [activeToken, setActiveToken] = useState('');
  const [copiedToken, setCopiedToken] = useState(false);
  const [labResultNote, setLabResultNote] = useState('Diagnostic test completed within normal clinical range.');

  const careLoops = patient.careLoops || [];
  const overdueCount = careLoops.filter((c) => c.status === 'overdue').length;

  const openQrModal = (loop) => {
    setQrLoop(loop);
    setActiveToken(loop.qrToken || `QR-GH-${Math.floor(1000 + Math.random() * 8999)}`);
    setCopiedToken(false);
  };

  const regenerateToken = () => {
    if (!qrLoop) return;
    setActiveToken(`QR-GH-${Math.floor(1000 + Math.random() * 8999)}`);
  };

  const qrPayload = qrLoop
    ? JSON.stringify({
        platform: 'GLOBAL_HEALTH',
        patientId: patient.id,
        careLoopId: qrLoop.id,
        test: qrLoop.title,
        token: activeToken,
      })
    : '';

  const handleDownloadQr = async () => {
    if (!qrPayload || !qrLoop) return;
    try {
      const url = await QRCode.toDataURL(qrPayload, {
        width: 512,
        margin: 2,
        color: { dark: '#1E293B', light: '#FFFFFF' },
      });
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeToken}.png`;
      a.click();
    } catch {
      // ignore
    }
  };

  const handleCopyToken = () => {
    navigator.clipboard?.writeText(activeToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 1600);
  };

  const handleLabUpload = (e) => {
    e.preventDefault();
    if (!qrLoop) return;
    onCompleteCareLoopViaQR(qrLoop.id, labResultNote);
    setQrLoop(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <span className="badge badge-aqua" style={{ marginBottom: 6 }}>
            <Radio size={13} /> CareLoop Closure Engine
          </span>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t(lang, 'careLoopTitle')}</h2>
          <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: 2 }}>
            {t(lang, 'careLoopSub')}
          </p>
        </div>

        {overdueCount > 0 ? (
          <span className="badge badge-coral" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
            <AlertTriangle size={15} /> {overdueCount} {t(lang, 'overdueAlert')}
          </span>
        ) : (
          <span className="badge badge-emerald" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
            <CheckCircle2 size={15} /> {t(lang, 'allLoopsOnTrack')}
          </span>
        )}
      </div>

      {/* CareLoop Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {careLoops.map((loop) => {
          const isOverdue = loop.status === 'overdue';
          const isCompleted = loop.status === 'completed';
          return (
            <div
              key={loop.id}
              className="glass-card"
              style={{
                padding: 22,
                borderColor: isOverdue ? 'rgba(244, 63, 94, 0.45)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    {isCompleted && (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={12} /> {t(lang, 'closedVerified')}
                      </span>
                    )}
                    {loop.status === 'pending' && (
                      <span className="badge badge-amber">
                        <Clock size={12} /> {t(lang, 'pendingFollowUp')}
                      </span>
                    )}
                    {isOverdue && (
                      <span className="badge badge-coral">
                        <AlertTriangle size={12} /> {t(lang, 'overdueAlert')}
                      </span>
                    )}
                    <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      Due: <strong>{loop.dueDate}</strong>
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{loop.title}</h3>
                  <div style={{ fontSize: '0.84rem', color: '#64748B', marginTop: 4 }}>
                    Ordered by {loop.orderedBy} • {loop.facility}
                  </div>
                  <p style={{ fontSize: '0.86rem', color: '#334155', marginTop: 8 }}>{loop.notes}</p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {loop.status === 'pending' && (
                    <button
                      type="button"
                      className="btn-danger-glass"
                      onClick={() => onSimulateOverdue(loop.id)}
                    >
                      <AlertTriangle size={14} /> {t(lang, 'simulateOverdue')}
                    </button>
                  )}
                  {!isCompleted && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                      onClick={() => openQrModal(loop)}
                    >
                      <QrCode size={15} /> {t(lang, 'generateLabQR')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Zero-Integration Lab QR Modal */}
      {qrLoop && (
        <div className="modal-backdrop" onClick={() => setQrLoop(null)}>
          <div
            className="glass-panel-solid modal-content"
            style={{ maxWidth: 460, padding: 28, position: 'relative', textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrLoop(null)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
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

            <span className="badge badge-aqua" style={{ marginBottom: 8 }}>Zero-Integration Lab QR</span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 6 }}>{qrLoop.title}</h3>
            <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: 16 }}>
              Show this single-use QR at any external diagnostic center. No EHR integration required.
            </p>

            {/* Real Scannable QR Code */}
            <div
              className="glass-subcard"
              style={{
                width: 184,
                height: 184,
                margin: '0 auto 12px',
                padding: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#FFFFFF',
              }}
            >
              <RealQRCode value={qrPayload} size={160} alt={`Lab QR ${activeToken}`} />
            </div>

            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2B829C', marginBottom: 10 }}>
              Token: <code>{activeToken}</code>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <button type="button" className="btn-glass" style={{ padding: '6px 11px', fontSize: '0.76rem', minHeight: 32 }} onClick={handleCopyToken}>
                <Copy size={12} /> {copiedToken ? t(lang, 'copied') : 'Copy Token'}
              </button>
              <button type="button" className="btn-glass" style={{ padding: '6px 11px', fontSize: '0.76rem', minHeight: 32 }} onClick={regenerateToken}>
                <RefreshCw size={12} /> New QR
              </button>
              <button type="button" className="btn-glass" style={{ padding: '6px 11px', fontSize: '0.76rem', minHeight: 32 }} onClick={handleDownloadQr}>
                <Download size={12} /> Save PNG
              </button>
            </div>

            <form onSubmit={handleLabUpload} className="glass-subcard" style={{ padding: 14, textAlign: 'left' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                Simulate External Lab Upload (Closes CareLoop):
              </div>
              <input
                className="glass-input"
                value={labResultNote}
                onChange={(e) => setLabResultNote(e.target.value)}
                style={{ fontSize: '0.82rem', marginBottom: 10 }}
              />
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                <UploadCloud size={16} /> Upload Lab Result & Close Loop
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
