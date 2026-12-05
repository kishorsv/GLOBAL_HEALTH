import React from 'react';

export function BrandIcon({ size = 42 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: 'block' }}
      aria-label="GLOBAL HEALTH Orbit CareLoop Emblem"
    >
      <defs>
        <linearGradient id="tealDeep" x1="12" y1="15" x2="88" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D839F" />
          <stop offset="100%" stopColor="#166D8A" />
        </linearGradient>
        <linearGradient id="aquaBrightTop" x1="42" y1="18" x2="84" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B8CA8" />
          <stop offset="100%" stopColor="#46CED0" />
        </linearGradient>
        <linearGradient id="aquaBrightBot" x1="16" y1="42" x2="58" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#46CED0" />
          <stop offset="100%" stopColor="#1B8CA8" />
        </linearGradient>
      </defs>

      {/* Outer Left-Top Sweeping Teal Ribbon */}
      <path
        d="M19 66C10 51 14 29 31 18C45 9 64 11 76 21C58 17 39 24 29 39C21 51 18 59 19 66Z"
        fill="url(#tealDeep)"
      />

      {/* Outer Right-Bottom Sweeping Teal Ribbon */}
      <path
        d="M81 34C90 49 86 71 69 82C55 91 36 89 24 79C42 83 61 76 71 61C79 49 82 41 81 34Z"
        fill="url(#tealDeep)"
      />

      {/* Inner Upper-Right Cyan-Aqua Crescent */}
      <path
        d="M36 24C52 17 72 23 80 39C84 48 84 58 80 66C79 49 70 36 55 31C47 28 41 26 36 24Z"
        fill="url(#aquaBrightTop)"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Inner Lower-Left Cyan-Aqua Crescent */}
      <path
        d="M64 76C48 83 28 77 20 61C16 52 16 42 20 34C21 51 30 64 45 69C53 72 59 74 64 76Z"
        fill="url(#aquaBrightBot)"
        stroke="#FFFFFF"
        strokeWidth="2.2"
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
      <div style={{ filter: 'drop-shadow(0 4px 10px rgba(27, 127, 158, 0.22))' }}>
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
