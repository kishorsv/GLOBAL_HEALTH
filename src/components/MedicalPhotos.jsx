import React, { useState } from 'react';

const FALLBACK_MEDICAL_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#D7EFF7"/><stop offset="100%" stop-color="#EAF4F8"/></linearGradient></defs><rect width="800" height="520" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#2B829C" font-family="sans-serif" font-size="22" font-weight="700">GLOBAL HEALTH Clinical Care</text></svg>`
  );

export const MEDICAL_PHOTOS = {
  heroConsultation: '/images/hero-indian-doctor.jpg',
  clinicalCare: '/images/indian-doctor-avatar.jpg',
  motherChild: '/images/hero-indian-doctor.jpg',
  malePatientAvatar: '',
  femalePatientAvatar: '',
  doctorAvatar: '/images/indian-doctor-avatar.jpg',
};

export function MedicalPhotoFrame({ src, alt, height = 280, badge, objectPosition = 'center 20%' }) {
  const [imgSrc, setImgSrc] = useState(src);

  return (
    <div
      className="glass-subcard"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 24,
        height,
        border: '1px solid rgba(255, 255, 255, 0.92)',
        boxShadow: '0 14px 34px -10px rgba(43, 130, 156, 0.2)',
      }}
    >
      <img
        src={imgSrc}
        alt={alt}
        onError={() => setImgSrc(FALLBACK_MEDICAL_SVG)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
          display: 'block',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(234,244,248,0.06) 0%, rgba(30,41,59,0.22) 100%)',
          pointerEvents: 'none',
        }}
      />
      {badge && (
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            left: 12,
            padding: '6px 12px',
            borderRadius: 9999,
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(12px)',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: '#1E293B',
            border: '1px solid rgba(255,255,255,0.95)',
          }}
        >
          {badge}
        </div>
      )}
    </div>
  );
}
