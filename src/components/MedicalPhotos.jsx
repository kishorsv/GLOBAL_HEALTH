import React, { useState, useEffect } from 'react';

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

export function AutoSlideShowcase({ slides, height = 220, intervalMs = 2800 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!slides || slides.length <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [slides, intervalMs]);

  return (
    <div
      className="glass-subcard"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 22,
        height,
        border: '1px solid rgba(255, 255, 255, 0.92)',
        boxShadow: '0 14px 34px -10px rgba(43, 130, 156, 0.2)',
      }}
    >
      <div
        style={{
          display: 'flex',
          height: '100%',
          transform: `translateX(-${index * 100}%)`,
          transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {slides.map((slide, i) => (
          <div key={i} style={{ minWidth: '100%', height: '100%', position: 'relative' }}>
            {slide.type === 'photo' ? (
              <>
                <img
                  src={slide.src}
                  alt={slide.alt || 'Healthcare view'}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: slide.objectPosition || 'center 18%',
                    display: 'block',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(234,244,248,0.05) 0%, rgba(30,41,59,0.28) 100%)',
                    pointerEvents: 'none',
                  }}
                />
                {slide.caption && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 24,
                      left: 12,
                      padding: '5px 12px',
                      borderRadius: 9999,
                      background: 'rgba(255, 255, 255, 0.9)',
                      backdropFilter: 'blur(10px)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#1E293B',
                    }}
                  >
                    {slide.caption}
                  </div>
                )}
              </>
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '18px 20px',
                  background: slide.bg || 'linear-gradient(135deg, #E8F5FA 0%, #FFFFFF 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <span className={`badge ${slide.badgeClass || 'badge-aqua'}`} style={{ alignSelf: 'flex-start' }}>
                  {slide.badge}
                </span>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1E293B' }}>
                  {slide.title}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#475569', lineHeight: 1.45 }}>
                  {slide.subtitle}
                </div>
                {slide.pills && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {slide.pills.map((p, idx) => (
                      <span
                        key={idx}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 9999,
                          background: 'rgba(255,255,255,0.85)',
                          border: '1px solid rgba(168,213,229,0.7)',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          color: '#2B829C',
                        }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Subtle Slide Indicator Dots */}
      <div
        style={{
          position: 'absolute',
          bottom: 8,
          right: 12,
          display: 'flex',
          gap: 5,
        }}
      >
        {slides.map((_, i) => (
          <span
            key={i}
            style={{
              width: i === index ? 18 : 7,
              height: 7,
              borderRadius: 9999,
              background: i === index ? '#2B829C' : 'rgba(255, 255, 255, 0.78)',
              border: '1px solid rgba(43, 130, 156, 0.35)',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>
    </div>
  );
}
