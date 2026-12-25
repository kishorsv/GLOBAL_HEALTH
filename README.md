# 🌍 GLOBAL HEALTH — MediSense AI 2.0 | CareLoop

<p align="center">
  <img src="https://img.shields.io/badge/Healthcare-Digital%20Health-087F8C?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge" />
</p>

<p align="center">
  <strong>A unified digital healthcare experience designed to connect patient records, clinical workflows, follow-ups and AI-powered assistance.</strong>
</p>

<p align="center">
  🌐 **Live Website:** https://global-health-1.vercel.app/

  💻 **GitHub Repository:** https://github.com/kishorsv/GLOBAL_HEALTH
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/kishorsv/GLOBAL_HEALTH/main/public/images/hero-indian-doctor.jpg" width="900" alt="GLOBAL HEALTH healthcare project banner" />
</p>

---

## 📌 Project Overview

**GLOBAL HEALTH — MediSense AI 2.0 CareLoop** is a digital healthcare platform prototype developed to explore how technology and artificial intelligence can improve the organization of healthcare information and continuity of care.

The platform brings patient and doctor workflows together through a unified interface. It demonstrates digital medical records, medication management, consent-based access, follow-up tracking, child health records, insurance-oriented summaries and a multilingual AI assistant.

The main objective is to make healthcare information easier to organize, access and understand while helping users keep track of follow-up activities.

## 🎯 Problem Statement

Healthcare information is often distributed across paper reports, prescriptions, laboratories and different healthcare providers.

This can make it challenging to:
- Maintain an organized medical history.
- Access relevant patient information when needed.
- Keep track of medication and follow-up schedules.
- Share records with healthcare professionals.
- Organize child health and vaccination information.
- Prepare information for insurance-related processes.

**Our approach:** Build a connected digital healthcare experience that brings these workflows into one platform.

## ✨ Key Features

### 🧑‍⚕️ 1. Patient Dashboard
- Patient registration and login demonstration.
- Personalized patient workspace.
- Unique Patient Health ID workflow.
- Medical history and record management.
- Medication and prescription information.
- Privacy and consent controls.

### 🏥 2. Doctor Portal
- Dedicated doctor-facing interface.
- Patient lookup using Health ID or ABHA ID.
- Time-limited consent-token workflow.
- Access to patient records through the prototype workflow.
- Clinical notes, prescriptions and follow-up creation.
- Access audit-log demonstration.

### 📁 3. HealthMemory — Digital Medical Records
- Medical record timeline.
- Lab reports, prescriptions and imaging categories.
- Record upload and organization workflow.
- Staff verification status in the prototype.
- Search and filter options.

### 💊 4. Medicine Record Management
- Active and past medication records.
- Dosage and schedule information.
- Medication management workflow.
- Medication interaction checker demonstration.

### 🔄 5. CareLoop & CareGap Radar
- Follow-up task creation.
- Due-date and time tracking.
- Pending, overdue and completed status.
- CareGap Radar overdue evaluation.
- Follow-up QR workflow for laboratory result handoff.

### 🤖 6. MediSense AI 2.0
- Google Gemini API integration.
- AI-powered healthcare information assistance.
- Context-aware assistant workflow using available patient context.
- Text-based conversations.
- Server-side audio input processing.
- Browser speech capabilities where supported.

### 👶 7. Mother & Child Health
- Child health profiles for ages 0–5.
- Guardian-consent workflow.
- Vaccination records.
- Check-up history.
- Pediatric medication records.

### 🛡️ 8. Insurance Packet Generator
- Insurance-oriented record summary.
- Verified clinical record overview.
- Claim-readiness information.
- JSON packet export.
- FHIR / NHCX-inspired claim-bundle workflow.

### 🌐 9. Multilingual Experience

The application includes interface translations for:

- English
- Hindi
- Kannada
- Tamil
- Telugu

---

## 🔄 How GLOBAL HEALTH Works

The platform demonstrates a connected healthcare journey, from patient registration to record management, consent-based sharing and follow-up tracking.

```mermaid
flowchart TD
    A([GLOBAL HEALTH]) --> B[Landing Page]
    B --> C{Select Portal}

    C -->|Patient| D[Patient Registration / Login]
    C -->|Doctor| E[Doctor Portal Login]

    D --> F[Patient Dashboard]

    F --> G[Medical Records]
    F --> H[Medicine Records]
    F --> I[CareLoop Tracker]
    F --> J[Child Health]
    F --> K[Insurance Summary]
    F --> L[MediSense AI]

    F --> M[Generate Consent Token]

    E --> N[Doctor Workspace]
    M --> O[Patient Health ID + Token]
    N --> O

    O --> P[Prototype Consent Check]
    P --> Q[View Available Patient Records]

    Q --> R[Clinical Notes / Prescription]
    R --> S[Create Follow-up CareLoop]
    S --> T[CareGap Radar]

    L --> U[Express Backend]
    U --> V[Google Gemini API]
```

## 🏗️ System Architecture

The project uses a React-based frontend connected to a Node.js and Express backend. The backend provides API endpoints for CareLoop evaluation and AI assistant interactions.

```mermaid
flowchart TB
    subgraph FRONTEND["Frontend Layer"]
        A[React Application]
        B[Patient Dashboard]
        C[Doctor Portal]
        D[AI Assistant UI]
        E[Browser Local Storage]
        A --> B
        A --> C
        A --> D
        A <--> E
    end

    subgraph BACKEND["Backend Layer"]
        F[Node.js + Express]
        G[REST API Endpoints]
        H[CareLoop Evaluation]
        I[AI Chat Pipeline]
        J[Audio Upload Processing]
        F --> G
        G --> H
        G --> I
        G --> J
    end

    subgraph AI["AI Integration"]
        K[Google Gemini API]
    end

    A <-->|HTTP / JSON| F
    I <-->|API Request| K
```

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, JavaScript |
| Build Tool | Vite 5 |
| Styling / Icons | CSS, Lucide React |
| Backend | Node.js, Express 5 |
| AI Integration | Google GenAI SDK, Gemini API |
| File Processing | Multer |
| Spreadsheet Utilities | SheetJS |
| QR Generation | QRCode |
| Voice Features | Browser Speech APIs and server-side audio processing |
| Deployment Configuration | Render configuration |

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health and configuration check |
| POST | `/api/v1/careloops/evaluate` | Evaluate follow-up due dates |
| POST | `/api/v1/chat` | Process AI assistant text queries |
| POST | `/api/v1/chat-audio` | Process uploaded audio input |

## 🚀 Run Locally

### Prerequisites

- Node.js
- npm
- Google Gemini API key for AI assistant functionality

### Step 1 — Clone the repository

```bash
git clone https://github.com/kishorsv/GLOBAL_HEALTH.git
cd GLOBAL_HEALTH
```

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Configure environment variables

Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key
CORS_ORIGINS=
VITE_API_BASE_URL=
```

Keep API keys private. Do not upload your `.env` file or expose server-side secrets.

### Step 4 — Start development server

```bash
npm run dev
```

### Step 5 — Build for production

```bash
npm run build
npm start
```

## 📂 Project Structure

```text
GLOBAL_HEALTH/
│
├── adapters/
├── data/
├── public/
│   └── images/
│       ├── hero-indian-doctor.jpg
│       └── indian-doctor-avatar.jpg
│
├── scripts/
├── src/
│   ├── components/
│   │   ├── LandingPage.jsx
│   │   ├── PatientDashboard.jsx
│   │   ├── DoctorPortal.jsx
│   │   ├── FloatingChatAssistant.jsx
│   │   ├── MedicalRecordTab.jsx
│   │   ├── MedicineRecordTab.jsx
│   │   ├── CareLoopQRTab.jsx
│   │   ├── ChildHealthTab.jsx
│   │   └── InsuranceTab.jsx
│   │
│   ├── data/
│   │   ├── demoData.js
│   │   └── translations.js
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── server.js
├── index.html
├── package.json
├── render.yaml
├── .env.example
└── README.md
```

## 🖼️ Application Screenshots

The repository already contains a project hero image. Add real screenshots of the running application to the following paths to create a visual project gallery:

| Screenshot | Suggested file |
|---|---|
| Landing page | `docs/screenshots/landing-page.png` |
| Patient dashboard | `docs/screenshots/patient-dashboard.png` |
| Doctor portal | `docs/screenshots/doctor-portal.png` |
| MediSense AI assistant | `docs/screenshots/ai-assistant.png` |
| CareLoop tracker | `docs/screenshots/careloop.png` |
| Insurance module | `docs/screenshots/insurance.png` |

Once those files are uploaded, add this gallery:

```markdown
## 📸 Screenshots

![Landing Page](docs/screenshots/landing-page.png)

![Patient Dashboard](docs/screenshots/patient-dashboard.png)

![Doctor Portal](docs/screenshots/doctor-portal.png)

![MediSense AI](docs/screenshots/ai-assistant.png)

![CareLoop](docs/screenshots/careloop.png)

![Insurance Module](docs/screenshots/insurance.png)
```

## 🔒 Prototype Scope & Responsible Use

GLOBAL HEALTH is a prototype and demonstration project, not a certified medical device or production electronic health-record system.

- Patient and doctor demo information currently uses browser local storage.
- The prototype authentication and consent workflows are not a substitute for production identity verification and authorization.
- The QR and insurance workflows demonstrate intended processes, not confirmed integrations with live laboratories or insurers.
- AI-generated information may be inaccurate and must not be used as a medical diagnosis or treatment recommendation.
- Do not enter real patient or sensitive health information into the public demo.

Production use would require secure persistent storage, robust identity and access management, encryption, validated integrations, privacy and security assessments, and applicable regulatory review.

## 👥 Project Team

**Team Orbit 3.0 — Mysore Royal Institute of Technology**

- Kishor S V
- Yashas Gowda A V
- Yogananda H S
- Aishwarya

## 👨‍💻 Project Maintainer

**Kishor S V**

- GitHub: https://github.com/kishorsv
- LinkedIn: https://www.linkedin.com/in/kishor-sv/

## 🌐 Project Links

| Resource | Link |
|---|---|
| Live Application | https://global-health-1.vercel.app/ |
| GitHub Repository | https://github.com/kishorsv/GLOBAL_HEALTH |

## 📄 License

No license file is currently specified in this repository. All rights remain with the project authors unless a license is added.

---

<p align="center">
  <strong>GLOBAL HEALTH — MediSense AI 2.0 CareLoop</strong>
  <br/>
  Connecting healthcare information, intelligent assistance and continuity of care.
</p>
