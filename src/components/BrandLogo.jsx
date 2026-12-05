import React from 'react';
import { Activity, Plus } from 'lucide-react';

export default function BrandLogo({ compact = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        background: 'transparent',
        border: 'none',
        cursor: onClick ? 'pointer' : 'default',
        padding: 0,
        textAlign: 'left',
      }}
    >
      <div
        style={{
          width: compact ? 36 : 42,
          height: compact ? 36 : 42,
          borderRadius: 14,
          background: 'linear-gradient(135deg, #3898B3 0%, #2B829C 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          boxShadow: '0 6px 16px -4px rgba(43, 130, 156, 0.45), inset 0 1px 0 rgba(255,255,255,0.45)',
        }}
      >
        <Plus size={compact ? 20 : 22} color="#FFFFFF" strokeWidth={2.8} />
        <Activity
          size={13}
          color="#A8D5E5"
          strokeWidth={2.5}
          style={{ position: 'absolute', bottom: 3, right: 3 }}
        />
      </div>
      <div>
        <div
          className="font-display"
          style={{
            fontWeight: 800,
            fontSize: compact ? '0.98rem' : '1.08rem',
            color: '#1E293B',
            letterSpacing: '0.02em',
            lineHeight: 1.1,
          }}
        >
          GLOBAL HEALTH
        </div>
        {!compact && (
          <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 500 }}>
            MediSense AI 2.0 • CareLoop
          </div>
        )}
      </div>
    </button>
  );
}
