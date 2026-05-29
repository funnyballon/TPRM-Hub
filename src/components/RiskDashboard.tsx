/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Vendor, Incident } from '../types';
import { AlertTriangle, ShieldCheck, ShieldAlert, CheckCircle2, TrendingUp, Users, Calendar } from 'lucide-react';

interface RiskDashboardProps {
  vendors: Vendor[];
  incidents: Incident[];
  onSelectVendor: (vendor: Vendor) => void;
  onChangeTab: (tab: string) => void;
}

export function RiskDashboard({ vendors, incidents, onSelectVendor, onChangeTab }: RiskDashboardProps) {
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null);

  // 1. Calculations
  const activeVendors = vendors.filter(v => v.status === 'Active');
  const avgRating = activeVendors.length
    ? Math.round(activeVendors.reduce((acc, v) => acc + v.securityRating, 0) / activeVendors.length)
    : 0;

  // Grade stats
  const grades = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  vendors.forEach(v => {
    if (grades[v.grade] !== undefined) {
      grades[v.grade]++;
    }
  });

  // Tier counts
  const tierCounts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  vendors.forEach(v => {
    if (tierCounts[v.tier] !== undefined) {
      tierCounts[v.tier]++;
    }
  });

  // Completion rate (Assessment Questionnaire status)
  const completedAssessments = vendors.filter(v => v.questionnaireStatus === 'Completed').length;
  const assessmentRate = vendors.length ? Math.round((completedAssessments / vendors.length) * 100) : 0;

  // Active Incidents last 30 days
  const activeIncidents = incidents.filter(i => i.status === 'Open').length;
  const closedIncidents = incidents.filter(i => i.status === 'Closed').length;

  // Top 5 High-risk Vendors (ordered by: impactScore * likelihoodScore DESC, then rating ASC)
  const getRiskScore = (v: Vendor) => v.likelihoodScore * v.impactScore;
  const topHighRiskVendors = [...vendors]
    .sort((a, b) => {
      const scoreDiff = getRiskScore(b) - getRiskScore(a);
      if (scoreDiff !== 0) return scoreDiff;
      return a.securityRating - b.securityRating;
    })
    .slice(0, 5);

  // 2. Custom Gauge Arc Parameters
  const radius = 50;
  const circumference = Math.PI * radius; // Semi-circle
  const strokeDashoffset = circumference - (avgRating / 100) * circumference;

  const getRatingColorClass = (rating: number) => {
    if (rating >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (rating >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getRatingStrokeColor = (rating: number) => {
    if (rating >= 80) return '#059669'; // Emerald
    if (rating >= 60) return '#d97706'; // Amber
    return '#dc2626'; // Rose
  };

  // 3. Risk Heatmap: Likelihood vs Impact Matrix
  // Both axes range from 1 (Low) to 5 (Critical)
  const cellGrid = Array.from({ length: 5 }, (_, i) => 5 - i); // [5, 4, 3, 2, 1] for Y-axis (Impact)
  const xValues = [1, 2, 3, 4, 5]; // [1, 2, 3, 4, 5] for X-axis (Likelihood)

  const getHeatmapColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score >= 15) return 'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-300'; // Critical/High Risk
    if (score >= 8) return 'bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-300';   // Medium Risk
    return 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-300';      // Low Risk
  };

  const getVendorsInCell = (likelihood: number, impact: number) => {
    return vendors.filter(v => v.likelihoodScore === likelihood && v.impactScore === impact);
  };

  return (
    <div className="space-y-6" id="tprm-risk-dashboard-view">
      
      {/* 1. Header Grid Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI Average Security Rating */}
        <div id="kpi-avg-rating" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-500">Avg Security Rating</span>
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="flex items-center space-x-6 py-1">
            {/* SVG Semi Donut Gauge */}
            <div className="relative w-24 h-16 flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-180 origin-center translate-y-3">
                {/* Track */}
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                />
                {/* Score Fill */}
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke={getRatingStrokeColor(avgRating)}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-5">
                <span className="text-2xl font-bold font-mono text-slate-800">{avgRating}</span>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Rating</span>
              </div>
            </div>

            <div className="flex-1">
              <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full border ${getRatingColorClass(avgRating)}`}>
                Grade {avgRating >= 85 ? 'Excellent' : avgRating >= 65 ? 'Satisfactory' : 'Needs Action'}
              </span>
              <p className="text-xs text-slate-400 mt-1.5 leading-tight">Berdasarkan data {activeVendors.length} vendor aktif</p>
            </div>
          </div>
        </div>

        {/* KPI Assessment Completion Rate */}
        <div id="kpi-completion-rate" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Assessment Completion</span>
            <CheckCircle2 className="h-5 w-5 text-indigo-500" />
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold text-slate-850 font-mono">{assessmentRate}%</span>
              <span className="text-xs text-slate-400 font-medium">{completedAssessments} dari {vendors.length} vendor</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all duration-700"
                style={{ width: `${assessmentRate}%` }}
              />
            </div>
            <button 
              onClick={() => onChangeTab('assessments')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center transition"
            >
              Kelola Assessment &rarr;
            </button>
          </div>
        </div>

        {/* KPI Incidents 30 Days */}
        <div id="kpi-incidents" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Security Incidents (30d)</span>
            <AlertTriangle className="h-5 w-5 text-rose-500" />
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold text-slate-850 font-mono text-rose-600">{activeIncidents}</span>
              <span className="text-xs text-slate-400 font-medium">{closedIncidents} terselesaikan</span>
            </div>
            <div className="flex items-center space-x-2 text-xs">
              {activeIncidents > 0 ? (
                <span className="text-rose-650 font-semibold bg-rose-55 px-2 py-0.5 rounded flex items-center gap-1">
                  🔴 {activeIncidents} Insiden Aktif
                </span>
              ) : (
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 font-semibold">
                  ✓ Sistem Aman
                </span>
              )}
            </div>
            <button 
              onClick={() => onChangeTab('reports')}
              className="text-xs font-semibold text-rose-650 hover:text-rose-800 transition"
            >
              Lihat Histori Insiden &rarr;
            </button>
          </div>
        </div>

        {/* KPI Vendors Managed */}
        <div id="kpi-vendors-count" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Total Managed Vendors</span>
            <Users className="h-5 w-5 text-slate-500" />
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-1 gap-y-2">
              <div>
                <span className="text-sm text-slate-400 block leading-tight">Critical / High</span>
                <span className="text-lg font-bold font-mono text-rose-650">
                  {tierCounts.Critical + tierCounts.High}
                </span>
              </div>
              <div>
                <span className="text-sm text-slate-400 block leading-tight">Medium / Low</span>
                <span className="text-lg font-bold font-mono text-slate-600">
                  {tierCounts.Medium + tierCounts.Low}
                </span>
              </div>
            </div>
            <button 
              onClick={() => onChangeTab('inventory')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-800 flex items-center transition"
            >
              Buka Inventori Vendor &rarr;
            </button>
          </div>
        </div>

      </div>


      {/* 2. Main Risk Area Grid: Heatmap (Left) & Grades + List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Risk Heatmap Panel */}
        <div id="tprm-risk-heatmap" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-slate-500" />
              TPRM Risk Heatmap
            </h3>
            <p className="text-xs text-slate-400">Pemetaan vendor secara dinamis berdasarkan matriks Likelihood vs Impact. Klik sel untuk melihat detail vendor.</p>
          </div>

          <div className="flex flex-col md:flex-row items-stretch gap-6">
            
            {/* Matrix Plotter */}
            <div className="flex-1">
              <div className="relative">
                {/* Y-axis label */}
                <div className="absolute -left-10 top-1/2 -rotate-90 transform -translate-y-1/2 text-xs font-bold uppercase tracking-widest text-slate-400 origin-center">
                  Impact (Dampak)
                </div>

                <div className="pl-4 pb-8">
                  {/* Heatmap Grid */}
                  <div className="grid grid-cols-5 gap-1.5" style={{ minHeight: '260px' }}>
                    {cellGrid.map((yVal) => {
                      return xValues.map((xVal) => {
                        const cellVendors = getVendorsInCell(xVal, yVal);
                        const isSelected = selectedCell?.x === xVal && selectedCell?.y === yVal;
                        
                        return (
                          <div
                            key={`cell-${xVal}-${yVal}`}
                            id={`heatmap-cell-${xVal}-${yVal}`}
                            onClick={() => setSelectedCell({ x: xVal, y: yVal })}
                            className={`p-1.5 border text-center rounded-lg flex flex-col justify-between cursor-pointer transition relative group ${getHeatmapColor(xVal, yVal)} ${isSelected ? 'ring-2 ring-slate-800 ring-offset-2 scale-102 z-10' : ''}`}
                          >
                            <span className="text-[10px] text-slate-400 font-mono text-left block leading-none select-none">
                              {xVal}x{yVal}
                            </span>
                            
                            <div className="flex flex-wrap gap-1 justify-center py-2">
                              {cellVendors.length > 0 ? (
                                <span className="font-mono text-sm font-black inline-flex items-center justify-center bg-white/70 px-2 py-0.5 rounded-full shadow-inner min-w-6">
                                  {cellVendors.length}
                                </span>
                              ) : (
                                <span className="text-xs opacity-0 group-hover:opacity-10 transition">0</span>
                              )}
                            </div>

                            {/* Tooltip on hover */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 text-white text-[10px] rounded p-2 pointer-events-none whitespace-nowrap shadow-md z-40">
                              <p className="font-bold">Cell {xVal}x{yVal} ({xVal * yVal >= 15 ? 'High Risk' : xVal * yVal >= 8 ? 'Medium' : 'Low'})</p>
                              <p>{cellVendors.length} Vendor Terdaftar</p>
                            </div>
                          </div>
                        );
                      });
                    })}
                  </div>

                  {/* X-axis label */}
                  <div className="grid grid-cols-5 text-center mt-2 font-mono text-xs text-slate-400 font-bold">
                    <span>1 (Low)</span>
                    <span>2</span>
                    <span>3 (Med)</span>
                    <span>4</span>
                    <span>5 (Critical)</span>
                  </div>
                  <div className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mt-3">
                    Likelihood (Kemungkinan)
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Cell Vendor List Panel */}
            <div className="w-full md:w-64 bg-slate-50 rounded-xl p-4 flex flex-col justify-between border border-slate-100">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Detail Vendor Terpilih
                </h4>
                
                {selectedCell ? (
                  <div>
                    <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200 mb-3">
                      <span className="text-xs text-slate-500">Koordinat:</span>
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-700">
                        Likelihood {selectedCell.x}, Impact {selectedCell.y}
                      </span>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {getVendorsInCell(selectedCell.x, selectedCell.y).length > 0 ? (
                        getVendorsInCell(selectedCell.x, selectedCell.y).map(v => (
                          <div
                            key={v.id}
                            onClick={() => onSelectVendor(v)}
                            className="p-2.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition flex flex-col gap-1 items-stretch"
                          >
                            <div className="flex justify-between items-center gap-1">
                              <span className="text-xs font-bold text-slate-800 truncate block flex-1">{v.name}</span>
                              <span className={`text-[10px] font-bold font-mono px-1 rounded ${v.securityRating >= 80 ? 'text-emerald-700 bg-emerald-50' : v.securityRating >= 60 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50'}`}>
                                {v.securityRating}
                              </span>
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>Tier: {v.tier}</span>
                              <span>Grade: {v.grade}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 text-center py-4 italic">Tidak ada vendor di koordinat ini.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-xs text-slate-400 italic">
                    <p>Pilih salah satu kotak grid pada heatmap untuk memfilter vendor.</p>
                  </div>
                )}
              </div>

              {/* Legends */}
              <div className="mt-4 pt-4 border-t border-slate-200 text-[10px] space-y-1.5 text-slate-500">
                <span className="font-bold uppercase tracking-wider block text-[9px] text-slate-400 mb-1">Risk Matrices:</span>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-rose-100 border border-rose-300 block"></span>
                  <span>Skor 15 - 25: Critical / High Risk</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300 block"></span>
                  <span>Skor 8 - 12: Medium Risk</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300 block"></span>
                  <span>Skor 1 - 6: Low Risk</span>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Grade Distribution Panel */}
        <div id="tprm-grade-distribution" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-slate-500" />
              Grade Distribution
            </h3>
            <p className="text-xs text-slate-400 mb-4">Distribusi nilai kepatuhan profil keamanan siber bagi seluruh mitra vendor.</p>
            
            {/* Visual Bars for A, B, C, D, F */}
            <div className="space-y-3">
              {(['A', 'B', 'C', 'D', 'F'] as const).map(grade => {
                const count = grades[grade];
                const percentage = vendors.length ? Math.round((count / vendors.length) * 100) : 0;
                
                // Color mapping
                const colorMap = {
                  A: 'bg-emerald-500',
                  B: 'bg-teal-500',
                  C: 'bg-amber-400',
                  D: 'bg-orange-400',
                  F: 'bg-rose-500'
                };

                return (
                  <div key={grade} className="flex items-center gap-3">
                    <span className="w-4 font-mono font-bold text-xs text-slate-600 text-center">{grade}</span>
                    <div className="flex-1 bg-slate-100 h-6.5 rounded-md overflow-hidden relative">
                      <div
                        className={`${colorMap[grade]} h-full transition-all duration-700`}
                        style={{ width: `${percentage}%` }}
                      />
                      <span className="absolute right-2 top-1 px-1 font-mono text-[10px] font-bold text-slate-700">
                        {count} ({percentage}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] text-slate-400 mt-4 leading-relaxed">
            📢 <strong>Skor Grade:</strong> A (&ge;90), B (80-89), C (70-79), D (60-69), F (&le;59). Standardisasi terikat dengan tata kelola sertifikasi siber.
          </div>
        </div>

      </div>


      {/* 3. Bottom Row: Top 5 High-Risk Vendors list (Left) & Active Security Incidents (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top 5 High-Risk Vendors */}
        <div id="tprm-high-risk-list" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-850 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                Daftar Top 5 Vendor Risiko Tertinggi
              </h3>
              <p className="text-xs text-slate-400">Diurutkan berdasarkan perkalian Likelihood x Impact secara menurun.</p>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
              Prioritas Tindak Lanjut
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500">
              <thead className="text-[10px] text-slate-400 uppercase tracking-wider bg-slate-50">
                <tr>
                  <th className="py-3 px-4 rounded-l-lg">Nama Vendor</th>
                  <th className="py-3 px-2">Tier</th>
                  <th className="py-3 px-2 text-center">Likelihood x Impact</th>
                  <th className="py-3 px-2 text-center">Rating</th>
                  <th className="py-3 px-4 text-right rounded-r-lg">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topHighRiskVendors.map(vendor => {
                  const rScore = getRiskScore(vendor);
                  const isHigh = rScore >= 15;
                  
                  return (
                    <tr key={vendor.id} className="hover:bg-slate-50/55 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{vendor.name}</div>
                        <div className="text-[10px] text-slate-400 italic mt-0.5 truncate max-w-[280px]">
                          {vendor.description || 'Tidak ada deskripsi'}
                        </div>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-md ${
                          vendor.tier === 'Critical' ? 'text-rose-700 bg-rose-50' :
                          vendor.tier === 'High' ? 'text-orange-700 bg-orange-50' : 'text-slate-700 bg-slate-100'
                        }`}>
                          {vendor.tier}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <span className={`inline-flex px-2 py-0.5 font-mono text-xs font-bold rounded ${
                          isHigh ? 'bg-rose-100 text-rose-800 font-black' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {vendor.likelihoodScore} &times; {vendor.impactScore} = {rScore}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                          vendor.securityRating >= 80 ? 'text-emerald-700 bg-emerald-50' : 
                          vendor.securityRating >= 60 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50'
                        }`}>
                          {vendor.securityRating} ({vendor.grade})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onSelectVendor(vendor)}
                          className="px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition"
                        >
                          Lihat Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Incident Summary Widget */}
        <div id="tprm-dashboard-incidents" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-500" />
              Laporan Keamanan (30 Hari)
            </h3>
            <p className="text-xs text-slate-400 mb-4 font-normal">Pemantauan kasus insiden siber yang terjadi pada rantai pasok dalam waktu 30 hari terakhir.</p>
            
            <div className="space-y-3 max-h-56 overflow-y-auto">
              {incidents.slice(0, 3).map(inc => {
                const affectedVendor = vendors.find(v => v.id === inc.vendorId);
                return (
                  <div key={inc.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5 hover:bg-slate-100 transition">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-slate-500 font-mono">{inc.id}</span>
                      <span className={`px-1.5 py-0.5 font-bold rounded ${
                        inc.severity === 'P1' ? 'text-rose-700 bg-rose-50' :
                        inc.severity === 'P2' ? 'text-orange-700 bg-orange-50' : 'text-slate-600 bg-slate-100'
                      }`}>
                        {inc.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">
                      {inc.description}
                    </p>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-200">
                      <span className="truncate max-w-[120px] block font-bold text-indigo-600">
                        {affectedVendor?.name || inc.vendorId}
                      </span>
                      <span>{inc.date}</span>
                    </div>
                    <div>
                      {inc.status === 'Open' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-650">
                          🔴 Belum Selesai (Open)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                          ✓ Terselesaikan (Closed)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              {incidents.length === 0 && (
                <p className="text-xs text-slate-400 italic text-center py-8">Tidak ada laporan insiden terkini.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => onChangeTab('reports')}
            className="w-full text-center py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition mt-4"
          >
            Lihat Rekap Seluruh Insiden
          </button>
        </div>

      </div>

    </div>
  );
}
