import React from 'react';

export function BrandIcon({ size = 42 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: 'block' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ghLogoBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#48B2CE" />
          <stop offset="55%" stopColor="#3898B3" />
          <stop offset="100%" stopColor="#236E86" />
        </linearGradient>
        <linearGradient id="ghSpecular" x1="24" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* Rounded Liquid-Glass Clinical Badge */}
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="14"
        fill="url(#ghLogoBg)"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="1.5"
      />
      <rect x="4" y="4" width="40" height="20" rx="13" fill="url(#ghSpecular)" />

      {/* Subtle Global Orbit Ring */}
      <circle
        cx="24"
        cy="24"
        r="14.5"
        stroke="rgba(168,213,229,0.55)"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />

      {/* Crisp Medical Cross */}
      <rect x="21" y="13" width="6" height="22" rx="2.5" fill="#FFFFFF" />
      <rect x="13" y="21" width="22" height="6" rx="2.5" fill="#FFFFFF" />

      {/* Integrated Heartbeat Pulse Line */}
      <path
        d="M11 24H17.5L20 18.5L23.5 29.5L27 21L29.5 24H37"
        stroke="#236E86"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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
      <div
        style={{
          filter: 'drop-shadow(0 6px 14px rgba(43, 130, 156, 0.32))',
        }}
      >
        <BrandIcon size={compact ? 36 : 42} />
      </div>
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
