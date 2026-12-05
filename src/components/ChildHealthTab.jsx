import React, { useState } from 'react';
import { Baby, Plus, Syringe, Stethoscope, Pill, AlertCircle, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { calculateAge, calculateChildAgeText } from '../data/demoData';
import { t } from '../data/translations';

export default function ChildHealthTab({ lang = 'en', patient, onUpdateChildren }) {
  const children = patient.children || [];
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || null);
  const [showAddChild, setShowAddChild] = useState(false);

  // Add child form
  const [cName, setCName] = useState('');
  const [cDob, setCDob] = useState('');
  const [cBlood, setCBlood] = useState('A+');
  const [cBirthNotes, setCBirthNotes] = useState('');
  const [cAllergies, setCAllergies] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [ageError, setAgeError] = useState('');

  // Quick entry states for selected child
  const [vacName, setVacName] = useState('');
  const [vacDate, setVacDate] = useState('');
  const [checkDoc, setCheckDoc] = useState('');
  const [checkNotes, setCheckNotes] = useState('');
  const [rxDrug, setRxDrug] = useState('');
  const [rxDosage, setRxDosage] = useState('');

  const activeChild = children.find((c) => c.id === selectedChildId) || children[0] || null;

  const handleAddChild = (e) => {
    e.preventDefault();
    setAgeError('');
    const yrs = calculateAge(cDob);
    if (yrs > 5) {
      setAgeError('This module only supports children aged 0–5 years.');
      return;
    }
    if (!guardianConsent) {
      setAgeError('Verifiable Parental / Legal Guardian Consent (DPDP Sec. 9) is required.');
      return;
    }
    const newChild = {
      id: `CHD-${Math.floor(100 + Math.random() * 899)}`,
      name: cName.trim(),
      dob: cDob,
      bloodGroup: cBlood,
      birthNotes: cBirthNotes.trim() || 'Normal pediatric record',
      allergies: cAllergies.trim() || 'None known',
      vaccinations: [],
      checkups: [],
      prescriptions: [],
    };
    const updated = [...children, newChild];
    onUpdateChildren(updated);
    setSelectedChildId(newChild.id);
    setShowAddChild(false);
    setCName('');
    setCDob('');
    setCBirthNotes('');
    setCAllergies('');
    setGuardianConsent(false);
  };

  const updateActiveChild = (patchFn) => {
    if (!activeChild) return;
    const updated = children.map((c) => (c.id === activeChild.id ? patchFn(c) : c));
    onUpdateChildren(updated);
  };

  const handleAddVaccination = (e) => {
    e.preventDefault();
    if (!vacName.trim()) return;
    updateActiveChild((c) => ({
      ...c,
      vaccinations: [
        ...c.vaccinations,
        {
          id: `VAC-${Date.now()}`,
          name: vacName.trim(),
          date: vacDate || new Date().toISOString().slice(0, 10),
          status: 'due',
        },
      ],
    }));
    setVacName('');
    setVacDate('');
  };

  const toggleVacStatus = (vacId) => {
    updateActiveChild((c) => ({
      ...c,
      vaccinations: c.vaccinations.map((v) =>
        v.id === vacId ? { ...v, status: v.status === 'completed' ? 'due' : 'completed' } : v
      ),
    }));
  };

  const handleAddCheckup = (e) => {
    e.preventDefault();
    if (!checkNotes.trim()) return;
    updateActiveChild((c) => ({
      ...c,
      checkups: [
        {
          id: `CHK-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          doctor: checkDoc.trim() || 'Pediatrician',
          notes: checkNotes.trim(),
        },
        ...c.checkups,
      ],
    }));
    setCheckDoc('');
    setCheckNotes('');
  };

  const handleAddRx = (e) => {
    e.preventDefault();
    if (!rxDrug.trim()) return;
    updateActiveChild((c) => ({
      ...c,
      prescriptions: [
        {
          id: `PRX-${Date.now()}`,
          drug: rxDrug.trim(),
          dosage: rxDosage.trim() || 'As directed',
          date: new Date().toISOString().slice(0, 10),
        },
        ...c.prescriptions,
      ],
    }));
    setRxDrug('');
    setRxDosage('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="glass-card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <span className="badge badge-aqua">
              <Baby size={13} /> {t(lang, 'childTabBadge')}
            </span>
            <span className="badge badge-emerald">
              <ShieldCheck size={13} /> {t(lang, 'zeroTrackingBadge')}
            </span>
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t(lang, 'childTabTitle')}</h2>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowAddChild(!showAddChild)}>
          <Plus size={16} /> {t(lang, 'addChildBtn')}
        </button>
      </div>

      {showAddChild && (
        <form onSubmit={handleAddChild} className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '1.04rem', fontWeight: 700, marginBottom: 12 }}>Register Child (Up to 5 Years Old)</h3>
          {ageError && (
            <div style={{ color: '#BE123C', fontSize: '0.84rem', marginBottom: 10 }}>{ageError}</div>
          )}
          <div className="grid-3" style={{ gap: 10 }}>
            <div>
              <label className="field-label">Child Name *</label>
              <input className="glass-input" value={cName} onChange={(e) => setCName(e.target.value)} required placeholder="e.g. Aarohi" />
            </div>
            <div>
              <label className="field-label">Date of Birth *</label>
              <input type="date" className="glass-input" value={cDob} onChange={(e) => setCDob(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Blood Group</label>
              <select className="glass-select" value={cBlood} onChange={(e) => setCBlood(e.target.value)}>
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid-2" style={{ gap: 10, marginTop: 10 }}>
            <div>
              <label className="field-label">Birth Notes</label>
              <input className="glass-input" value={cBirthNotes} onChange={(e) => setCBirthNotes(e.target.value)} placeholder="Delivery weight, APGAR, notes" />
            </div>
            <div>
              <label className="field-label">Allergies</label>
              <input className="glass-input" value={cAllergies} onChange={(e) => setCAllergies(e.target.value)} placeholder="e.g. None known, Lactose" />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 12, fontSize: '0.82rem', color: '#1E293B', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={guardianConsent}
              onChange={(e) => setGuardianConsent(e.target.checked)}
            />
            <span>{t(lang, 'guardianConsent')}</span>
          </label>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button type="submit" className="btn-primary">Save Child Profile</button>
            <button type="button" className="btn-glass" onClick={() => setShowAddChild(false)}>Cancel</button>
          </div>
        </form>
      )}

      {children.length === 0 ? (
        <div className="glass-card" style={{ padding: 32, textAlign: 'center', color: '#64748B' }}>
          No children added yet. Click "Add Child (0–5 yrs)" to start recording vaccinations and pediatric checkups.
        </div>
      ) : (
        <>
          {/* Child Selector Pills */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {children.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChildId(c.id)}
                className={activeChild?.id === c.id ? 'btn-primary' : 'btn-glass'}
              >
                <Baby size={15} /> {c.name} ({calculateChildAgeText(c.dob)})
              </button>
            ))}
          </div>

          {activeChild && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Child Overview Card */}
              <div className="glass-card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{activeChild.name}</h3>
                    <div style={{ fontSize: '0.86rem', color: '#64748B', marginTop: 2 }}>
                      DOB: {activeChild.dob} ({calculateChildAgeText(activeChild.dob)}) • Blood Group: {activeChild.bloodGroup}
                    </div>
                  </div>
                  <span className="badge badge-coral">
                    <AlertCircle size={13} /> Allergies: {activeChild.allergies}
                  </span>
                </div>
                <div className="glass-subcard" style={{ padding: 12, marginTop: 12, fontSize: '0.86rem' }}>
                  <strong>Birth Notes:</strong> {activeChild.birthNotes}
                </div>
              </div>

              {/* Vaccinations + Checkups + Prescriptions */}
              <div className="grid-3">
                {/* Vaccinations */}
                <div className="glass-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Syringe size={18} color="#3898B3" />
                    <h4 style={{ fontWeight: 700 }}>{t(lang, 'vaccinations')}</h4>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {activeChild.vaccinations.map((v) => (
                      <div
                        key={v.id}
                        className="glass-subcard"
                        style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
                      >
                        <div>
                          <div style={{ fontSize: '0.83rem', fontWeight: 600 }}>{v.name}</div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{v.date}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleVacStatus(v.id)}
                          className={`badge ${v.status === 'completed' ? 'badge-emerald' : 'badge-amber'}`}
                          style={{ cursor: 'pointer' }}
                        >
                          {v.status === 'completed' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                          {v.status === 'completed' ? 'Done' : 'Due'}
                        </button>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddVaccination} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input className="glass-input" placeholder="Vaccine name" value={vacName} onChange={(e) => setVacName(e.target.value)} style={{ padding: '8px 12px', fontSize: '0.82rem' }} />
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input type="date" className="glass-input" value={vacDate} onChange={(e) => setVacDate(e.target.value)} style={{ padding: '8px 10px', fontSize: '0.8rem' }} />
                      <button type="submit" className="btn-glass" style={{ padding: '7px 12px', fontSize: '0.8rem' }}>Add</button>
                    </div>
                  </form>
                </div>

                {/* Checkup History */}
                <div className="glass-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Stethoscope size={18} color="#3898B3" />
                    <h4 style={{ fontWeight: 700 }}>{t(lang, 'checkupHistory')}</h4>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {activeChild.checkups.map((chk) => (
                      <div key={chk.id} className="glass-subcard" style={{ padding: '10px 12px' }}>
                        <div style={{ fontSize: '0.75rem', color: '#3898B3', fontWeight: 600 }}>{chk.date} • {chk.doctor}</div>
                        <div style={{ fontSize: '0.83rem', marginTop: 3 }}>{chk.notes}</div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddCheckup} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input className="glass-input" placeholder="Pediatrician name" value={checkDoc} onChange={(e) => setCheckDoc(e.target.value)} style={{ padding: '8px 12px', fontSize: '0.82rem' }} />
                    <input className="glass-input" placeholder="Height/weight/notes" value={checkNotes} onChange={(e) => setCheckNotes(e.target.value)} style={{ padding: '8px 12px', fontSize: '0.82rem' }} />
                    <button type="submit" className="btn-glass" style={{ padding: '7px 12px', fontSize: '0.8rem' }}>Add Checkup</button>
                  </form>
                </div>

                {/* Prescriptions */}
                <div className="glass-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Pill size={18} color="#3898B3" />
                    <h4 style={{ fontWeight: 700 }}>{t(lang, 'pediatricRx')}</h4>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {activeChild.prescriptions.map((p) => (
                      <div key={p.id} className="glass-subcard" style={{ padding: '10px 12px' }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{p.drug}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{p.dosage} • {p.date}</div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddRx} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input className="glass-input" placeholder="Medication name" value={rxDrug} onChange={(e) => setRxDrug(e.target.value)} style={{ padding: '8px 12px', fontSize: '0.82rem' }} />
                    <input className="glass-input" placeholder="Dosage (e.g. 5 mL)" value={rxDosage} onChange={(e) => setRxDosage(e.target.value)} style={{ padding: '8px 12px', fontSize: '0.82rem' }} />
                    <button type="submit" className="btn-glass" style={{ padding: '7px 12px', fontSize: '0.8rem' }}>Add Prescription</button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
