/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, FileCode, CheckCircle2, Copy, Terminal, ExternalLink } from 'lucide-react';

export function IntegrationGuide() {
  const [copied, setCopied] = useState(false);

  const appsScriptCode = `/**
 * Google Apps Script Backend (Code.gs)
 * Salin kode ini ke editor Apps Script Anda untuk menghubungkan Google Sheets dengan Frontend.
 * Deployment Settings:
 *   - Execute as: Me (Your account)
 *   - Who has access: Anyone / Anyone within your organization
 */

const SPREADSHEET_ID = "MASUKKAN_ID_SPREADSHEET_ANDA_DISINI";

// Endpoint API Web App utamanya
function doGet(e) {
  return HtmlService.createTemplateFromFile("index")
    .evaluate()
    .setTitle("TPRM Supply Chain System")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Inklusi file pembantu HTML
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// 1. GET ALL VENDORS (Membaca database Spreasheet 'VENDORS')
function getVendors() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName("VENDORS");
    const data = sheet.getDataRange().getValues();
    
    const headers = data[0];
    const vendors = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const vendor = {};
      headers.forEach((header, index) => {
        vendor[header] = row[index];
      });
      vendors.push(vendor);
    }
    return { status: "success", data: vendors };
  } catch (err) {
    return { status: "error", message: err.toString() };
  }
}

// 2. ADD VENDOR (Operasi menulis ke sheet 'VENDORS')
function addVendor(vendorData) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName("VENDORS");
    
    const nextId = "VND-" + String(sheet.getLastRow()).padStart(3, "0");
    const rating = Number(vendorData.securityRating);
    const grade = calculateGrade(rating);
    const timestamp = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd");
    
    sheet.appendRow([
      nextId,
      vendorData.name,
      vendorData.tier,
      vendorData.businessImpact,
      rating,
      grade,
      timestamp,
      "Not Started",
      "Open",
      vendorData.riskOwner,
      vendorData.contractEndDate,
      "Active",
      vendorData.description,
      Number(vendorData.likelihoodScore),
      Number(vendorData.impactScore)
    ]);
    
    writeAuditLog("CREATE_VENDOR", "Berhasil mendaftarkan vendor " + vendorData.name, nextId);
    return { status: "success", vendorId: nextId };
  } catch (err) {
    return { status: "error", message: err.toString() };
  }
}

// 3. SECURE AUDIT LOG LOADER
function writeAuditLog(actionType, details, vendorId) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName("AUDIT_LOG");
    const userEmail = Session.getActiveUser().getEmail() || "anonymous@company.com";
    const logId = "LOG-" + Date.now().toString().slice(-4);
    
    sheet.appendRow([
      logId,
      userEmail,
      actionType,
      details,
      new Date().toISOString(),
      vendorId || ""
    ]);
  } catch (err) {
    console.error("Gagal merekam audit log: " + err.toString());
  }
}

// Helper Rating Grade Converter
function calculateGrade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="tprm-integration-guide-view">
      
      {/* Overview Intro */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-2">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Database className="h-5 w-5 text-emerald-500" /> Blueprint Arsitektur Google Sheets & Apps Script
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed font-normal">
          Dashboard TPRM Anda siap untuk dihubungkan dengan <strong>Google Sheets</strong> sebagai server database terpusat dan <strong>Google Apps Script (GAS)</strong> sebagai gerbang API end-point. Dibawah ini susunan skema kolom Spreadsheet berserta baris kodenya.
        </p>
      </div>


      {/* Main Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Table Column Structures Column (Width: 2/5) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-650 flex items-center gap-1.5 mb-3">
              📚 Rekomendasi Struktur Kolom Google Sheets
            </h4>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Buat sebuah workbook Spreadsheet baru dengan isi <strong>6 tabel sheets</strong> sebagai berikut (pastikan penulisan header sama seperti huruf besar-kecil kunci):
            </p>

            <div className="space-y-3.5 text-xs">
              
              {/* Sheet VENDORS */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #1: <code className="text-indigo-650 font-mono text-[10px]">VENDORS</code>
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-mono text-[9px] text-slate-600">
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">vendor_id</span>
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">vendor_name</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">tier</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">business_impact</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">security_rating</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">grade</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">last_assessment</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">status_onboarding</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">risk_owner</span>
                </div>
              </div>

              {/* Sheet RISK_SCORES */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #2: <code className="text-indigo-650 font-mono text-[10px]">RISK_SCORES</code>
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-mono text-[9px] text-slate-600">
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">vendor_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">assessment_date</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">risk_score</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">security_rating</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">grade</span>
                </div>
              </div>

              {/* Sheet ASSESSMENTS */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #3: <code className="text-indigo-650 font-mono text-[10px]">ASSESSMENTS</code>
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-mono text-[9px] text-slate-600">
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">assessment_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">vendor_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">template_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">score</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">due_date</span>
                </div>
              </div>

              {/* Sheet INCIDENTS */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #4: <code className="text-indigo-650 font-mono text-[10px]">INCIDENTS</code>
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-mono text-[9px] text-slate-600">
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">incident_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">vendor_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">severity</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">description</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">status</span>
                </div>
              </div>

              {/* Sheet ACTION_PLANS */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #5: <code className="text-indigo-650 font-mono text-[10px]">ACTION_PLANS</code>
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-mono text-[9px] text-slate-600">
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">plan_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">vendor_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">risk_finding</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">action_item</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">assigned_to</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">due_date</span>
                </div>
              </div>

              {/* Sheet AUDIT_LOG */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #6: <code className="text-indigo-650 font-mono text-[10px]">AUDIT_LOG</code>
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-mono text-[9px] text-slate-600">
                  <span className="bg-slate-200 px-1 py-0.2 rounded border shadow-3xs">log_id</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">user_email</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">action_type</span>
                  <span className="bg-slate-100 px-1 py-0.2 rounded">timestamp</span>
                </div>
              </div>

            </div>
          </div>
        </div>


        {/* Code view panel (Width: 3/5) */}
        <div id="tprm-gas-code-copy-panel" className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden flex flex-col justify-between" style={{ minHeight: '450px' }}>
            
            {/* Box Header Toolbar */}
            <div className="p-4 border-b border-slate-150 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <FileCode className="h-4.5 w-4.5 text-indigo-500" />
                <span className="text-xs font-bold text-slate-700">Skrip Mandat: Code.gs (Apps Script)</span>
              </div>
              <button
                onClick={copyToClipboard}
                className="px-2.5 py-1 text-[11px] font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-md transition flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Salin Kode
                  </>
                )}
              </button>
            </div>

            {/* Code Field */}
            <div className="p-4 bg-slate-900 border-b border-indigo-950 flex-1 flex flex-col">
              <pre className="font-mono text-[10px] text-slate-300 leading-normal overflow-y-auto max-h-[360px] whitespace-pre p-2 bg-slate-950 rounded border border-indigo-900">
                {appsScriptCode}
              </pre>
            </div>

            {/* Steps guidelines footer */}
            <div className="p-4 bg-indigo-55/80 text-[11px] text-indigo-750 leading-relaxed border-t border-indigo-150">
              💡 <strong>Langkah Penyambungan:</strong> Untuk menyambungkan: Pada Apps Script editor, buka menu <strong>Deploy &gt; New Deployment</strong>, pilih tipe <strong>Web App</strong>, pasang pengaturan "Who has access: Anyone", lalu gunakan URL web app yang dihasilkan untuk memicu transmisi data real-time via <code className="font-bold">google.script.run</code>.
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
