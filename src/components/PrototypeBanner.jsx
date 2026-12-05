import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { t } from '../data/translations';

export default function PrototypeBanner({ lang = 'en' }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 14px 0' }}>
      <div
        className="badge badge-aqua"
        style={{
          padding: '5px 14px',
          fontSize: '0.75rem',
          background: 'rgba(255, 255, 255, 0.78)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(168, 213, 229, 0.75)',
          boxShadow: '0 4px 12px rgba(43, 130, 156, 0.08)',
          whiteSpace: 'normal',
          textAlign: 'center',
        }}
      >
        <ShieldCheck size={13} color="#2B829C" style={{ flexShrink: 0 }} />
        <span>{t(lang, 'prototypeBanner')}</span>
      </div>
    </div>
  );
}
