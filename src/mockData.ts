/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Vendor, QuestionnaireTemplate, Incident, ActionPlan, AuditLog, HistoricalTrendPoint } from './types';

// Helper to determine letter grade based on security rating (0-100)
export function getGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

export const initialVendors: Vendor[] = [
  {
    id: 'VND-001',
    name: 'PT Aksara Cloud Nusantara',
    tier: 'Critical',
    businessImpact: 'Critical',
    securityRating: 92,
    grade: 'A',
    lastAssessmentDate: '2026-03-15',
    questionnaireStatus: 'Completed',
    actionPlanStatus: 'Completed',
    riskOwner: 'Budi Santoso',
    contractEndDate: '2026-12-31',
    status: 'Active',
    description: 'Penyedia infrastruktur core cloud, database utama, dan API gateway eksternal.',
    likelihoodScore: 2,
    impactScore: 5,
    evidenceFiles: [
      { name: 'ISO_27001_Aksara_Cloud_2026.pdf', size: 2450000, uploadedAt: '2026-03-14T10:30:00Z' },
      { name: 'SOC_2_Type_II_Nusantara.pdf', size: 4890000, uploadedAt: '2026-03-15T14:20:00Z' }
    ]
  },
  {
    id: 'VND-002',
    name: 'PT Giga Solusi Integrasi',
    tier: 'High',
    businessImpact: 'High',
    securityRating: 78,
    grade: 'C',
    lastAssessmentDate: '2026-04-10',
    questionnaireStatus: 'Completed',
    actionPlanStatus: 'In Progress',
    riskOwner: 'IT Security',
    contractEndDate: '2027-06-30',
    status: 'Active',
    description: 'Vendor integrasi sistem pembayaran, core backend proxy, dan monitoring.',
    likelihoodScore: 4,
    impactScore: 4,
    evidenceFiles: [
      { name: 'Pentest_Report_PT_GSI_2025.pdf', size: 1200000, uploadedAt: '2026-04-09T08:15:00Z' }
    ]
  },
  {
    id: 'VND-003',
    name: 'PT Delta Siber Guard',
    tier: 'High',
    businessImpact: 'High',
    securityRating: 88,
    grade: 'B',
    lastAssessmentDate: '2026-01-20',
    questionnaireStatus: 'Completed',
    actionPlanStatus: 'Completed',
    riskOwner: 'Rian Hidayat',
    contractEndDate: '2026-11-15',
    status: 'Active',
    description: 'Penyedia layanan SOC Managed Service dan monitoring keamanan siber.',
    likelihoodScore: 2,
    impactScore: 4,
    evidenceFiles: []
  },
  {
    id: 'VND-004',
    name: 'PT Quantum Analitika',
    tier: 'Medium',
    businessImpact: 'High',
    securityRating: 54,
    grade: 'F',
    lastAssessmentDate: '2026-05-12',
    questionnaireStatus: 'Pending Review',
    actionPlanStatus: 'Open',
    riskOwner: 'Budi Santoso',
    contractEndDate: '2026-10-01',
    status: 'Active',
    description: 'Pemrosesan analitik marketing campaign, pemrosesan data non-sensitif nasabah.',
    likelihoodScore: 5,
    impactScore: 3,
    evidenceFiles: [
      { name: 'Self_Assessment_QA.pdf', size: 850000, uploadedAt: '2026-05-12T16:00:00Z' }
    ]
  },
  {
    id: 'VND-005',
    name: 'PT Prima Logistik Ekspres',
    tier: 'Low',
    businessImpact: 'Low',
    securityRating: 62,
    grade: 'D',
    lastAssessmentDate: '2026-02-18',
    questionnaireStatus: 'Completed',
    actionPlanStatus: 'In Progress',
    riskOwner: 'Amelia Putri',
    contractEndDate: '2027-02-28',
    status: 'Active',
    description: 'Layanan kurir berkas non-rahasia dan merchandise promosi.',
    likelihoodScore: 3,
    impactScore: 1,
    evidenceFiles: []
  },
  {
    id: 'VND-006',
    name: 'PT Nexus Talenta Global',
    tier: 'Medium',
    businessImpact: 'Medium',
    securityRating: 81,
    grade: 'B',
    lastAssessmentDate: '2026-05-02',
    questionnaireStatus: 'Completed',
    actionPlanStatus: 'Completed',
    riskOwner: 'Amelia Putri',
    contractEndDate: '2026-08-31',
    status: 'Active',
    description: 'Outsourcing HR dan platform rekrutmen karyawan eksternal.',
    likelihoodScore: 2,
    impactScore: 3,
    evidenceFiles: [
      { name: 'NDA_Talent_Nexus.pdf', size: 450000, uploadedAt: '2026-05-01T11:20:00Z' }
    ]
  },
  {
    id: 'VND-007',
    name: 'PT Veritas Prima Solusi',
    tier: 'Critical',
    businessImpact: 'Critical',
    securityRating: 48,
    grade: 'F',
    lastAssessmentDate: '2026-05-25',
    questionnaireStatus: 'In Progress',
    actionPlanStatus: 'Open',
    riskOwner: 'IT Security',
    contractEndDate: '2026-09-30',
    status: 'Active',
    description: 'Hosting cadangan (DRS) yang memuat backup enkripsi data transaksional.',
    likelihoodScore: 5,
    impactScore: 5,
    evidenceFiles: []
  },
  {
    id: 'VND-008',
    name: 'PT Apex Media Promosindo',
    tier: 'Low',
    businessImpact: 'Low',
    securityRating: 85,
    grade: 'B',
    lastAssessmentDate: '2025-12-10',
    questionnaireStatus: 'Completed',
    actionPlanStatus: 'Completed',
    riskOwner: 'Rian Hidayat',
    contractEndDate: '2026-07-31',
    status: 'Active',
    description: 'Event Organizer dan visual merchandising kantor cabang.',
    likelihoodScore: 1,
    impactScore: 1,
    evidenceFiles: []
  }
];

export const initialIncidents: Incident[] = [
  {
    id: 'INC-001',
    vendorId: 'VND-004',
    date: '2026-05-18',
    severity: 'P2',
    description: 'Kebocoran data kredensial testing staging marketing akibat kesalahan konfigurasi cloud bucket.',
    status: 'Closed'
  },
  {
    id: 'INC-002',
    vendorId: 'VND-007',
    date: '2026-05-26',
    severity: 'P1',
    description: 'Serangan ransomware yang mematikan endpoint server backup DRS selama 12 jam.',
    status: 'Open'
  },
  {
    id: 'INC-003',
    vendorId: 'VND-002',
    date: '2026-05-05',
    severity: 'P3',
    description: 'SLA integrasi API pembayaran drop di bawah 95% selama 3 jam beruntun.',
    status: 'Closed'
  }
];

export const initialActionPlans: ActionPlan[] = [
  {
    id: 'PLN-001',
    vendorId: 'VND-002',
    riskFinding: 'Kurangnya MFA untuk dashboard administrasi partner portal.',
    actionItem: 'Wajib menerapkan MFA (TOTP atau SMS Push) untuk semua admin portal dalam waktu 30 hari.',
    assignedTo: 'Andika (PT GSI)',
    dueDate: '2026-06-15',
    status: 'In Progress'
  },
  {
    id: 'PLN-002',
    vendorId: 'VND-007',
    riskFinding: 'Kebijakan backup tidak kredibel dan ketiadaan hasil audit penetration testing rutin.',
    actionItem: 'Melakukan penetration testing eksternal, melampirkan Executive Summary audit siber, dan mengaktifkan isolasi air-gap pada DRS backup.',
    assignedTo: 'Veritas InfoSec Team',
    dueDate: '2026-06-30',
    status: 'Open'
  },
  {
    id: 'PLN-003',
    vendorId: 'VND-004',
    riskFinding: 'Misalignment enkripsi database di cloud rest.',
    actionItem: 'Migrasi enkripsi AWS KMS dari AES-128 ke AES-256 Customer Managed Key.',
    assignedTo: 'Fahri (Marketing Analytics Owner)',
    dueDate: '2026-06-20',
    status: 'Open'
  },
  {
    id: 'PLN-004',
    vendorId: 'VND-005',
    riskFinding: 'Sertifikasi kepatuhan kurir fisik kedaluwarsa.',
    actionItem: 'Kirim salinan uji sertifikasi logistik terbaru untuk tahun 2026.',
    assignedTo: 'Amelia Putri',
    dueDate: '2026-04-15',
    status: 'Overdue'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    userEmail: 'Robby@company.com',
    actionType: 'CREATE_VENDOR',
    details: 'Berhasil mendaftarkan vendor baru: PT Veritas Prima Solusi.',
    timestamp: '2026-05-25T08:14:22Z',
    vendorId: 'VND-007'
  },
  {
    id: 'LOG-002',
    userEmail: 'Robby@company.com',
    actionType: 'UPDATE_SECURITY_RATING',
    details: 'Penyesuaian security rating PT Aksara Cloud Nusantara dari 90 menjadi 92 setelah verifikasi sertifikat SOC 2.',
    timestamp: '2026-05-26T10:11:05Z',
    vendorId: 'VND-001'
  },
  {
    id: 'LOG-003',
    userEmail: 'Robby@company.com',
    actionType: 'ADD_INCIDENT',
    details: 'Melaporkan insiden keamanan siber P1 Ransomware pada PT Veritas Prima Solusi.',
    timestamp: '2026-05-26T11:45:00Z',
    vendorId: 'VND-007'
  },
  {
    id: 'LOG-004',
    userEmail: 'Robby@company.com',
    actionType: 'EVIDENCE_UPLOAD',
    details: 'Selesai mengunggah bukti audit Pentest_Report_PT_GSI_2025.pdf untuk PT Giga Solusi Integrasi.',
    timestamp: '2026-05-27T03:40:12Z',
    vendorId: 'VND-002'
  }
];

export const templates: QuestionnaireTemplate[] = [
  {
    id: 'TMP-ISO27001',
    name: 'Kuesioner Standar Keamanan ISO 27001',
    framework: 'ISO/IEC 27001:2022',
    questions: [
      { id: 'Q1', text: 'Apakah perusahaan Anda memiliki Kebijakan Keamanan Informasi yang disetujui manajemen dan ditinjau secara berkala?', category: 'Keamanan Informasi', points: 20 },
      { id: 'Q2', text: 'Apakah autentikasi multi-faktor (MFA) diterapkan secara wajib untuk akses remote ke seluruh sistem yang menyimpan data sensitif?', category: 'Kontrol Akses', points: 20 },
      { id: 'Q3', text: 'Apakah Anda melakukan uji penetrasi (Penetration Test) independen secara reguler minimal setahun sekali?', category: 'Keamanan Teknis', points: 20 },
      { id: 'Q4', text: 'Apakah terdapat prosedur formal manajemen insiden keamanan untuk mendeteksi, merespons, dan melaporkan celah siber?', category: 'Manajemen Insiden', points: 20 },
      { id: 'Q5', text: 'Apakah dilakukan screening latar belakang (background checking) untuk semua karyawan yang terlibat dalam pengolahan data kami?', category: 'Keamanan SDM', points: 20 }
    ]
  },
  {
    id: 'TMP-GDPR',
    name: 'Kuesioner Kepatuhan Privasi Data GDPR & UU PDP',
    framework: 'GDPR / Undang-Undang Pelindungan Data Pribadi (UU PDP)',
    questions: [
      { id: 'Q1', text: 'Apakah seluruh data pribadi nasabah/pengguna dienkripsi baik saat transit (in transit) maupun saat disimpan (at rest)?', category: 'Proteksi Data', points: 20 },
      { id: 'Q2', text: 'Apakah Anda memiliki Data Protection Officer (DPO) yang ditunjuk secara khusus untuk mengawasi kepatuhan privasi?', category: 'Tata Kelola Data', points: 20 },
      { id: 'Q3', text: 'Apakah ada prosedur untuk menangani pengajuan hak subjek data (seperti hak untuk dihapus "right to be forgotten")?', category: 'Hak Subjek Data', points: 20 },
      { id: 'Q4', text: 'Apakah dilakukan penilaian dampak perlindungan data (DPIA) sebelum meluncurkan proses pemrosesan data berisiko tinggi?', category: 'Asesmen Dampak', points: 20 },
      { id: 'Q5', text: 'Apakah perusahaan menjamin bahwa tidak ada transfer data ke pihak ketiga tanpa persetujuan eksplisit atau perjanjian tertulis?', category: 'Keterbukaan Mandiri', points: 20 }
    ]
  }
];

export const historicalTrends: HistoricalTrendPoint[] = [
  { quarter: '24-Q3', avgSecurityRating: 73, criticalVendorsCount: 3, totalIncidents: 4 },
  { quarter: '24-Q4', avgSecurityRating: 74, criticalVendorsCount: 2, totalIncidents: 2 },
  { quarter: '25-Q1', avgSecurityRating: 77, criticalVendorsCount: 2, totalIncidents: 1 },
  { quarter: '25-Q2', avgSecurityRating: 73, criticalVendorsCount: 3, totalIncidents: 3 },
  { quarter: '25-Q3', avgSecurityRating: 75, criticalVendorsCount: 4, totalIncidents: 2 },
  { quarter: '25-Q4', avgSecurityRating: 79, criticalVendorsCount: 3, totalIncidents: 1 },
  { quarter: '26-Q1', avgSecurityRating: 81, criticalVendorsCount: 2, totalIncidents: 1 },
  { quarter: '26-Q2', avgSecurityRating: 76, criticalVendorsCount: 3, totalIncidents: 3 }
];
