import React, { useState, useEffect } from 'react';
import { X, User, Stethoscope, ShieldCheck, Mail, Lock, Sparkles } from 'lucide-react';
import { t } from '../data/translations';

export default function AuthModal({
  lang = 'en',
  isOpen,
  onClose,
  initialPortal = 'patient',
  initialMode = 'login',
  onLoginPatient,
  onRegisterPatient,
  onLoginDoctor,
  onRegisterDoctor,
}) {
  const [portal, setPortal] = useState(initialPortal); // 'patient' | 'doctor'
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [error, setError] = useState('');
  const [googlePrompt, setGooglePrompt] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPortal(initialPortal);
      setMode(initialMode);
      setError('');
      setGooglePrompt(false);
      setGooglePendingNewPatient(false);
    }
  }, [isOpen, initialPortal, initialMode]);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Patient Registration state
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pDob, setPDob] = useState('');
  const [pGender, setPGender] = useState('Male');
  const [pBlood, setPBlood] = useState('O+');
  const [pAbhaId, setPAbhaId] = useState('');
  const [pAddress, setPAddress] = useState('');
  const [pEmergency, setPEmergency] = useState('');
  const [pPassword, setPPassword] = useState('');

  // DPDP Rule 3 Unbundled Consents (always un-ticked by default)
  const [consentStore, setConsentStore] = useState(false);
  const [consentDoctor, setConsentDoctor] = useState(false);
  const [consentInsurance, setConsentInsurance] = useState(false);
  const [googlePendingNewPatient, setGooglePendingNewPatient] = useState(false);

  // Doctor Registration state
  const [dName, setDName] = useState('');
  const [dHospital, setDHospital] = useState('');
  const [dRole, setDRole] = useState('Doctor');
  const [dDept, setDDept] = useState('');
  const [dRegId, setDRegId] = useState('');
  const [dEmail, setDEmail] = useState('');
  const [dPassword, setDPassword] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (portal === 'patient') {
      const ok = onLoginPatient(loginIdentifier.trim(), loginPassword);
      if (!ok) setError('Invalid Patient ID / Email or password. Try GH-PAT-1001 / password123.');
    } else {
      const ok = onLoginDoctor(loginIdentifier.trim(), loginPassword);
      if (!ok) setError('Invalid Staff ID / Email or password. Try DOC-4421 / password123.');
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (portal === 'patient') {
      if (!pName || !pEmail || !pDob || !pPassword) {
        setError('Please complete all required patient fields.');
        return;
      }
      if (!consentStore) {
        setError('Please tick the required DPDP consent to store & organize your digital health records.');
        return;
      }
      onRegisterPatient({
        fullName: pName,
        email: pEmail,
        phone: pPhone || '+91 98000 00000',
        dob: pDob,
        gender: pGender,
        bloodGroup: pBlood,
        abhaId: pAbhaId.trim(),
        address: pAddress || 'Bengaluru, India',
        emergencyContact: pEmergency || 'Not specified',
        password: pPassword,
        consents: {
          storeRecords: consentStore,
          doctorTokenSharing: consentDoctor,
          insurancePacket: consentInsurance,
        },
      });
    } else {
      if (!dName || !dRegId || !dEmail || !dPassword) {
        setError('Please complete all required Hospital / Doctor fields.');
        return;
      }
      onRegisterDoctor({
        fullName: dName,
        hospitalName: dHospital || 'Global Health Partner Clinic',
        staffRole: dRole,
        department: dDept || 'General Medicine',
        registrationId: dRegId,
        email: dEmail,
        password: dPassword,
      });
    }
  };

  const handleGoogleContinue = () => {
    setGooglePrompt(true);
  };

  const confirmGoogleAccount = (preset) => {
    if (portal === 'patient') {
      if (preset === 'existing') {
        setGooglePrompt(false);
        onLoginPatient('GH-PAT-1001', 'password123');
      } else {
        setGooglePendingNewPatient(true);
      }
    } else {
      setGooglePrompt(false);
      if (preset === 'existing') {
        onLoginDoctor('DOC-4421', 'password123');
      } else {
        onRegisterDoctor({
          fullName: 'Dr. Arjun Mehta',
          hospitalName: 'CityCare Medical Institute',
          staffRole: 'Doctor',
          department: 'Internal Medicine',
          registrationId: 'IMC-78912',
          email: 'arjun.mehta@gmail.com',
          password: 'google-oauth-user',
        });
      }
    }
  };

  const completeGooglePatientRegistration = () => {
    if (!consentStore) {
      setError('Please tick the required DPDP consent to store & organize your digital health records.');
      return;
    }
    setGooglePrompt(false);
    setGooglePendingNewPatient(false);
    onRegisterPatient({
      fullName: 'Riya Kapoor',
      email: 'riya.kapoor@gmail.com',
      phone: '+91 98112 34098',
      dob: '1995-03-19',
      gender: 'Female',
      bloodGroup: 'B+',
      abhaId: pAbhaId.trim(),
      address: '24 MG Road, Bengaluru',
      emergencyContact: 'Sanjay Kapoor (+91 98112 34000)',
      password: 'google-oauth-user',
      consents: {
        storeRecords: consentStore,
        doctorTokenSharing: consentDoctor,
        insurancePacket: consentInsurance,
      },
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="glass-panel-solid modal-content"
        style={{ maxWidth: 560, padding: '28px 28px 24px', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid rgba(168,213,229,0.6)',
            background: 'rgba(255,255,255,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#64748B',
          }}
        >
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <span className="badge badge-aqua" style={{ marginBottom: 8 }}>
            <Sparkles size={13} /> {t(lang, 'globalHealthAccess')}
          </span>
          <h2 style={{ fontSize: '1.42rem', fontWeight: 800 }}>
            {mode === 'login' ? t(lang, 'signInTitle') : t(lang, 'registerTitle')}
          </h2>
        </div>

        {/* Smooth Liquid Toggle Switch */}
        <div className="liquid-toggle" style={{ marginBottom: 18 }}>
          <div className={`liquid-toggle-thumb ${portal === 'doctor' ? 'right' : ''}`} />
          <button
            type="button"
            className={`liquid-toggle-btn ${portal === 'patient' ? 'active' : ''}`}
            onClick={() => {
              setPortal('patient');
              setError('');
            }}
          >
            <User size={16} /> {t(lang, 'patientRole')}
          </button>
          <button
            type="button"
            className={`liquid-toggle-btn ${portal === 'doctor' ? 'active' : ''}`}
            onClick={() => {
              setPortal('doctor');
              setError('');
            }}
          >
            <Stethoscope size={16} /> {t(lang, 'doctorRole')}
          </button>
        </div>

        {/* Login vs Register Sub-tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={mode === 'login' ? 'btn-primary' : 'btn-glass'}
            style={{ flex: 1, padding: '8px 14px', fontSize: '0.86rem' }}
          >
            {t(lang, 'loginTab')}
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={mode === 'register' ? 'btn-primary' : 'btn-glass'}
            style={{ flex: 1, padding: '8px 14px', fontSize: '0.86rem' }}
          >
            {t(lang, 'registerTab')}
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 14,
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              color: '#BE123C',
              fontSize: '0.83rem',
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        {/* Simulated Google OAuth Chooser */}
        {googlePrompt ? (
          <div className="glass-subcard" style={{ padding: 18, marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>
              Continue with Google ({portal === 'patient' ? 'Patient' : 'Hospital / Doctor'})
            </div>
            <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: 12 }}>
              Choose a simulated Google account to complete sign-in:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {!googlePendingNewPatient ? (
                <>
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ justifyContent: 'flex-start' }}
                    onClick={() => confirmGoogleAccount('existing')}
                  >
                    <ShieldCheck size={16} color="#3898B3" />
                    {portal === 'patient'
                      ? 'Meera Nair (meera.nair@globalhealth.demo • Female + Child Health)'
                      : 'Dr. Kavya Rao (kavya.rao@astermetro.demo • DOC-4421)'}
                  </button>
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ justifyContent: 'flex-start' }}
                    onClick={() => confirmGoogleAccount('new')}
                  >
                    <User size={16} color="#3898B3" />
                    {portal === 'patient'
                      ? 'Register New Google Patient (Riya Kapoor • Female)'
                      : 'Register New Google Doctor (Dr. Arjun Mehta)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGooglePrompt(false)}
                    style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '0.8rem', cursor: 'pointer', marginTop: 4 }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: '0.8rem', color: '#1E293B', lineHeight: 1.45, background: 'rgba(234,244,248,0.8)', padding: 10, borderRadius: 12 }}>
                    <strong>DPDP Rule 3 Privacy Notice:</strong> We collect your Name, DOB, Gender, Blood Group, &amp; Health Records solely to maintain your HealthMemory vault in India (Mumbai Region). You may withdraw consent or contact our Grievance Officer anytime from Profile.
                  </div>
                  <input
                    className="glass-input"
                    placeholder="Optional 14-Digit ABHA ID (e.g. 91-XXXX-XXXX-XXXX)"
                    value={pAbhaId}
                    onChange={(e) => setPAbhaId(e.target.value)}
                  />
                  <label style={checkboxRowStyle}>
                    <input type="checkbox" checked={consentStore} onChange={(e) => setConsentStore(e.target.checked)} />
                    <span><strong>Required:</strong> Store &amp; organize my digital health records under my Unique ID.</span>
                  </label>
                  <label style={checkboxRowStyle}>
                    <input type="checkbox" checked={consentDoctor} onChange={(e) => setConsentDoctor(e.target.checked)} />
                    <span><strong>Optional:</strong> Allow time-limited token sharing with authorized doctors.</span>
                  </label>
                  <label style={checkboxRowStyle}>
                    <input type="checkbox" checked={consentInsurance} onChange={(e) => setConsentInsurance(e.target.checked)} />
                    <span><strong>Optional:</strong> Allow structured claim packet generation for health insurance.</span>
                  </label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={completeGooglePatientRegistration}>
                      Complete Google Registration
                    </button>
                    <button type="button" className="btn-glass" onClick={() => setGooglePendingNewPatient(false)}>
                      Back
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Continue with Google Button */}
            <button
              type="button"
              onClick={handleGoogleContinue}
              className="btn-glass"
              style={{ width: '100%', marginBottom: 14, padding: '10px 16px' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              {t(lang, 'continueGoogle')}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(168,213,229,0.5)' }} />
              <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'orDivider')}</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(168,213,229,0.5)' }} />
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div>
                  <label className="field-label">
                    {portal === 'patient' ? t(lang, 'healthIdOrEmail') : t(lang, 'staffIdOrEmail')}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color="#64748B" style={{ position: 'absolute', left: 13, top: 13 }} />
                    <input
                      className="glass-input"
                      style={{ paddingLeft: 38 }}
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder={portal === 'patient' ? 'GH-PAT-1001' : 'DOC-4421'}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">{t(lang, 'passwordLabel')}</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} color="#64748B" style={{ position: 'absolute', left: 13, top: 13 }} />
                    <input
                      type="password"
                      className="glass-input"
                      style={{ paddingLeft: 38 }}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: 4 }}>
                  {portal === 'patient' ? t(lang, 'signInPatientBtn') : t(lang, 'signInDoctorBtn')}
                </button>

                {/* Quick Demo Fill */}
                <div className="glass-subcard" style={{ padding: 12, marginTop: 4 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: 8 }}>
                    {t(lang, 'quickDemoTitle')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {portal === 'patient' ? (
                      <>
                        <button
                          type="button"
                          className="btn-glass"
                          style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                          onClick={() => {
                            setLoginIdentifier('GH-PAT-1001');
                            setLoginPassword('password123');
                          }}
                        >
                          GH-PAT-1001 (Female + Child 0–5)
                        </button>
                        <button
                          type="button"
                          className="btn-glass"
                          style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                          onClick={() => {
                            setLoginIdentifier('GH-PAT-1002');
                            setLoginPassword('password123');
                          }}
                        >
                          GH-PAT-1002 (Male)
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                        onClick={() => {
                          setLoginIdentifier('DOC-4421');
                          setLoginPassword('password123');
                        }}
                      >
                        DOC-4421 (Dr. Kavya Rao)
                      </button>
                    )}
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {portal === 'patient' ? (
                  <>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">{t(lang, 'fullName')} *</label>
                        <input className="glass-input" value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Priya Verma" required />
                      </div>
                      <div>
                        <label className="field-label">{t(lang, 'email')} *</label>
                        <input type="email" className="glass-input" value={pEmail} onChange={(e) => setPEmail(e.target.value)} placeholder="priya@example.com" required />
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">{t(lang, 'phone')}</label>
                        <input className="glass-input" value={pPhone} onChange={(e) => setPPhone(e.target.value)} placeholder="+91 98..." />
                      </div>
                      <div>
                        <label className="field-label">{t(lang, 'dob')} *</label>
                        <input type="date" className="glass-input" value={pDob} onChange={(e) => setPDob(e.target.value)} required />
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">{t(lang, 'gender')} *</label>
                        <select className="glass-select" value={pGender} onChange={(e) => setPGender(e.target.value)}>
                          <option value="Male">{t(lang, 'male')}</option>
                          <option value="Female">{t(lang, 'female')}</option>
                          <option value="Other">{t(lang, 'other')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="field-label">{t(lang, 'bloodGroup')}</label>
                        <select className="glass-select" value={pBlood} onChange={(e) => setPBlood(e.target.value)}>
                          {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">{t(lang, 'address')}</label>
                        <input className="glass-input" value={pAddress} onChange={(e) => setPAddress(e.target.value)} placeholder="Bengaluru" />
                      </div>
                      <div>
                        <label className="field-label">{t(lang, 'emergencyContact')}</label>
                        <input className="glass-input" value={pEmergency} onChange={(e) => setPEmergency(e.target.value)} placeholder="+91..." />
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">{t(lang, 'abhaOptional')}</label>
                        <input className="glass-input" value={pAbhaId} onChange={(e) => setPAbhaId(e.target.value)} placeholder="91-4821-7734-1001" />
                      </div>
                      <div>
                        <label className="field-label">{t(lang, 'passwordLabel')} *</label>
                        <input type="password" className="glass-input" value={pPassword} onChange={(e) => setPPassword(e.target.value)} placeholder="••••••••" required />
                      </div>
                    </div>

                    {/* DPDP Rule 3 Privacy Notice & Separate Un-Ticked Consents */}
                    <div className="glass-subcard" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: '0.76rem', color: '#1E293B', lineHeight: 1.45 }}>
                        <strong>{t(lang, 'dpdpNoticeTitle')}</strong> {t(lang, 'dpdpNoticeBody')}
                      </div>
                      <label style={checkboxRowStyle}>
                        <input type="checkbox" checked={consentStore} onChange={(e) => setConsentStore(e.target.checked)} />
                        <span>{t(lang, 'consentRequired')}</span>
                      </label>
                      <label style={checkboxRowStyle}>
                        <input type="checkbox" checked={consentDoctor} onChange={(e) => setConsentDoctor(e.target.checked)} />
                        <span>{t(lang, 'consentDoctor')}</span>
                      </label>
                      <label style={checkboxRowStyle}>
                        <input type="checkbox" checked={consentInsurance} onChange={(e) => setConsentInsurance(e.target.checked)} />
                        <span>{t(lang, 'consentInsurance')}</span>
                      </label>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#2B829C', fontWeight: 600 }}>
                      {t(lang, 'autoIdNote')}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">Full Name *</label>
                        <input className="glass-input" value={dName} onChange={(e) => setDName(e.target.value)} placeholder="Dr. / Staff Name" required />
                      </div>
                      <div>
                        <label className="field-label">Hospital / Clinic Name</label>
                        <input className="glass-input" value={dHospital} onChange={(e) => setDHospital(e.target.value)} placeholder="Hospital Name" />
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">Role *</label>
                        <select className="glass-select" value={dRole} onChange={(e) => setDRole(e.target.value)}>
                          <option value="Doctor">Doctor</option>
                          <option value="Care Coordinator">Care Coordinator</option>
                          <option value="Lab Technician">Lab Technician</option>
                        </select>
                      </div>
                      <div>
                        <label className="field-label">Department</label>
                        <input className="glass-input" value={dDept} onChange={(e) => setDDept(e.target.value)} placeholder="e.g. Cardiology" />
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 10 }}>
                      <div>
                        <label className="field-label">Medical / Facility Reg ID *</label>
                        <input className="glass-input" value={dRegId} onChange={(e) => setDRegId(e.target.value)} placeholder="e.g. KMC-90211" required />
                      </div>
                      <div>
                        <label className="field-label">Email *</label>
                        <input type="email" className="glass-input" value={dEmail} onChange={(e) => setDEmail(e.target.value)} placeholder="staff@hospital.org" required />
                      </div>
                    </div>
                    <div>
                      <label className="field-label">Password *</label>
                      <input type="password" className="glass-input" value={dPassword} onChange={(e) => setDPassword(e.target.value)} placeholder="Create password" required />
                    </div>
                  </>
                )}

                <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                  {t(lang, 'completeRegBtn')}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const checkboxRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  fontSize: '0.78rem',
  color: '#1E293B',
  cursor: 'pointer',
  lineHeight: 1.4,
};
