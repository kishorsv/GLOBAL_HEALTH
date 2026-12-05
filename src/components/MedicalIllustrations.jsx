import React from 'react';

export function DoctorPatientIllustration() {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 400, height: 'auto', display: 'block', margin: '0 auto' }}
      aria-label="Animated Doctor and Patient Digital Care Illustration"
    >
      <defs>
        <linearGradient id="skyWash" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D7EFF7" />
          <stop offset="100%" stopColor="#EAF4F8" />
        </linearGradient>
        <linearGradient id="aquaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3898B3" />
          <stop offset="100%" stopColor="#2B829C" />
        </linearGradient>
      </defs>

      {/* Soft Ambient Backdrop */}
      <ellipse cx="210" cy="256" rx="165" ry="20" fill="rgba(56,152,179,0.12)" />
      <rect x="42" y="28" width="336" height="214" rx="28" fill="url(#skyWash)" stroke="rgba(255,255,255,0.9)" strokeWidth="2" />

      {/* Floating Health Shield (Top Right) */}
      <g className="anim-float-slow">
        <rect x="278" y="46" width="76" height="84" rx="18" fill="rgba(255,255,255,0.88)" stroke="#A8D5E5" strokeWidth="1.5" />
        <path
          d="M316 62L338 71V87C338 100.5 328.6 112.9 316 116.5C303.4 112.9 294 100.5 294 87V71L316 62Z"
          fill="url(#aquaGrad)"
        />
        <path d="M308 88L314 94L325 82" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Live Heartbeat Card (Top Left) */}
      <g className="anim-float-reverse">
        <rect x="64" y="48" width="112" height="52" rx="16" fill="rgba(255,255,255,0.9)" stroke="#A8D5E5" strokeWidth="1.5" />
        <circle cx="84" cy="74" r="10" fill="rgba(16,185,129,0.14)" />
        <circle cx="84" cy="74" r="4.5" fill="#10B981" className="anim-pulse-dot" />
        <path
          d="M102 74H116L122 62L130 86L137 69L143 74H162"
          stroke="#3898B3"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-ecg-line"
        />
      </g>

      {/* Friendly Doctor Figure (Left-Center) */}
      <g>
        {/* Coat */}
        <path d="M120 242C120 202 142 184 170 184C198 184 220 202 220 242H120Z" fill="#FFFFFF" stroke="#A8D5E5" strokeWidth="2" />
        {/* Aqua Scrubs V-neck */}
        <path d="M155 184L170 214L185 184H155Z" fill="#3898B3" />
        {/* Stethoscope */}
        <path d="M152 190C148 206 154 218 166 218C178 218 184 206 180 190" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="166" cy="222" r="4" fill="#2B829C" />
        {/* Head */}
        <circle cx="170" cy="150" r="24" fill="#FDE0C8" />
        {/* Hair */}
        <path d="M146 146C146 130 158 122 172 122C186 122 195 132 194 146C186 136 156 136 146 146Z" fill="#1E293B" />
        {/* Friendly Smile & Eyes */}
        <circle cx="162" cy="150" r="2.2" fill="#1E293B" />
        <circle cx="178" cy="150" r="2.2" fill="#1E293B" />
        <path d="M164 159C167 162 173 162 176 159" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Patient Figure (Right-Center) */}
      <g>
        {/* Shirt */}
        <path d="M226 242C226 208 244 192 268 192C292 192 310 208 310 242H226Z" fill="#A8D5E5" />
        {/* Head */}
        <circle cx="268" cy="160" r="21" fill="#F7CFAF" />
        {/* Hair */}
        <path d="M247 156C247 142 257 134 269 134C281 134 290 143 289 156C281 147 256 147 247 156Z" fill="#334155" />
        <circle cx="261" cy="160" r="2" fill="#1E293B" />
        <circle cx="275" cy="160" r="2" fill="#1E293B" />
        <path d="M263 168C266 171 271 171 274 168" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Digital CareLoop Tablet Connection */}
      <g className="anim-float-slow">
        <rect x="194" y="198" width="44" height="30" rx="8" fill="#FFFFFF" stroke="#3898B3" strokeWidth="2" />
        <path d="M204 213H228" stroke="#3898B3" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M204 220H220" stroke="#A8D5E5" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function LiveHeartbeatPulse({ width = 120, height = 28 }) {
  return (
    <svg width={width} height={height} viewBox="0 0 120 28" fill="none" aria-hidden="true">
      <path
        d="M2 15H28L35 4L44 24L52 9L58 15H118"
        stroke="#3898B3"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-ecg-line"
      />
      <circle cx="114" cy="15" r="3.5" fill="#10B981" className="anim-pulse-dot" />
    </svg>
  );
}

export function DigitalHealthShield({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="anim-float-slow" aria-hidden="true">
      <path
        d="M24 4L40 10.5V22.5C40 32.8 33.1 41.8 24 44.5C14.9 41.8 8 32.8 8 22.5V10.5L24 4Z"
        fill="rgba(56,152,179,0.16)"
        stroke="#3898B3"
        strokeWidth="2.4"
      />
      <path d="M17.5 24.5L22 29L31 19.5" stroke="#2B829C" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
