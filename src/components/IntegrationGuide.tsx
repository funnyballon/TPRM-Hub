/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, FileCode, CheckCircle2, Copy, AlertTriangle, CloudRain, ShieldAlert } from 'lucide-react';

interface IntegrationGuideProps {
  gasUrl: string;
  setGasUrl: (url: string) => void;
  isSyncing: boolean;
  syncError: string | null;
}

export function IntegrationGuide({ gasUrl, setGasUrl, isSyncing, syncError }: IntegrationGuideProps) {
  const [copied, setCopied] = useState(false);
  const [inputUrl, setInputUrl] = useState(gasUrl);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const appsScriptCode = `/**
 * Google Apps Script Web App Backend (Code.gs)
 * Menghubungkan Frontend TPRM dengan Google Sheets secara Real-Time.
 *
 * Cara Setup:
 * 1. Buat Google Sheet baru, lalu klik "Share" dan ubah izin akses menjadi "Anyone with the link".
 * 2. Salin ID Spreadsheet Anda dari URL bar browser.
 *    (Contoh URL: https://docs.google.com/spreadsheets/d/ID_DISINI/edit)
 * 3. Masukkan ID tersebut di variabel "SPREADSHEET_ID" di bawah ini.
 * 4. Buka menu Extensions > Apps Script, hapus semua kode bawaan lalu paste kode ini.
 * 5. Klik ikon Save, lalu pilih tombol "Deploy > New Deployment".
 * 6. Pilih tipe "Web App" (Aplikasi Web).
 * 7. Setelan Deployment:
 *    - Execute as: Me (Email Anda)
 *    - Who has access: Anyone (Siapa Saja)
 * 8. Klik Deploy dan salin URL Web App yang dihasilkan.
 * 9. Tempelkan URL tersebut ke kolom input di bawah ini pada sistem TPRM Anda.
 */

const SPREADSHEET_ID = "MASUKKAN_ID_SPREADSHEET_ANDA_DISINI";

// Pendeteksi CORS dan Request GET (Untuk memuat data ke Frontend)
function doGet(e) {
  const action = e.parameter.action;

  if (action === "getAllData") {
    try {
      initializeSheetsIfNotExist();
      const vendors = getSheetDataAsJson("VENDORS");
      const incidents = getSheetDataAsJson("INCIDENTS");
      const actionPlans = getSheetDataAsJson("ACTION_PLANS");
      const auditLogs = getSheetDataAsJson("AUDIT_LOG");
      
      const responsePayload = {
        status: "success",
        vendors: vendors,
        incidents: incidents,
        actionPlans: actionPlans,
        auditLogs: auditLogs
      };
      
      return ContentService.createTextOutput(JSON.stringify(responsePayload))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  return HtmlService.createHtmlOutput("<h3>TPRM Real-Time Sheets API is Active.</h3>")
    .setTitle("TPRM Supply Chain API");
}

// Handler Request POST (Untuk menulis and mengupdate database)
function doPost(e) {
  try {
    initializeSheetsIfNotExist();
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;
    const item = payload.data;
    
    let result = { status: "success" };

    if (action === "writeAll") {
      writeFullSheet("VENDORS", item.vendors);
      writeFullSheet("INCIDENTS", item.incidents);
      writeFullSheet("ACTION_PLANS", item.actionPlans);
      writeFullSheet("AUDIT_LOG", item.auditLogs);
    } 
    else if (action === "addVendor") {
      appendRowToSheet("VENDORS", item);
    } 
    else if (action === "updateVendor") {
      updateRowInSheet("VENDORS", "id", item.id, item);
    } 
    else if (action === "deleteVendor") {
      deleteRowFromSheet("VENDORS", "id", item.id);
    } 
    else if (action === "addIncident") {
      appendRowToSheet("INCIDENTS", item);
    } 
    else if (action === "closeIncident") {
      updateRowInSheet("INCIDENTS", "id", item.id, item);
    } 
    else if (action === "addActionPlan") {
      appendRowToSheet("ACTION_PLANS", item);
    } 
    else if (action === "updateActionPlanStatus") {
      updateRowInSheet("ACTION_PLANS", "id", item.id, item);
    } 
    else if (action === "submitAssessment") {
      updateRowInSheet("VENDORS", "id", item.id, item);
    }
    else if (action === "updateOnboardingStatus") {
      updateRowInSheet("VENDORS", "id", item.id, item);
    }
    else if (action === "logActivity") {
      appendRowToSheet("AUDIT_LOG", item);
    }
    else {
      result = { status: "error", message: "Aksi tidak dikenali: " + action };
    }

    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Membaca Sheet sebagai list JSON Object
function getSheetDataAsJson(sheetName) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const list = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const obj = {};
    headers.forEach((header, colIndex) => {
      let val = row[colIndex];
      if (header === "evidenceFiles" && val) {
        try { val = JSON.parse(val); } catch(e) { val = []; }
      } else if (header === "securityRating" || header === "likelihoodScore" || header === "impactScore") {
        val = Number(val) || 0;
      }
      obj[header] = val;
    });
    list.push(obj);
  }
  return list;
}

// Menulis baris data 
function appendRowToSheet(sheetName, obj) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const rowValues = headers.map(header => {
    let val = obj[header];
    if (header === "evidenceFiles") val = JSON.stringify(val || []);
    return val === undefined ? "" : val;
  });
  
  sheet.appendRow(rowValues);
}

// Mengupdate data baris
function updateRowInSheet(sheetName, keyColumnName, keyValue, newObj) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const keyColIndex = headers.indexOf(keyColumnName);
  if (keyColIndex === -1) return;
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyColIndex]) === String(keyValue)) {
      const rowIndex = i + 1;
      const rowRange = sheet.getRange(rowIndex, 1, 1, headers.length);
      const updatedRowValues = headers.map(header => {
        let val = newObj[header];
        if (header === "evidenceFiles") val = JSON.stringify(val || []);
        return val === undefined ? data[i][headers.indexOf(header)] : val;
      });
      rowRange.setValues([updatedRowValues]);
      break;
    }
  }
}

// Menghapus baris
function deleteRowFromSheet(sheetName, keyColumnName, keyValue) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const keyColIndex = headers.indexOf(keyColumnName);
  if (keyColIndex === -1) return;
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyColIndex]) === String(keyValue)) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
}

// Menulis ulang database seluruhnya saat reset
function writeFullSheet(sheetName, arrayData) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  
  if (arrayData && arrayData.length > 0) {
    arrayData.forEach(item => appendRowToSheet(sheetName, item));
  }
}

// Inisialisasi Database Sheet kosong otomatis
function initializeSheetsIfNotExist() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  const schemas = {
    "VENDORS": [
      "id", "name", "tier", "businessImpact", "securityRating", "grade",
      "lastAssessmentDate", "questionnaireStatus", "actionPlanStatus", "riskOwner",
      "contractEndDate", "status", "description", "likelihoodScore", "impactScore", "evidenceFiles"
    ],
    "INCIDENTS": ["id", "vendorId", "date", "severity", "description", "status"],
    "ACTION_PLANS": ["id", "vendorId", "riskFinding", "actionItem", "assignedTo", "dueDate", "status"],
    "AUDIT_LOG": ["id", "userEmail", "actionType", "details", "timestamp", "vendorId"]
  };
  
  for (let sheetName in schemas) {
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(schemas[sheetName]);
      sheet.getRange(1, 1, 1, schemas[sheetName].length)
        .setFontWeight("bold")
        .setBackground("#F1F5F9");
    }
  }
}
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setGasUrl(inputUrl.trim());
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3005);
  };

  return (
    <div className="space-y-6" id="tprm-integration-guide-view">
      
      {/* Overview Intro */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Database className="h-5 w-5 text-indigo-600" /> Koneksi database Real-Time Google Sheets
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed font-normal">
          Penyebab utama data pada Google Sheet tidak ada yang terupdate adalah karena aplikasi Client Vercel belum mengetahui letak alamat gerbang pintu <strong>Google Apps Script (GAS) Web App</strong> Anda. Selesaikan integrasi dengan memasukkan URL Web App di bawah ini.
        </p>
      </div>

      {/* Real-time Connector URL input block */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200">
        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-3 block">
          🔗 Pengaturan URL Google Apps Script Web App
        </h4>
        <form onSubmit={handleSaveUrl} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <input 
              type="url" 
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-800 outline-hidden focus:border-indigo-500 focus:bg-white transition"
              required
            />
            <button 
              type="submit"
              disabled={isSyncing}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition shadow-sm shrink-0 flex items-center justify-center gap-1.5"
            >
              {isSyncing ? 'Mencoba Menyambungkan...' : 'Simpan & Sambungkan'}
            </button>
          </div>

          {/* Connection Result HUD feedback */}
          {gasUrl && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`} />
                <span className="font-semibold text-slate-700">
                  Status: {isSyncing ? 'Mengkoneksikan Database...' : 'Terhubung Live ke Google Sheets'}
                </span>
              </div>
              <button 
                type="button"
                onClick={() => { setGasUrl(''); setInputUrl(''); }}
                className="text-rose-500 hover:underline font-bold text-[11px]"
              >
                Hapus & Disconnect
              </button>
            </div>
          )}

          {saveSuccess && (
            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-150 text-xs font-bold text-indigo-700">
              ✅ Konfigurasi URL disimpan! Aplikasi sedang mencoba menarik database dari Google Sheets Anda...
            </div>
          )}

          {syncError && (
            <div className="p-3 bg-rose-50 rounded-xl border border-rose-150 text-xs text-rose-700 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Error Koneksi Google Sheets:</p>
                <p className="text-[11px] leading-relaxed text-rose-600/90">{syncError}</p>
              </div>
            </div>
          )}
        </form>
      </div>


      {/* Main Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Table Column Structures Column (Width: 2/5) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-3">
              📚 Struktur Database Google Sheets
            </h4>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Anda tidak perlu membuat sheet kosong atau header satu per satu secara manual. Kode di sebelah kanan sudah dilengkapi dengan <strong>auto-initialization</strong>. Begitu Anda berhasil mendeploy dan menghubungkannya, skrip akan membuat 4 tabel sheets berikut lengkap dengan headernya jika belum ada:
            </p>

            <div className="space-y-3.5 text-xs">
              
              {/* Sheet VENDORS */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #1: <code className="text-indigo-600 font-mono text-[10px]">VENDORS</code>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Menyimpan daftar seluruh vendor, tingkat tiering, risk scores, status compliance, dan tautan file bukti audit.</p>
              </div>

              {/* Sheet INCIDENTS */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #2: <code className="text-indigo-600 font-mono text-[10px]">INCIDENTS</code>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Menampung daftar insiden keamanan (P1 - P4) yang dialami oleh vendor, status penutupan kasus, dan deskripsi kejadian.</p>
              </div>

              {/* Sheet ACTION_PLANS */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #3: <code className="text-indigo-600 font-mono text-[10px]">ACTION_PLANS</code>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Registrasi program remediasi, penanggung jawab, tanggal jatuh tempo, dan riwayat status action plan vendor.</p>
              </div>

              {/* Sheet AUDIT_LOG */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  📁 Sheet #4: <code className="text-indigo-600 font-mono text-[10px]">AUDIT_LOG</code>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Audit log historis otomatis yang mencatat aktivitas administrator Robby@company.com demi kepatuhan ISO 27001.</p>
              </div>

            </div>
          </div>
        </div>


        {/* Code view panel (Width: 3/5) */}
        <div id="tprm-gas-code-copy-panel" className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between" style={{ minHeight: '450px' }}>
            
            {/* Box Header Toolbar */}
            <div className="p-4 border-b border-slate-150 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <FileCode className="h-4.5 w-4.5 text-indigo-650" />
                <span className="text-xs font-bold text-slate-700">Skrip Code.gs (Real-Time API Backend)</span>
              </div>
              <button
                onClick={copyToClipboard}
                className="px-2.5 py-1.5 text-[11px] font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-lg transition flex items-center gap-1 shrink-0"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Salin Kode
                  </>
                )}
              </button>
            </div>

            {/* Code Field */}
            <div className="p-4 bg-slate-900 border-b border-indigo-950 flex-1 flex flex-col">
              <pre className="font-mono text-[9px] text-slate-300 leading-normal overflow-y-auto max-h-[380px] whitespace-pre p-3 bg-slate-950 rounded-xl border border-indigo-900">
                {appsScriptCode}
              </pre>
            </div>

            {/* Steps guidelines footer */}
            <div className="p-4 bg-indigo-55/80 text-[11px] text-indigo-750 leading-relaxed border-t border-indigo-150">
              💡 <strong>Langkah Penyambungan:</strong> Setelah menyalin dan menempelkan kode ini ke editor Apps Script, pastikan untuk menekan tombol <strong>Deploy &gt; New Deployment</strong> baru dan pilih tipe <strong>Web App</strong>. Lalu pastikan opsi <strong>Who has access</strong> dipilih menjadi <strong>Anyone</strong> untuk mengizinkan aplikasi client di Vercel bertransmisi data secara live.
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
