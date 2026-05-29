/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Vendor, Incident, AuditLog } from '../types';
import { historicalTrends } from '../mockData';
import { FileText, Download, ShieldCheck, Clock, RefreshCw, Calendar, TrendingUp } from 'lucide-react';

interface AuditReportProps {
  vendors: Vendor[];
  incidents: Incident[];
  auditLogs: AuditLog[];
  onResetAllData: () => void;
}

export function AuditReport({ vendors, incidents, auditLogs, onResetAllData }: AuditReportProps) {
  
  // 1. One-Click Report Export (CSV Compiler)
  const handleExportCSV = () => {
    if (!vendors || vendors.length === 0) return;
    
    // Headers matching requirements
    const headers = [
      'Vendor ID',
      'Nama Vendor',
      'Tier/Kategori Risiko',
      'Business Impact',
      'Security Rating',
      'Grade',
      'Last Assessment Date',
      'Questionnaire Status',
      'Action Plan Status',
      'Risk Owner',
      'Contract End Date',
      'Status keaktifan'
    ];

    const rows = vendors.map(v => [
      v.id,
      `"${v.name.replace(/"/g, '""')}"`,
      v.tier,
      v.businessImpact,
      v.securityRating,
      v.grade,
      v.lastAssessmentDate,
      v.questionnaireStatus,
      v.actionPlanStatus,
      v.riskOwner,
      v.contractEndDate,
      v.status
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // Create blobs and trigger click download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TPRM_Vendor_Inventory_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Custom Draw Trend Area Graphic Parameters (Visualizing historical trends)
  const chartHeight = 160;
  const chartWidth = 500;
  const padding = 35;
  
  const minRating = 60;
  const maxRating = 100;
  const ratingRange = maxRating - minRating;

  // Render nodes coordinates
  const getCoordinates = () => {
    const pointsCount = historicalTrends.length;
    return historicalTrends.map((h, index) => {
      const x = padding + (index / (pointsCount - 1)) * (chartWidth - padding * 2);
      const ratio = (h.avgSecurityRating - minRating) / ratingRange;
      const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
      return { x, y, label: h.quarter, val: h.avgSecurityRating, incidents: h.totalIncidents };
    });
  };

  const trendPoints = getCoordinates();
  // SVG paths
  const linePath = trendPoints.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaPath = trendPoints.length > 0 
    ? `${linePath} L ${trendPoints[trendPoints.length - 1].x} ${chartHeight - padding} L ${trendPoints[0].x} ${chartHeight - padding} Z` 
    : '';

  return (
    <div className="space-y-6" id="tprm-audit-trail-reporting-view">
      
      {/* 1. Header Export block */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <FileText className="h-5 w-5 text-indigo-500" /> Executive One-Click Reporting
          </h3>
          <p className="text-xs text-slate-400 mt-1">Ekspor ringkasan ekosistem tata kelola siber mitra secara instan sesuai standar pelaporan (compliance report).</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition flex items-center gap-1.5 shrink-0 shadow-xs"
          >
            <Download className="h-4 w-4" /> Ekspor File Report (.CSV)
          </button>
          
          <button
            onClick={() => {
              if (confirm('Apakah Anda yakin ingin menyetel ulang seluruh data kembali ke kondisi demo awal?')) {
                onResetAllData();
              }
            }}
            className="px-3 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-xs font-bold transition flex items-center gap-1"
          >
            <RefreshCw className="h-4.5 w-4.5" /> Reset Data
          </button>
        </div>
      </div>


      {/* 2. Main content splits: Graphic Trend (Left) & Realtime Audit Trail (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Historical Trends custom SVG */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-slate-500" />
              Historical Trend (Rata-rata Rating Kepatuhan)
            </h3>
            <p className="text-xs text-slate-400">Tren kumulatif peningkatan rata-rata rating keamanan sistem mitra ditarik per kuartal (Q3 2024 &ndash; Q2 2026).</p>
          </div>

          {/* SVG line and area layout responsive container */}
          <div className="overflow-x-auto pt-2">
            <div style={{ width: '100%', minWidth: '460px' }}>
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible select-none">
                {/* Horizontal Guide grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                  const y = padding + ratio * (chartHeight - padding * 2);
                  const labelVal = Math.round(maxRating - ratio * ratingRange);
                  return (
                    <g key={index} className="opacity-20">
                      <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#64748b" strokeWidth="1" strokeDasharray="3,3" />
                      <text x={padding - 10} y={y + 3} textAnchor="end" className="fill-slate-500 font-mono text-[9px] font-bold">{labelVal}</text>
                    </g>
                  );
                })}

                {/* Area Gradient fill */}
                <defs>
                  <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#trendGradient)" />

                {/* Line draw */}
                <path d={linePath} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Data point indicators */}
                {trendPoints.map((p, index) => {
                  return (
                    <g key={index} className="group cursor-pointer">
                      <circle cx={p.x} cy={p.y} r="4.5" className="fill-white stroke-indigo-600 stroke-2 hover:r-6 transition" />
                      <text x={p.x} y={p.y - 8} textAnchor="middle" className="font-mono text-[9px] font-bold fill-slate-700 bg-white">
                        {p.val}
                      </text>
                      <text x={p.x} y={chartHeight - 10} textAnchor="middle" className="font-mono text-[9px] fill-slate-400 font-bold">
                        {p.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 grid grid-cols-3 gap-3 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block leading-tight">Q2 Avg Rating</span>
              <span className="font-mono font-bold text-indigo-650 text-base">76%</span>
            </div>
            <div className="border-x border-slate-200">
              <span className="text-[10px] text-slate-400 block leading-tight">Puncak Q1 Avg Rating</span>
              <span className="font-mono font-bold text-emerald-600 text-base">81%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block leading-tight">Insiden Kumulatif</span>
              <span className="font-mono font-bold text-rose-600 text-base">
                {historicalTrends.reduce((acc, h) => acc + h.totalIncidents, 0)} Kasus
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Timeline of Audit Logs */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="h-5 w-5 text-slate-500" />
                Daftar Activity Log Trail
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-500">Live Stream</span>
            </div>

            <div className="space-y-4 mt-4 max-h-[290px] overflow-y-auto pr-1">
              {auditLogs.map((log) => {
                let badgeColor = 'bg-slate-100 text-slate-700';
                if (log.actionType.includes('CREATE')) badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-100 border';
                if (log.actionType.includes('INCIDENT')) badgeColor = 'bg-rose-50 text-rose-700 border-rose-100 border';
                if (log.actionType.includes('ASSESSMENT')) badgeColor = 'bg-indigo-50 text-indigo-700 border-indigo-100 border';

                return (
                  <div key={log.id} className="relative pl-5 pb-1 border-l border-slate-200 text-xs">
                    {/* Node Dot */}
                    <div className="absolute -left-1.5 top-1 h-3.5 w-3.5 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-600"></div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className={`px-1.5 py-0.2 text-[8px] font-mono font-bold rounded ${badgeColor}`}>
                          {log.actionType}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono font-medium">
                          {log.timestamp.slice(11, 19)} - {log.timestamp.slice(0, 10)}
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed font-sans">{log.details}</p>
                      <div className="text-[9px] text-slate-400 font-semibold">
                        Oleh: {log.userEmail} {log.vendorId && `| Vendor: ${log.vendorId}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-400 text-center leading-relaxed font-mono">
            🛡️ LOG INTEGRITY ENFORCED &bull; CRYPTO SHA-256 SIMULATED
          </div>
        </div>

      </div>

    </div>
  );
}
