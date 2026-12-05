import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  QrCode,
  Activity,
  Sparkles,
  ArrowRight,
  Globe,
  FileCheck2,
  Menu,
  X,
  Stethoscope,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { MedicalPhotoFrame, AutoSlideShowcase, MEDICAL_PHOTOS } from './MedicalPhotos';
import { LANGUAGES, t } from '../data/translations';

export default function LandingPage({
  lang,
  setLang,
  onOpenAuth,
  onQuickDemoLogin,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const features = [
    {
      icon: FileText,
      title: t(lang, 'feat1Title'),
      line: t(lang, 'feat1Line'),
      badge: t(lang, 'feat1Badge'),
    },
    {
      icon: ShieldCheck,
      title: t(lang, 'feat2Title'),
      line: t(lang, 'feat2Line'),
      badge: t(lang, 'feat2Badge'),
    },
    {
      icon: QrCode,
      title: t(lang, 'feat3Title'),
      line: t(lang, 'feat3Line'),
      badge: t(lang, 'feat3Badge'),
    },
    {
      icon: FileCheck2,
      title: t(lang, 'feat4Title'),
      line: t(lang, 'feat4Line'),
      badge: t(lang, 'feat4Badge'),
    },
  ];

  return (
    <div style={{ paddingBottom: 90 }}>
      {/* Floating Liquid-Glass Top Bar */}
      <header style={{ position: 'sticky', top: 14, zIndex: 40, padding: '0 14px', marginTop: 14 }}>
        <div
          className="glass-nav container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            gap: 12,
          }}
        >
          <BrandLogo />

          {/* Desktop Navigation */}
          <nav className="hide-mobile-tablet" style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <a href="#overview" style={navLinkStyle}>{t(lang, 'navOverview')}</a>
            <a href="#how-it-works" style={navLinkStyle}>{t(lang, 'navHowItWorks')}</a>
            <a href="#careloop-insurance" style={navLinkStyle}>{t(lang, 'navCareLoopInsurance')}</a>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hide-mobile-tablet" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Globe size={15} color="#3898B3" style={{ position: 'absolute', left: 11, pointerEvents: 'none' }} />
              <select
                aria-label="Language Selector"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="glass-select"
                style={{
                  padding: '8px 14px 8px 32px',
                  borderRadius: 9999,
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  width: 'auto',
                  cursor: 'pointer',
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenAuth('patient', 'login')}
              style={{ padding: '9px 18px', fontSize: '0.86rem' }}
            >
              {t(lang, 'loginRegister')}
            </button>
          </div>

          {/* Mobile / Tablet Hamburger Button */}
          <button
            type="button"
            aria-label="Open navigation menu"
            className="btn-glass show-mobile-tablet"
            onClick={() => setDrawerOpen(true)}
            style={{ padding: '8px 12px', minHeight: 44 }}
          >
            <Menu size={20} color="#2B829C" />
          </button>
        </div>
      </header>

      {/* Collapsible Mobile / Tablet Navigation Drawer */}
      {drawerOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <BrandLogo compact />
              <button
                type="button"
                aria-label="Close navigation menu"
                className="btn-glass"
                style={{ padding: 8, minHeight: 40 }}
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              <a href="#overview" onClick={() => setDrawerOpen(false)} className="btn-glass" style={{ justifyContent: 'flex-start' }}>
                {t(lang, 'navOverview')}
              </a>
              <a href="#how-it-works" onClick={() => setDrawerOpen(false)} className="btn-glass" style={{ justifyContent: 'flex-start' }}>
                {t(lang, 'navHowItWorks')}
              </a>
              <a href="#careloop-insurance" onClick={() => setDrawerOpen(false)} className="btn-glass" style={{ justifyContent: 'flex-start' }}>
                {t(lang, 'navCareLoopInsurance')}
              </a>
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="field-label">Language</label>
              <select value={lang} onChange={(e) => setLang(e.target.value)} className="glass-select">
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.native})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => {
                setDrawerOpen(false);
                onOpenAuth('patient', 'login');
              }}
            >
              {t(lang, 'loginRegister')}
            </button>

            <button
              type="button"
              className="btn-glass"
              style={{ width: '100%' }}
              onClick={() => {
                setDrawerOpen(false);
                onQuickDemoLogin('GH-PAT-1001');
              }}
            >
              <Activity size={16} color="#3898B3" />
              {t(lang, 'previewDemo')}
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <section id="overview" className="container" style={{ marginTop: 26 }}>
        <div
          className="glass-panel-solid"
          style={{
            padding: 'clamp(22px, 4vw, 44px)',
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.88) 0%, rgba(232,245,250,0.82) 55%, rgba(212,237,246,0.78) 100%)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 28,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                <span className="badge badge-aqua">
                  <Sparkles size={13} /> {t(lang, 'heroBadge')}
                </span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(1.75rem, 3.4vw, 2.7rem)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: '#1E293B',
                  marginBottom: 14,
                }}
              >
                {t(lang, 'heroTitle')}
              </h1>

              <p
                style={{
                  fontSize: '0.98rem',
                  lineHeight: 1.55,
                  color: '#64748B',
                  marginBottom: 22,
                  maxWidth: 460,
                }}
              >
                {t(lang, 'heroSubtitle')}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onOpenAuth('patient', 'register')}
                >
                  {t(lang, 'getStarted')} <ArrowRight size={17} />
                </button>
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() => onQuickDemoLogin('GH-PAT-1001')}
                >
                  <Activity size={16} color="#3898B3" />
                  {t(lang, 'demoPatientBtn')}
                </button>
              </div>
            </div>

            {/* Realistic Doctor-Patient Consultation Photography */}
            <MedicalPhotoFrame
              src={MEDICAL_PHOTOS.heroConsultation}
              alt="Doctor consulting patient with digital health records"
              height={300}
              badge={t(lang, 'dataLocalized')}
            />
          </div>
        </div>
      </section>

      {/* 4 Visual Feature Cards */}
      <section className="container" style={{ marginTop: 24 }}>
        <div className="grid-4">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.badge} className="glass-card glass-card-hover" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 6, flexWrap: 'wrap' }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: 'rgba(56, 152, 179, 0.14)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#2B829C',
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <span className="badge badge-aqua">{item.badge}</span>
                </div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 6 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#64748B', lineHeight: 1.45 }}>
                  {item.line}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container" style={{ marginTop: 28 }}>
        <div className="glass-card" style={{ padding: '26px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t(lang, 'howItWorksTitle')}</h2>
              <p style={{ color: '#64748B', fontSize: '0.86rem' }}>{t(lang, 'howItWorksSub')}</p>
            </div>
            <button type="button" className="btn-glass" onClick={() => onOpenAuth('doctor', 'login')}>
              <Stethoscope size={16} color="#3898B3" /> {t(lang, 'doctorPortalBtn')}
            </button>
          </div>

          <div className="grid-3">
            {[
              { step: '01', title: t(lang, 'step01Title'), line: t(lang, 'step01Line') },
              { step: '02', title: t(lang, 'step02Title'), line: t(lang, 'step02Line') },
              { step: '03', title: t(lang, 'step03Title'), line: t(lang, 'step03Line') },
            ].map((s) => (
              <div key={s.step} className="glass-subcard" style={{ padding: 18 }}>
                <span className="badge badge-aqua" style={{ marginBottom: 8 }}>STEP {s.step}</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>{s.title}</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748B' }}>{s.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CareLoop & Insurance Quick Previews with Realistic Medical Photography */}
      <section id="careloop-insurance" className="container" style={{ marginTop: 24 }}>
        <div className="grid-2">
          <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AutoSlideShowcase
              height={220}
              intervalMs={2600}
              slides={[
                {
                  type: 'photo',
                  src: MEDICAL_PHOTOS.clinicalCare,
                  alt: 'Indian doctor monitoring follow-ups',
                  objectPosition: 'center 12%',
                  caption: 'CareGap Radar • Live Follow-Up Guard',
                },
                {
                  type: 'card',
                  badge: 'CareLoop Closure Engine',
                  badgeClass: 'badge-amber',
                  title: 'Automated +48h Silence Detection',
                  subtitle: 'Alerts both patient & hospital team immediately when a lab test or referral due date passes.',
                  pills: ['2D Echo Tracking', 'HbA1c Reminder', 'Zero Dropped Tests'],
                },
                {
                  type: 'card',
                  badge: 'Zero-Integration Lab QR',
                  badgeClass: 'badge-aqua',
                  title: '1-Scan External Lab Upload',
                  subtitle: 'Any neighborhood diagnostic center scans the single-use QR token to upload results directly.',
                  pills: ['QR-GH-1001', 'No EHR Needed', 'Instant Sync'],
                },
              ]}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <span className="badge badge-amber" style={{ marginBottom: 6 }}>CareGap Radar</span>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{t(lang, 'careGapTitle')}</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748B', marginTop: 2 }}>{t(lang, 'careGapLine')}</p>
              </div>
              <button type="button" className="btn-glass" onClick={() => onQuickDemoLogin('GH-PAT-1001')}>
                {t(lang, 'trySimulator')} <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AutoSlideShowcase
              height={220}
              intervalMs={3000}
              slides={[
                {
                  type: 'photo',
                  src: MEDICAL_PHOTOS.motherChild,
                  alt: 'Indian patient consultation and family care',
                  objectPosition: 'center 20%',
                  caption: 'Indian Family & Pediatric Vault',
                },
                {
                  type: 'card',
                  badge: 'DPDP Sec. 9 Minor Shield',
                  badgeClass: 'badge-emerald',
                  title: 'Child Health Vault (Ages 0–5)',
                  subtitle: 'Dedicated vaccination schedules, growth checkups, and pediatric prescriptions for mothers.',
                  pills: ['Zero Tracking', 'Vaccines & Boosters', 'Allergy Alerts'],
                },
                {
                  type: 'card',
                  badge: 'NHCX & FHIR R4 Ready',
                  badgeClass: 'badge-aqua',
                  title: '1-Click Structured Claim Packet',
                  subtitle: 'Compiles Staff-Verified reports, exact dosages, and timelines into an insurance-ready bundle.',
                  pills: ['JSON Packet', 'FHIR Claim Bundle', '100% Ready'],
                },
              ]}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <span className="badge badge-emerald" style={{ marginBottom: 6 }}>Ages 0–5 &amp; NHCX</span>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{t(lang, 'motherChildTitle')}</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748B', marginTop: 2 }}>{t(lang, 'motherChildLine')}</p>
              </div>
              <button type="button" className="btn-glass" onClick={() => onQuickDemoLogin('GH-PAT-1002')}>
                {t(lang, 'previewMotherDemo')} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="container" style={{ marginTop: 28, textAlign: 'center', fontSize: '0.78rem', color: '#64748B' }}>
        {t(lang, 'footerCredit')}
      </footer>
    </div>
  );
}

const navLinkStyle = {
  textDecoration: 'none',
  color: '#1E293B',
  fontWeight: 600,
  fontSize: '0.88rem',
};
