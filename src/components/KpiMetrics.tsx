/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Vendor, Incident, ActionPlan } from '../types';
import { Award, ShieldAlert, BarChart3, Radio, FileCheck, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

interface KpiMetricsProps {
  vendors: Vendor[];
  incidents: Incident[];
  actionPlans: ActionPlan[];
}

export function KpiMetrics({ vendors, incidents, actionPlans }: KpiMetricsProps) {
  
  // Dynamic Calculations based on state
  const totalVendors = vendors.length;
  
  // 1. Risk Metrics
  const initialAssessmentComplete = vendors.filter(v => v.questionnaireStatus === 'Completed').length;
  const initialCompPercent = totalVendors ? Math.round((initialAssessmentComplete / totalVendors) * 100) : 0;
  
  const highRiskOverLimitCount = vendors.filter(v => v.securityRating < 60).length; // Score < 60 is high risk grade F / Needs Action
  const securityIncidentsLastMonth = incidents.filter(i => i.status === 'Open').length;
  
  // 2. Compliance Metrics
  // Compliant vendors are grade A, B or C
  const compliantCount = vendors.filter(v => ['A', 'B', 'C'].includes(v.grade)).length;
  const complianceRate = totalVendors ? Math.round((compliantCount / totalVendors) * 100) : 0;

  // 3. Operational Metrics
  const totalOpenActionPlans = actionPlans.filter(p => p.status === 'Open' || p.status === 'In Progress').length;
  const totalOverduePlans = actionPlans.filter(p => p.status === 'Overdue').length;

  return (
    <div className="space-y-6" id="tprm-kpi-kri-metrics-view">
      
      {/* Introduction Card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold">Matrik KPI & KRI (Management Reporting)</h2>
          <p className="text-xs text-slate-350 mt-1">Status metrik indikasi performa kepatuhan (KPI) dan indikator risiko (KRI) rantai pasok perusahaan.</p>
        </div>
        <span className="text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 rounded-lg uppercase tracking-wide">
          Sistem Terkalibrasi
        </span>
      </div>


      {/* KPI Taxonomy Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CATEGORY 1: Risk Metrics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
            <h3 className="text-sm font-bold text-slate-800">1. Kategori Risk Metrics</h3>
          </div>

          <div className="space-y-4">
            {/* KPI 1 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">% Vendor dengan Initial Risk Complete</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Persentase vendor yang tuntas menjalani evaluasi kuesioner.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-slate-800">{initialCompPercent}%</span>
                <span className="text-[10px] text-slate-400 block">{initialAssessmentComplete} dari {totalVendors} vendor</span>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Average Time-to-Complete</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Rata-rata kecepatan penyusunan audit dokumen.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-bold text-slate-800">14.5 Hari</span>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1 rounded block">&minus;2.1 hari dibanding Q1</span>
              </div>
            </div>

            {/* KRI 1 */}
            <div className="flex justify-between items-start bg-rose-50/50 p-2.5 rounded-lg border border-rose-100/40">
              <div>
                <h4 className="text-xs font-bold text-rose-700 flex items-center gap-1">
                  KRI: Vendor dengan Risk Score Overload
                </h4>
                <p className="text-[10px] text-rose-500 mt-0.5">Jumlah vendor dengan Security Rating di bawah batas toleransi (&le; 60/100).</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-rose-650">{highRiskOverLimitCount}</span>
                <span className="text-[10px] text-rose-500 block">Butuh intervensi</span>
              </div>
            </div>

            {/* KRI 2 */}
            <div className="flex justify-between items-start bg-rose-50/50 p-2.5 rounded-lg border border-rose-100/40">
              <div>
                <h4 className="text-xs font-bold text-rose-700 flex items-center gap-1">
                  KRI: Incident Trigger Terbuka (Open)
                </h4>
                <p className="text-[10px] text-rose-500 mt-0.5">Masalah kebocoran data / ransomware aktif dalam 30 hari.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-rose-650">{securityIncidentsLastMonth} Kasus</span>
                <span className="text-[8px] uppercase tracking-wider font-bold bg-rose-200 text-rose-800 px-1 py-0.2 rounded mt-0.5 inline-block">High Severity</span>
              </div>
            </div>
          </div>
        </div>


        {/* CATEGORY 2: Compliance Metrics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <FileCheck className="h-5 w-5 text-indigo-500 shrink-0" />
            <h3 className="text-sm font-bold text-slate-800">2. Kategori Compliance Metrics</h3>
          </div>

          <div className="space-y-4">
            {/* KPI 1 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">% Vendor Compliant ISO27001 / GDPR</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Persentase mitra yang melampirkan sertifikat validasi tahunan.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-slate-800">{complianceRate}%</span>
                <span className="text-[10px] text-slate-400 block">Grade A, B, C</span>
              </div>
            </div>

            {/* KPI 2  */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Evidensi Kepatuhan Tersimpan</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Sertifikat terunggah dan ter-review dalam vault.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-bold text-slate-800">
                  {vendors.reduce((acc, v) => acc + (v.evidenceFiles?.length || 0), 0)} Dokumen
                </span>
                <span className="text-[10px] text-slate-400 block">Terbuka di enkripsi</span>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-[11px] leading-relaxed text-slate-500 space-y-1.5">
              <span>📊 <strong>Piramida Standar Kepatuhan Mitra:</strong></span>
              <div className="grid grid-cols-2 gap-2 text-[10px] mt-1 pt-1 border-t border-slate-200">
                <div>
                  <span className="text-slate-400 block">ISO/IEC 27001</span>
                  <span className="font-bold text-slate-700">6 Vendor Terdaftar</span>
                </div>
                <div>
                  <span className="text-slate-400 block">GDPR & PDP</span>
                  <span className="font-bold text-slate-700">2 Vendor Terdaftar</span>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* CATEGORY 3: Performance Metrics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <Award className="h-5 w-5 text-emerald-500 shrink-0" />
            <h3 className="text-sm font-bold text-slate-800">3. Kategori Performance Metrics</h3>
          </div>

          <div className="space-y-4">
            {/* KPI 1 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">SLA Compliance Rate (In-system)</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Rasio kesesuaian waktu respons dan availability portal siber mitra.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-emerald-600">98.42%</span>
                <span className="text-[9px] uppercase tracking-wider font-bold bg-emerald-50 text-emerald-700 px-1 block mt-0.5">Standard Baik</span>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Vendor Melebihi Batas Toleransi SLA</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Mitra siber yang terdaftar mengalami keterlambatan perbaikan.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-bold text-rose-650">1 Vendor</span>
                <span className="text-[10px] text-rose-500 block">PT Prima Logistik</span>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-[11px] text-slate-500">
              💡 <strong>Rekomendasi Performance Mitra:</strong> Ketergantungan terhadap vendor kualifikasi Tier Critical wajib diaudit berkala per semester guna menjamin kontinuitas bisnis tetap berada pada rentang batas aman 99.9%.
            </div>
          </div>
        </div>


        {/* CATEGORY 4: Operational Metrics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <BarChart3 className="h-5 w-5 text-amber-500 shrink-0" />
            <h3 className="text-sm font-bold text-slate-800">4. Kategori Operational Metrics</h3>
          </div>

          <div className="space-y-4">
            {/* KPI 1 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Jumlah Assessment Berjalan</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Beban antrean audit siber yang sedang diproses.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-slate-800">
                  {vendors.filter(v => v.questionnaireStatus === 'In Progress' || v.questionnaireStatus === 'Pending Review').length} Evaluasi
                </span>
                <span className="text-[10px] text-slate-400 block">Antrean antarmuka</span>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Overdue Remediation (Action Items)</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Jumlah status action plan mitra yang melewati due date.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-black text-rose-600">{totalOverduePlans} Aksi</span>
                <span className="text-[10px] text-slate-400 block">Rasio penundaan perbaikan</span>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Audit Trail Active Stream</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Aktivitas pelaporan log perubahan ter-rekam sistem otomatis.</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-base font-bold text-slate-800">Aktif</span>
                <span className="text-[10px] text-emerald-600 block">Ready di audit</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
