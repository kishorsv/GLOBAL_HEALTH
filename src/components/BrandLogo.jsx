import React from 'react';

export function BrandIcon({ size = 42, rounded = false }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: rounded ? '50%' : 14,
        background: 'rgba(255, 255, 255, 0.92)',
        border: '1px solid rgba(168, 213, 229, 0.75)',
        boxShadow: '0 4px 12px rgba(43, 130, 156, 0.16)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Math.max(3, Math.round(size * 0.1)),
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <img
        src="/logo.png"
        alt="GLOBAL HEALTH Logo"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
}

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
      <BrandIcon size={compact ? 36 : 42} />
      <div>
        <div
          className="font-display"
          style={{
            fontWeight: 800,
            fontSize: compact ? '0.98rem' : '1.1rem',
            color: '#1E293B',
            letterSpacing: '0.02em',
            lineHeight: 1.1,
          }}
        >
          GLOBAL <span style={{ color: '#2B829C' }}>HEALTH</span>
        </div>
        {!compact && (
          <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
            MediSense AI 2.0 • CareLoop
          </div>
        )}
      </div>
    </button>
  );
}
