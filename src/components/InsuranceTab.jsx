import React, { useState } from 'react';
import { FileCheck2, Download, CheckCircle2, Shield, Printer } from 'lucide-react';
import { t } from '../data/translations';

export default function InsuranceTab({ lang = 'en', patient }) {
  const [packetGenerated, setPacketGenerated] = useState(false);

  const verifiedRecords = (patient.records || []).filter((r) => r.status === 'verified');
  const activeMeds = (patient.medicines || []).filter((m) => m.status === 'active');

  const packet = {
    packetId: `INS-${patient.id}-${new Date().toISOString().slice(0, 10)}`,
    generatedAt: new Date().toISOString(),
    patient: {
      healthId: patient.id,
      fullName: patient.fullName,
      dob: patient.dob,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      insuranceProvider: patient.insuranceProvider || 'StarCare Health Shield',
      policyNumber: patient.policyNumber || 'SCH-9921-4088',
    },
    verifiedTimelineEvents: verifiedRecords.map((r) => ({
      id: r.id,
      date: r.date,
      title: r.title,
      facility: r.facility,
      doctor: r.doctor,
      summary: r.summary,
      attachedFile: r.attachedFile,
    })),
    activeMedications: activeMeds.map((m) => ({
      name: m.name,
      dosage: m.dosage,
      schedule: m.schedule,
      purpose: m.purpose,
    })),
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(packet, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${packet.packetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportFhirNhcx = () => {
    const fhirBundle = {
      resourceType: 'Bundle',
      id: `NHCX-${patient.id}-${Date.now()}`,
      meta: {
        profile: ['https://nrces.in/ndhm/fhir/r4/StructureDefinition/ClaimBundle'],
        dataResidency: 'IN-MUMBAI',
      },
      type: 'collection',
      timestamp: new Date().toISOString(),
      entry: [
        {
          resource: {
            resourceType: 'Patient',
            id: patient.id,
            identifier: [
              { system: 'https://globalhealth.demo/id', value: patient.id },
              ...(patient.abhaId ? [{ system: 'https://healthid.abdm.gov.in', value: patient.abhaId }] : []),
            ],
            name: [{ text: patient.fullName }],
            gender: (patient.gender || 'unknown').toLowerCase(),
            birthDate: patient.dob,
          },
        },
        ...verifiedRecords.map((r) => ({
          resource: {
            resourceType: 'DiagnosticReport',
            id: r.id,
            status: 'final',
            code: { text: r.title },
            effectiveDateTime: r.date,
            conclusion: r.summary,
          },
        })),
        ...activeMeds.map((m) => ({
          resource: {
            resourceType: 'MedicationStatement',
            id: m.id,
            status: 'active',
            medicationCodeableConcept: { text: `${m.name} ${m.dosage}` },
            dosage: [{ text: m.schedule }],
          },
        })),
      ],
    };
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/fhir+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NHCX-FHIR-${patient.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="glass-card" style={{ padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="badge badge-aqua" style={{ marginBottom: 6 }}>
            <Shield size={13} /> Policy: {patient.policyNumber || 'SCH-9921-4088'}
          </span>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{t(lang, 'insuranceTitle')}</h2>
          <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: 2 }}>
            {patient.insuranceProvider || 'StarCare Health Shield'} • {t(lang, 'verifiedClinicalReports')}: {verifiedRecords.length}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setPacketGenerated(true)}
          >
            <FileCheck2 size={17} /> {t(lang, 'generatePacket')}
          </button>
          <button
            type="button"
            className="btn-glass"
            onClick={handleExportFhirNhcx}
          >
            <Download size={16} color="#3898B3" /> {t(lang, 'exportFhir')}
          </button>
        </div>
      </div>

      {/* Readiness Summary */}
      <div className="grid-3">
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'verifiedClinicalReports')}</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#2B829C', marginTop: 4 }}>{verifiedRecords.length}</div>
          <div style={{ fontSize: '0.78rem', color: '#047857', marginTop: 4 }}>{t(lang, 'staffVerified')}</div>
        </div>
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'activePrescriptions')}</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#2B829C', marginTop: 4 }}>{activeMeds.length}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>{t(lang, 'feat2Badge')}</div>
        </div>
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>{t(lang, 'claimReadiness')}</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#047857', marginTop: 4 }}>100%</div>
          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>{t(lang, 'dataLocalized')}</div>
        </div>
      </div>

      {packetGenerated && (
        <div className="glass-panel-solid" style={{ padding: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
            <div>
              <span className="badge badge-emerald" style={{ marginBottom: 6 }}>
                <CheckCircle2 size={13} /> Structured Claim Packet Ready
              </span>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Packet ID: {packet.packetId}</h3>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-glass" onClick={() => window.print()}>
                <Printer size={15} /> Print Summary
              </button>
              <button type="button" className="btn-glass" onClick={handleExportFhirNhcx}>
                <Download size={15} /> FHIR / NHCX Bundle
              </button>
              <button type="button" className="btn-primary" onClick={handleDownloadJson}>
                <Download size={15} /> Download JSON Packet
              </button>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div className="glass-subcard" style={{ padding: 16 }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 10 }}>Verified Timeline & Attached Reports</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {verifiedRecords.map((r) => (
                  <div key={r.id} style={{ fontSize: '0.83rem', borderBottom: '1px solid rgba(168,213,229,0.35)', paddingBottom: 8 }}>
                    <div style={{ fontWeight: 700 }}>{r.date} — {r.title}</div>
                    <div style={{ color: '#64748B' }}>{r.facility} ({r.doctor}) • File: {r.attachedFile}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-subcard" style={{ padding: 16 }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 10 }}>Verified Active Medications</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeMeds.map((m) => (
                  <div key={m.id} style={{ fontSize: '0.83rem', borderBottom: '1px solid rgba(168,213,229,0.35)', paddingBottom: 8 }}>
                    <div style={{ fontWeight: 700 }}>{m.name} — {m.dosage}</div>
                    <div style={{ color: '#64748B' }}>{m.schedule} • {m.purpose}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
