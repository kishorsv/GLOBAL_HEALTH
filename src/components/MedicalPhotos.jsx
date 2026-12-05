import React, { useState } from 'react';

const FALLBACK_MEDICAL_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#D7EFF7"/><stop offset="100%" stop-color="#EAF4F8"/></linearGradient></defs><rect width="800" height="520" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#2B829C" font-family="sans-serif" font-size="22" font-weight="700">GLOBAL HEALTH Clinical Care</text></svg>`
  );

export const MEDICAL_PHOTOS = {
  heroConsultation:
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=960&q=80',
  clinicalCare:
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
  motherChild:
    'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80',
  malePatientAvatar:
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
  femalePatientAvatar:
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
  doctorAvatar:
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
};

export function MedicalPhotoFrame({ src, alt, height = 280, badge }) {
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
