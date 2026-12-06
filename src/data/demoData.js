export const INITIAL_PATIENTS = [
  {
    id: 'GH-PAT-1001',
    role: 'patient',
    fullName: 'Meera Nair',
    email: 'meera.nair@globalhealth.demo',
    password: 'password123',
    phone: '+91 99001 55432',
    dob: '1993-08-22',
    gender: 'Female',
    bloodGroup: 'A+',
    abhaId: '91-6620-3318-1001',
    address: '18 Koramangala 4th Block, Bengaluru',
    emergencyContact: 'Vikram Nair (+91 99001 55400)',
    photoUrl: '',
    consentToken: 'TOK-8492',
    tokenExpiresAt: Date.now() + 30 * 60 * 1000,
    consents: {
      storeRecords: true,
      doctorTokenSharing: true,
      insurancePacket: true,
    },
    auditLog: [
      {
        id: 'AUD-201',
        timestamp: '2026-12-05 18:10 IST',
        actor: 'DOC-4421 (Aster Metro Heart Center)',
        scope: 'Read: Medical Timeline & Active Dosages',
        method: '30-Min Consent Token',
      },
      {
        id: 'AUD-200',
        timestamp: '2026-11-18 11:05 IST',
        actor: 'Cloudnine Diagnostics',
        scope: 'Upload: Post-Partum Thyroid & Iron Panel',
        method: 'Lab QR Handshake',
      },
    ],
    insuranceProvider: 'MediShield Family Floater',
    policyNumber: 'MSF-7720-1182',
    records: [
      {
        id: 'REC-201',
        date: '2026-11-18',
        title: 'Post-Partum Thyroid & Iron Panel',
        facility: 'Cloudnine Diagnostics',
        doctor: 'Dr. Sunita Verma',
        category: 'Lab Report',
        status: 'verified',
        summary: 'TSH 2.4 mIU/L (normal). Serum Ferritin 34 ng/mL (mildly low, continue iron supplementation).',
        findings: [
          'TSH: 2.4 mIU/L',
          'Hemoglobin: 11.6 g/dL',
          'Serum Ferritin: 34 ng/mL',
        ],
        followUpDate: '2027-01-18',
        attachedFile: 'thyroid_iron_nov2026.pdf',
      },
      {
        id: 'REC-202',
        date: '2026-10-04',
        title: 'Preventive Wellness & Vitamin D Check',
        facility: 'Aster Metro Diagnostics',
        doctor: 'Dr. Kavya Rao',
        category: 'Lab Report',
        status: 'pending',
        summary: '25-OH Vitamin D 22 ng/mL (insufficient). Recommended weekly supplementation.',
        findings: ['25-OH Vitamin D: 22 ng/mL', 'Calcium: 9.3 mg/dL'],
        followUpDate: '',
        attachedFile: 'vitd_oct2026.pdf',
      },
    ],
    medicines: [
      {
        id: 'MED-201',
        name: 'Ferrous Ascorbate + Folic Acid',
        dosage: '100 mg / 1.5 mg',
        schedule: 'Once daily after lunch',
        prescribedBy: 'Dr. Sunita Verma',
        startDate: '2026-11-19',
        status: 'active',
        verificationStatus: 'verified',
        purpose: 'Iron stores replenishment',
      },
      {
        id: 'MED-202',
        name: 'Vitamin D3 Cholecalciferol',
        dosage: '60,000 IU',
        schedule: 'Once weekly (Sundays)',
        prescribedBy: 'Dr. Sunita Verma',
        startDate: '2026-10-01',
        status: 'active',
        verificationStatus: 'verified',
        purpose: 'Vitamin D maintenance',
      },
    ],
    careLoops: [
      {
        id: 'CL-301',
        title: 'Repeat Ferritin & CBC Check',
        orderedBy: 'Dr. Sunita Verma',
        facility: 'Cloudnine Diagnostics',
        dueDate: '2027-01-18',
        status: 'pending',
        qrToken: 'QR-GH-1001-CBC',
        notes: 'Verify hemoglobin > 12.2 g/dL after 8 weeks of iron therapy.',
      },
    ],
    children: [
      {
        id: 'CHD-501',
        name: 'Ananya Nair',
        dob: '2024-09-10',
        bloodGroup: 'A+',
        birthNotes: 'Full-term normal delivery (3.2 kg). APGAR 9/10. No NICU stay.',
        allergies: 'None known',
        vaccinations: [
          { id: 'VAC-1', name: 'BCG, OPV-0, Hep-B1', date: '2024-09-10', status: 'completed' },
          { id: 'VAC-2', name: 'DTaP / IPV / Hib (6, 10, 14 wks)', date: '2024-12-20', status: 'completed' },
          { id: 'VAC-3', name: 'MMR-1 & Varicella', date: '2025-09-15', status: 'completed' },
          { id: 'VAC-4', name: 'DPT Booster-1 (2 Years)', date: '2026-12-22', status: 'due' },
        ],
        checkups: [
          { id: 'CHK-1', date: '2026-11-05', doctor: 'Dr. Arvind Bhat (Pediatrics)', notes: 'Height 87 cm, Weight 12.1 kg. Developmental milestones on track.' },
        ],
        prescriptions: [
          { id: 'PRX-1', drug: 'Pediatric Vitamin D3 Drops', dosage: '400 IU (1 mL) daily', date: '2026-11-05' },
        ],
      },
    ],
  },
  {
    id: 'GH-PAT-1002',
    role: 'patient',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@globalhealth.demo',
    password: 'password123',
    phone: '+91 98450 11234',
    dob: '1989-04-14',
    gender: 'Male',
    bloodGroup: 'O+',
    abhaId: '91-4821-7734-1002',
    address: '42 Indiranagar 100ft Rd, Bengaluru',
    emergencyContact: 'Priya Sharma (+91 98450 99881)',
    photoUrl: '',
    consentToken: 'TOK-5120',
    tokenExpiresAt: Date.now() + 30 * 60 * 1000,
    consents: {
      storeRecords: true,
      doctorTokenSharing: true,
      insurancePacket: true,
    },
    auditLog: [
      {
        id: 'AUD-101',
        timestamp: '2026-12-05 18:10 IST',
        actor: 'DOC-4421 (Aster Metro Heart Center)',
        scope: 'Read: Medical Timeline & Active Dosages',
        method: '30-Min Consent Token',
      },
      {
        id: 'AUD-100',
        timestamp: '2026-11-24 14:22 IST',
        actor: 'Aster Metro Diagnostics',
        scope: 'Upload: Comprehensive Metabolic & Lipid Panel',
        method: 'Lab QR Handshake',
      },
    ],
    insuranceProvider: 'StarCare Health Shield',
    policyNumber: 'SCH-9921-4088',
    records: [
      {
        id: 'REC-101',
        date: '2026-11-24',
        title: 'Comprehensive Metabolic & Lipid Panel',
        facility: 'Aster Metro Diagnostics',
        doctor: 'Dr. Kavya Rao',
        category: 'Lab Report',
        status: 'verified',
        summary: 'HbA1c improved to 6.4% (target < 6.5%). LDL cholesterol 112 mg/dL. Renal function (eGFR 96 mL/min) normal.',
        findings: [
          'HbA1c: 6.4% (down from 6.9%)',
          'Fasting Glucose: 108 mg/dL',
          'LDL Cholesterol: 112 mg/dL',
          'eGFR: 96 mL/min/1.73m²',
        ],
        followUpDate: '2027-02-24',
        attachedFile: 'aster_metabolic_nov2026.pdf',
      },
      {
        id: 'REC-102',
        date: '2026-10-12',
        title: 'Cardiology Outpatient Consultation',
        facility: 'Aster Metro Heart Center',
        doctor: 'Dr. Kavya Rao',
        category: 'Prescription',
        status: 'verified',
        summary: 'Blood pressure stable at 124/78 mmHg. Continue Telmisartan 40 mg and Atorvastatin 10 mg. Schedule Echocardiogram follow-up.',
        findings: [
          'BP: 124/78 mmHg',
          'Resting HR: 72 bpm',
          'ECG: Normal sinus rhythm',
        ],
        followUpDate: '2026-12-18',
        attachedFile: 'cardiology_rx_oct2026.pdf',
      },
    ],
    medicines: [
      {
        id: 'MED-1',
        name: 'Metformin XR',
        dosage: '500 mg',
        schedule: 'Once daily after dinner',
        prescribedBy: 'Dr. Kavya Rao',
        startDate: '2026-03-10',
        status: 'active',
        verificationStatus: 'verified',
        purpose: 'Glycemic control (Type 2 Diabetes)',
      },
      {
        id: 'MED-2',
        name: 'Telmisartan',
        dosage: '40 mg',
        schedule: 'Once daily in the morning',
        prescribedBy: 'Dr. Kavya Rao',
        startDate: '2026-05-18',
        status: 'active',
        verificationStatus: 'verified',
        purpose: 'Blood pressure management',
      },
      {
        id: 'MED-3',
        name: 'Atorvastatin',
        dosage: '10 mg',
        schedule: 'Once daily at bedtime',
        prescribedBy: 'Dr. Kavya Rao',
        startDate: '2026-05-18',
        status: 'active',
        verificationStatus: 'verified',
        purpose: 'Lipid & cardiovascular protection',
      },
    ],
    careLoops: [
      {
        id: 'CL-201',
        title: '2D Echocardiogram Follow-Up',
        orderedBy: 'Dr. Kavya Rao',
        facility: 'Aster Metro Heart Center',
        dueDate: '2026-12-18',
        status: 'pending',
        qrToken: 'QR-GH-1002-ECHO',
        notes: 'Routine 6-month cardiac wall motion & EF check.',
      },
      {
        id: 'CL-202',
        title: 'Repeat HbA1c & Lipid Panel',
        orderedBy: 'Dr. Kavya Rao',
        facility: 'Any Partner or External Lab (QR)',
        dueDate: '2027-02-24',
        status: 'pending',
        qrToken: 'QR-GH-1002-HBA1C',
        notes: 'Fasting 10–12 hours prior to sample draw.',
      },
    ],
    children: [],
  },
];

export const INITIAL_DOCTORS = [
  {
    id: 'DOC-4421',
    role: 'doctor',
    fullName: 'Dr. Kavya Rao',
    hospitalName: 'Aster Metro Heart Center',
    staffRole: 'Doctor',
    department: 'Cardiology & Preventive Care',
    registrationId: 'KMC-44210-IND',
    email: 'kavya.rao@astermetro.demo',
    password: 'password123',
    photoUrl: '/images/indian-doctor-avatar.jpg',
  },
];

export const DRUG_INTERACTIONS = [
  {
    pair: ['Metformin', 'Contrast'],
    severity: 'High',
    message: 'Hold Metformin 48 hours before/after iodinated contrast imaging to prevent lactic acidosis.',
  },
  {
    pair: ['Warfarin', 'Aspirin'],
    severity: 'High',
    message: 'Increased bleeding risk when combining Warfarin with Aspirin or NSAIDs.',
  },
  {
    pair: ['Telmisartan', 'Ibuprofen'],
    severity: 'Moderate',
    message: 'NSAIDs (Ibuprofen) may reduce antihypertensive effect of Telmisartan and strain kidney function.',
  },
  {
    pair: ['Atorvastatin', 'Clarithromycin'],
    severity: 'High',
    message: 'Clarithromycin inhibits CYP3A4, significantly increasing Atorvastatin myopathy risk.',
  },
  {
    pair: ['Ferrous', 'Calcium'],
    severity: 'Low',
    message: 'Take Iron and Calcium supplements at least 2 hours apart for optimal absorption.',
  },
];

export const SAMPLE_AI_REPORTS = [
  {
    label: 'Sample: Renal & Electrolyte Panel',
    title: 'Renal Function & Electrolytes',
    facility: 'DiagnoCare External Lab',
    doctor: 'Dr. Kavya Rao',
    category: 'Lab Report',
    summary: 'Serum Creatinine 0.92 mg/dL, Sodium 139 mEq/L, Potassium 4.3 mEq/L. Hydrate well; no dose adjustment required.',
    findings: ['Creatinine: 0.92 mg/dL (Normal)', 'Sodium: 139 mEq/L', 'Potassium: 4.3 mEq/L'],
    extractedMed: {
      name: 'Omega-3 Ethyl Esters',
      dosage: '1000 mg',
      schedule: 'Once daily with meal',
      purpose: 'Triglyceride support',
    },
    followUpDate: '2027-03-10',
  },
  {
    label: 'Sample: Cardiology Echo Summary',
    title: '2D Transthoracic Echocardiogram',
    facility: 'Aster Metro Heart Center',
    doctor: 'Dr. Kavya Rao',
    category: 'Imaging',
    summary: 'LVEF 62%, normal chamber dimensions, no regional wall motion abnormality. Mild diastolic relaxation delay.',
    findings: ['LVEF: 62% (Preserved)', 'Valves: Normal morphology', 'Pericardium: No effusion'],
    extractedMed: null,
    followUpDate: '2027-06-15',
  },
];

export function calculateAge(dobString) {
  if (!dobString) return 0;
  const dob = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function calculateChildAgeText(dobString) {
  if (!dobString) return '';
  const dob = new Date(dobString);
  const now = new Date();
  let months = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
  if (now.getDate() < dob.getDate()) months--;
  months = Math.max(0, months);
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (years === 0) return `${remMonths} mo`;
  if (remMonths === 0) return `${years} yr${years > 1 ? 's' : ''}`;
  return `${years} yr${years > 1 ? 's' : ''} ${remMonths} mo`;
}

export function getCareLoopDueMs(loop) {
  if (!loop) return Infinity;
  if (loop.dueDatetime) {
    const t = new Date(loop.dueDatetime).getTime();
    if (!Number.isNaN(t)) return t;
  }
  if (!loop.dueDate) return Infinity;
  const timePart = loop.dueTime && /^\d{2}:\d{2}/.test(loop.dueTime) ? loop.dueTime : '23:59';
  const [y, m, d] = loop.dueDate.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 23, mm || 59, 0, 0).getTime();
}

function formatDurationHuman(diffMs) {
  const absMins = Math.max(1, Math.round(Math.abs(diffMs) / 60000));
  if (absMins < 60) return `${absMins} min${absMins === 1 ? '' : 's'}`;
  const hours = Math.floor(absMins / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

export function evaluateCareLoopStatus(loop, nowMs = Date.now()) {
  if (!loop) return { effectiveStatus: 'pending', timeText: '' };
  if (loop.status === 'completed') {
    return {
      effectiveStatus: 'completed',
      timeText: loop.completedDate ? `Closed ${loop.completedDate}` : 'Completed / Loop Closed',
    };
  }
  const dueMs = getCareLoopDueMs(loop);
  const diff = dueMs - nowMs;
  if (diff >= 0) {
    return {
      effectiveStatus: 'pending',
      timeText: `Due in ${formatDurationHuman(diff)}`,
    };
  }
  return {
    effectiveStatus: 'overdue',
    timeText: `Overdue by ${formatDurationHuman(diff)}`,
  };
}
