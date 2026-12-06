import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import PatientDashboard from './components/PatientDashboard';
import DoctorPortal from './components/DoctorPortal';
import FloatingChatAssistant from './components/FloatingChatAssistant';
import { INITIAL_PATIENTS, INITIAL_DOCTORS, evaluateCareLoopStatus } from './data/demoData';

const PATIENTS_STORAGE_KEY = 'global_health_patients_v3';
const DOCTORS_STORAGE_KEY = 'global_health_doctors_v3';

export default function App() {
  const [lang, setLang] = useState('en');
  const [patients, setPatients] = useState(() => {
    try {
      const saved = localStorage.getItem(PATIENTS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
    } catch {
      return INITIAL_PATIENTS;
    }
  });
  const [doctors, setDoctors] = useState(() => {
    try {
      const saved = localStorage.getItem(DOCTORS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_DOCTORS;
    } catch {
      return INITIAL_DOCTORS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // ignore storage quota errors
    }
  }, [patients]);

  useEffect(() => {
    try {
      localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(doctors));
    } catch {
      // ignore storage quota errors
    }
  }, [doctors]);

  // Real-Time CareLoop Closure Engine: auto-detect overdue deadlines & log CareGap Radar alerts
  useEffect(() => {
    const checkDeadlines = () => {
      const now = Date.now();
      setPatients((prev) => {
        let changed = false;
        const next = prev.map((p) => {
          const newAlerts = [];
          const updatedLoops = (p.careLoops || []).map((c) => {
            if (c.status === 'completed') return c;
            const ev = evaluateCareLoopStatus(c, now);
            if (ev.effectiveStatus === 'overdue' && !c.overdueLogged) {
              changed = true;
              newAlerts.push({
                id: `AUD-${Date.now()}-${Math.floor(Math.random() * 999)}`,
                timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                actor: 'CareGap Radar Engine (Real-Time)',
                scope: `CareLoop "${c.title}" passed deadline (${c.dueDate}${c.dueTime ? ' ' + c.dueTime : ''}) — marked Overdue`,
                method: 'Real-Time Deadline Monitor',
              });
              return { ...c, status: 'overdue', overdueLogged: true };
            }
            return c;
          });
          if (newAlerts.length > 0) {
            return {
              ...p,
              careLoops: updatedLoops,
              auditLog: [...newAlerts, ...(p.auditLog || [])],
            };
          }
          return p;
        });
        return changed ? next : prev;
      });
    };
    checkDeadlines();
    const timer = setInterval(checkDeadlines, 5000);
    return () => clearInterval(timer);
  }, []);

  // Auth state: null when on public landing page
  const [session, setSession] = useState(null); // { role: 'patient' | 'doctor', id: string }
  const [doctorUnlockedPatientId, setDoctorUnlockedPatientId] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, portal: 'patient', mode: 'login' });

  const doctorUnlockedPatient =
    session?.role === 'doctor' && doctorUnlockedPatientId
      ? patients.find((p) => p.id === doctorUnlockedPatientId) || null
      : null;

  const currentPatient =
    session?.role === 'patient'
      ? patients.find((p) => p.id === session.id) || null
      : null;

  const currentDoctor =
    session?.role === 'doctor'
      ? doctors.find((d) => d.id === session.id) || null
      : null;

  const handleOpenAuth = (portal = 'patient', mode = 'login') => {
    setAuthModal({ open: true, portal, mode });
  };

  const handleLoginPatient = (identifier, password) => {
    const found = patients.find(
      (p) =>
        (p.id.toLowerCase() === identifier.toLowerCase() ||
          p.email.toLowerCase() === identifier.toLowerCase()) &&
        p.password === password
    );
    if (!found) return false;
    setSession({ role: 'patient', id: found.id });
    setAuthModal((prev) => ({ ...prev, open: false }));
    return true;
  };

  const handleRegisterPatient = (data) => {
    const nextNum = 1001 + patients.length;
    const newId = `GH-PAT-${nextNum}`;
    const newPatient = {
      id: newId,
      role: 'patient',
      ...data,
      photoUrl: '',
      consentToken: `TOK-${Math.floor(1000 + Math.random() * 8999)}`,
      tokenExpiresAt: Date.now() + 30 * 60 * 1000,
      consents: data.consents || {
        storeRecords: true,
        doctorTokenSharing: false,
        insurancePacket: false,
      },
      auditLog: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
          actor: `${newId} (Patient Self)`,
          scope: 'Account created with DPDP Rule 3 explicit consents',
          method: 'Registration',
        },
      ],
      insuranceProvider: 'StarCare Health Shield',
      policyNumber: `SCH-${Math.floor(1000 + Math.random() * 8999)}-4088`,
      records: [],
      medicines: [],
      careLoops: [],
      children: [],
    };
    setPatients((prev) => [...prev, newPatient]);
    setSession({ role: 'patient', id: newId });
    setAuthModal((prev) => ({ ...prev, open: false }));
  };

  const handleLoginDoctor = (identifier, password) => {
    const found = doctors.find(
      (d) =>
        (d.id.toLowerCase() === identifier.toLowerCase() ||
          d.email.toLowerCase() === identifier.toLowerCase() ||
          d.registrationId.toLowerCase() === identifier.toLowerCase()) &&
        d.password === password
    );
    if (!found) return false;
    setSession({ role: 'doctor', id: found.id });
    setAuthModal((prev) => ({ ...prev, open: false }));
    return true;
  };

  const handleRegisterDoctor = (data) => {
    const newId = `DOC-${Math.floor(4500 + Math.random() * 5000)}`;
    const newDoc = {
      id: newId,
      role: 'doctor',
      ...data,
      photoUrl: '',
    };
    setDoctors((prev) => [...prev, newDoc]);
    setSession({ role: 'doctor', id: newId });
    setAuthModal((prev) => ({ ...prev, open: false }));
  };

  const handleQuickDemoLogin = (patientId) => {
    setSession({ role: 'patient', id: patientId });
  };

  const updatePatientById = (patientId, updater) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? updater(p) : p))
    );
  };

  return (
    <>
      {/* Ambient Liquid Blobs */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="liquid-blob blob-1" />
        <div className="liquid-blob blob-2" />
        <div className="liquid-blob blob-3" />
      </div>

      <div className="app-shell">
        {!session && (
          <LandingPage
            lang={lang}
            setLang={setLang}
            onOpenAuth={handleOpenAuth}
            onQuickDemoLogin={handleQuickDemoLogin}
            demoPatient={patients[0]}
          />
        )}

        {session?.role === 'patient' && currentPatient && (
          <PatientDashboard
            lang={lang}
            setLang={setLang}
            patient={currentPatient}
            onUpdatePatient={(updated) =>
              updatePatientById(currentPatient.id, () => updated)
            }
            onLogout={() => setSession(null)}
            onAddRecord={(rec, extractedMed, extractedCareLoop) =>
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                records: [rec, ...p.records],
                medicines: extractedMed ? [extractedMed, ...p.medicines] : p.medicines,
                careLoops: extractedCareLoop ? [extractedCareLoop, ...p.careLoops] : p.careLoops,
              }))
            }
            onAddMedicine={(med) =>
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                medicines: [med, ...p.medicines],
              }))
            }
            onToggleMedicineStatus={(medId) =>
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                medicines: p.medicines.map((m) =>
                  m.id === medId ? { ...m, status: 'past', endDate: new Date().toISOString().slice(0, 10) } : m
                ),
              }))
            }
            onCompleteCareLoopViaQR={(loopId, resultNote) =>
              updatePatientById(currentPatient.id, (p) => {
                const target = p.careLoops.find((c) => c.id === loopId);
                const newRec = target
                  ? {
                      id: `REC-${Math.floor(100 + Math.random() * 899)}`,
                      date: new Date().toISOString().slice(0, 10),
                      title: `${target.title} (Lab QR Result)`,
                      facility: 'External Lab via QR Handshake',
                      doctor: target.orderedBy,
                      category: 'Lab Report',
                      status: 'verified',
                      summary: resultNote,
                      findings: [`Closed via ${target.qrToken}`],
                      followUpDate: '',
                      attachedFile: `${target.qrToken.toLowerCase()}.pdf`,
                    }
                  : null;
                return {
                  ...p,
                  careLoops: p.careLoops.map((c) =>
                    c.id === loopId
                      ? { ...c, status: 'completed', completedDate: new Date().toISOString().slice(0, 10) }
                      : c
                  ),
                  records: newRec ? [newRec, ...p.records] : p.records,
                };
              })
            }
            onUpdateChildren={(updatedChildren) =>
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                children: updatedChildren,
              }))
            }
            onGenerate30MinToken={() => {
              const freshToken = `TOK-${Math.floor(1000 + Math.random() * 8999)}`;
              const expiresAt = Date.now() + 30 * 60 * 1000;
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                consentToken: freshToken,
                tokenExpiresAt: expiresAt,
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${currentPatient.id} (Patient Self)`,
                    scope: `Generated 30-Min Doctor Access Token (${freshToken})`,
                    method: 'DPDP Time-Limited Token',
                  },
                  ...(p.auditLog || []),
                ],
              }));
            }}
            onRevokeToken={() => {
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                consentToken: null,
                tokenExpiresAt: null,
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${currentPatient.id} (Patient Self)`,
                    scope: 'Revoked active Doctor Access Token',
                    method: 'DPDP Consent Revocation',
                  },
                  ...(p.auditLog || []),
                ],
              }));
            }}
            onVerifyRecord={(recId) =>
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                records: p.records.map((r) =>
                  r.id === recId ? { ...r, status: 'verified' } : r
                ),
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${currentPatient.id} / Staff Verification`,
                    scope: `Verified & Approved report ${recId} (CDSCO/NMC workflow)`,
                    method: 'Human Verification',
                  },
                  ...(p.auditLog || []),
                ],
              }))
            }
            onVerifyMedicine={(medId) =>
              updatePatientById(currentPatient.id, (p) => ({
                ...p,
                medicines: p.medicines.map((m) =>
                  m.id === medId ? { ...m, verificationStatus: 'verified' } : m
                ),
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${currentPatient.id} / Staff Verification`,
                    scope: `Verified & Approved medication dosage ${medId} (CDSCO/NMC workflow)`,
                    method: 'Human Verification',
                  },
                  ...(p.auditLog || []),
                ],
              }))
            }
          />
        )}

        {session?.role === 'doctor' && currentDoctor && (
          <DoctorPortal
            lang={lang}
            setLang={setLang}
            doctor={currentDoctor}
            patients={patients}
            onActivePatientChange={(pid) => setDoctorUnlockedPatientId(pid)}
            onLogout={() => {
              setDoctorUnlockedPatientId(null);
              setSession(null);
            }}
            onAddCareLoopToPatient={(patientId, newLoop) =>
              updatePatientById(patientId, (p) => ({
                ...p,
                careLoops: [newLoop, ...p.careLoops],
              }))
            }
            onResolveCareGap={(patientId, loopId) =>
              updatePatientById(patientId, (p) => ({
                ...p,
                careLoops: p.careLoops.map((c) =>
                  c.id === loopId ? { ...c, status: 'completed' } : c
                ),
              }))
            }
            onLogAuditAccess={(patientId, entry) =>
              updatePatientById(patientId, (p) => ({
                ...p,
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    ...entry,
                  },
                  ...(p.auditLog || []),
                ],
              }))
            }
            onVerifyRecordForPatient={(patientId, recId, docId) =>
              updatePatientById(patientId, (p) => ({
                ...p,
                records: p.records.map((r) =>
                  r.id === recId ? { ...r, status: 'verified' } : r
                ),
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${docId} (Clinical Staff)`,
                    scope: `Staff Verified & Approved report ${recId}`,
                    method: 'CDSCO/NMC Verification',
                  },
                  ...(p.auditLog || []),
                ],
              }))
            }
            onAddClinicalNote={(patientId, noteRecord, docId) =>
              updatePatientById(patientId, (p) => ({
                ...p,
                records: [noteRecord, ...p.records],
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${docId} (Clinical Staff)`,
                    scope: `Added Clinical Note: ${noteRecord.title}`,
                    method: 'Doctor Portal Sync',
                  },
                  ...(p.auditLog || []),
                ],
              }))
            }
            onPrescribeMedicine={(patientId, med, docId) =>
              updatePatientById(patientId, (p) => ({
                ...p,
                medicines: [med, ...p.medicines],
                auditLog: [
                  {
                    id: `AUD-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
                    actor: `${docId} (Clinical Staff)`,
                    scope: `Prescribed ${med.name} (${med.dosage})`,
                    method: 'Doctor Portal Sync',
                  },
                  ...(p.auditLog || []),
                ],
              }))
            }
          />
        )}

        <AuthModal
          lang={lang}
          isOpen={authModal.open}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          initialPortal={authModal.portal}
          initialMode={authModal.mode}
          onLoginPatient={handleLoginPatient}
          onRegisterPatient={handleRegisterPatient}
          onLoginDoctor={handleLoginDoctor}
          onRegisterDoctor={handleRegisterDoctor}
        />

        <FloatingChatAssistant
          lang={lang}
          currentUser={currentPatient || currentDoctor}
          userRole={session?.role || null}
          unlockedPatient={doctorUnlockedPatient}
        />
      </div>
    </>
  );
}
