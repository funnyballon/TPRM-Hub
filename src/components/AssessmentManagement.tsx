/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Vendor, QuestionnaireTemplate, ActionPlan, ActionPlanStatus, AssessmentStatus } from '../types';
import { templates } from '../mockData';
import { Kanban, FileEdit, ClipboardCheck, Play, Save, CheckCircle, AlertCircle, Plus, Calendar, User, Eye, RefreshCw, Layers } from 'lucide-react';

interface AssessmentManagementProps {
  vendors: Vendor[];
  actionPlans: ActionPlan[];
  onAddActionPlan: (plan: Omit<ActionPlan, 'id'>) => void;
  onUpdateActionPlanStatus: (id: string, status: ActionPlanStatus) => void;
  onUpdateOnboardingStatus: (vendorId: string, status: AssessmentStatus) => void;
  onSubmitAssessment: (vendorId: string, templateId: string, score: number, answersCount: { yes: number, no: number }) => void;
}

export function AssessmentManagement({
  vendors,
  actionPlans,
  onAddActionPlan,
  onUpdateActionPlanStatus,
  onUpdateOnboardingStatus,
  onSubmitAssessment,
}: AssessmentManagementProps) {

  // 1. View / Tab States
  const [activeSubTab, setActiveSubTab] = useState<'workflows' | 'questionnaires' | 'actions'>('workflows');

  // Form Questionnaire States
  const [selectedAssessmentVendor, setSelectedAssessmentVendor] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0].id);
  const [answers, setAnswers] = useState<Record<string, 'Yes' | 'No' | 'N/A'>>({});
  const [assessmentScore, setAssessmentScore] = useState<number | null>(null);

  // Form New Action Plan States
  const [showAddActionForm, setShowAddActionForm] = useState(false);
  const [actionVendorId, setActionVendorId] = useState('');
  const [actionFinding, setActionFinding] = useState('');
  const [actionItem, setActionItem] = useState('');
  const [actionAssignTo, setActionAssignTo] = useState('');
  const [actionDueDate, setActionDueDate] = useState('2026-06-30');

  // Load Template questions helper
  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  // 2. Interactive Calculator Scoring
  const handleCheckAnswer = (questionId: string, value: 'Yes' | 'No' | 'N/A') => {
    const updated = { ...answers, [questionId]: value };
    setAnswers(updated);

    // Dynamic Live Score Calculation
    // Only "Yes" answers contribute to points. "N/A" is excluded from tally/denominator.
    let totalPossible = 0;
    let gainedPoints = 0;

    activeTemplate.questions.forEach(q => {
      const ans = updated[q.id];
      if (ans !== 'N/A') {
        totalPossible += q.points;
        if (ans === 'Yes') {
          gainedPoints += q.points;
        }
      }
    });

    const percent = totalPossible > 0 ? Math.round((gainedPoints / totalPossible) * 100) : 0;
    setAssessmentScore(percent);
  };

  const handleStartNewAssessment = (vendorId: string) => {
    setSelectedAssessmentVendor(vendorId);
    setAnswers({});
    setAssessmentScore(0);
    setActiveSubTab('questionnaires');
  };

  const handleSaveAssessment = () => {
    if (!selectedAssessmentVendor) {
      alert('Mohon pilih Vendor terlebih dahulu!');
      return;
    }

    // Counts Yes/No
    let yesCount = 0;
    let noCount = 0;
    activeTemplate.questions.forEach(q => {
      const code = answers[q.id];
      if (code === 'Yes') yesCount++;
      if (code === 'No') noCount++;
    });

    const finalScore = assessmentScore !== null ? assessmentScore : 0;
    onSubmitAssessment(selectedAssessmentVendor, activeTemplate.id, finalScore, { yes: yesCount, no: noCount });
    alert('Asesmen kuesioner berhasil terhitung dan disimpan ke data siber vendor!');
    
    // Clear and redirect
    setSelectedAssessmentVendor('');
    setAnswers({});
    setAssessmentScore(null);
    setActiveSubTab('workflows');
  };

  const handleCreateActionPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionVendorId || !actionFinding.trim() || !actionItem.trim() || !actionAssignTo.trim()) {
      alert('Mohon isi dan lengkapi form Action Plan!');
      return;
    }

    onAddActionPlan({
      vendorId: actionVendorId,
      riskFinding: actionFinding,
      actionItem,
      assignedTo: actionAssignTo,
      dueDate: actionDueDate,
      status: 'Open'
    });

    // Clear form
    setActionVendorId('');
    setActionFinding('');
    setActionItem('');
    setActionAssignTo('');
    setShowAddActionForm(false);
  };

  // 3. Workflow Kanban groupings
  const columns: { status: AssessmentStatus; title: string; color: string }[] = [
    { status: 'Not Started', title: 'Onboarding / Not Started', color: 'border-t-2 border-slate-300' },
    { status: 'In Progress', title: 'Asesmen Dikirim / In Progress', color: 'border-t-2 border-amber-400' },
    { status: 'Pending Review', title: 'Menunggu Review Dokumentasi', color: 'border-t-2 border-indigo-400' },
    { status: 'Completed', title: 'Disetujui / Completed', color: 'border-t-2 border-emerald-500' }
  ];

  const getVendorsInStatus = (status: AssessmentStatus) => {
    return vendors.filter(v => v.questionnaireStatus === status);
  };

  return (
    <div className="space-y-6" id="tprm-assessment-management-view">
      
      {/* Tab Navigation header */}
      <div className="border-b border-slate-200">
        <div className="flex space-x-6">
          <button
            onClick={() => setActiveSubTab('workflows')}
            className={`pb-3 text-xs font-bold transition flex items-center gap-1.5 border-b-2 ${
              activeSubTab === 'workflows' ? 'border-slate-800 text-slate-850' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Layers className="h-4 w-4" /> Alur Onboarding (Due Diligence)
          </button>
          <button
            onClick={() => setActiveSubTab('questionnaires')}
            className={`pb-3 text-xs font-bold transition flex items-center gap-1.5 border-b-2 ${
              activeSubTab === 'questionnaires' ? 'border-slate-800 text-slate-850' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" /> Evaluasi & Kuesioner Risiko
          </button>
          <button
            onClick={() => setActiveSubTab('actions')}
            className={`pb-3 text-xs font-bold transition flex items-center gap-1.5 border-b-2 ${
              activeSubTab === 'actions' ? 'border-slate-800 text-slate-850' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <FileEdit className="h-4 w-4" /> Rencana Aksi (Action Plans)
          </button>
        </div>
      </div>


      {/* VIEW SUB-TAB 1: Due diligence workflow boards */}
      {activeSubTab === 'workflows' && (
        <div id="tprm-workflow-kanban" className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800">Manajemen Alur Kerja Onboarding (Due Diligence)</h3>
            <p className="text-xs text-slate-400 mt-1">Status kualifikasi proses pemeriksaan kepatuhan standar keamanan siber dari setiap vendor partner.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {columns.map(col => {
              const columnVendors = getVendorsInStatus(col.status);
              
              return (
                <div key={col.status} className={`bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col gap-3 min-h-[360px] ${col.color}`}>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{col.title}</span>
                    <span className="text-xs font-bold font-mono px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full">{columnVendors.length}</span>
                  </div>

                  <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[300px] pr-1">
                    {columnVendors.map(vendor => (
                      <div key={vendor.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-3xs hover:border-slate-350 transition space-y-3">
                        <div>
                          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                            <span>{vendor.id}</span>
                            <span>Rating: <strong className="text-slate-700">{vendor.securityRating}</strong></span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800 leading-tight mt-1">{vendor.name}</h4>
                          <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-bold border mt-2 ${
                            vendor.tier === 'Critical' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                            vendor.tier === 'High' ? 'text-orange-700 bg-orange-50 border-orange-200' : 'text-slate-600 bg-slate-100'
                          }`}>
                            Tier: {vendor.tier}
                          </span>
                        </div>

                        {/* Transition Controls */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between pointer-events-auto">
                          {col.status !== 'Completed' ? (
                            <button
                              onClick={() => {
                                let nextStatus: AssessmentStatus = 'Completed';
                                if (col.status === 'Not Started') nextStatus = 'In Progress';
                                else if (col.status === 'In Progress') nextStatus = 'Pending Review';
                                else if (col.status === 'Pending Review') nextStatus = 'Completed';
                                onUpdateOnboardingStatus(vendor.id, nextStatus);
                              }}
                              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 group transition"
                            >
                              Fase Berikutnya &rarr;
                            </button>
                          ) : (
                            <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-0.5 select-none">
                              ✓ Terverifikasi Selesai
                            </span>
                          )}

                          {col.status !== 'Completed' && col.status !== 'Not Started' && (
                            <button
                              onClick={() => {
                                let prevStatus: AssessmentStatus = 'Not Started';
                                if (col.status === 'Pending Review') prevStatus = 'In Progress';
                                else if (col.status === 'In Progress') prevStatus = 'Not Started';
                                onUpdateOnboardingStatus(vendor.id, prevStatus);
                              }}
                              className="text-[9px] text-slate-400 hover:text-rose-600 font-semibold"
                            >
                              Reset
                            </button>
                          )}
                        </div>

                        {col.status === 'Not Started' && (
                          <button
                            onClick={() => handleStartNewAssessment(vendor.id)}
                            className="w-full text-center py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-650 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 mt-1"
                          >
                            <Play className="h-3 w-3" /> Mulai Asesmen
                          </button>
                        )}
                      </div>
                    ))}

                    {columnVendors.length === 0 && (
                      <p className="text-[11px] text-slate-400 italic text-center py-12">Belum ada vendor di kolom ini.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}


      {/* VIEW SUB-TAB 2: Dynamic Questionnaire Simulation */}
      {activeSubTab === 'questionnaires' && (
        <div id="tprm-questionnaire-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Form left inputs & details */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <ClipboardCheck className="h-4.5 w-4.5 text-indigo-500" />
              Formula & Template Kuesioner
            </h3>
            <p className="text-xs text-slate-400">Pilih vendor sasaran dan template framework kepatuhan untuk merumuskan kalkulasi skor siber otomatis.</p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Cari Vendor Sasaran *</label>
                <select
                  value={selectedAssessmentVendor}
                  onChange={(e) => {
                    setSelectedAssessmentVendor(e.target.value);
                    setAnswers({});
                    setAssessmentScore(null);
                  }}
                  className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                >
                  <option value="">-- Pilih Vendor Mitra --</option>
                  {vendors.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.tier})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Standard / Keamanan Framework *</label>
                <div className="space-y-1.5 mt-1.5">
                  {templates.map(t => (
                    <label key={t.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-150 cursor-pointer hover:bg-slate-100 transition">
                      <input
                        type="radio"
                        name="template_select"
                        value={t.id}
                        checked={selectedTemplateId === t.id}
                        onChange={() => {
                          setSelectedTemplateId(t.id);
                          setAnswers({});
                          setAssessmentScore(null);
                        }}
                        className="text-indigo-650"
                      />
                      <div>
                        <p className="font-bold text-slate-755 leading-none">{t.framework}</p>
                        <p className="text-[10px] text-slate-400 mt-1 leading-normal">{t.name}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Display Result Score */}
              {assessmentScore !== null && (
                <div className="bg-slate-900 text-white p-4 rounded-xl text-center shadow-md space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Persentase Kepatuhan Keamanan</span>
                  <p className="text-3xl font-mono font-black text-emerald-400">{assessmentScore}%</p>
                  <span className="text-[10px] block text-slate-400 mt-1">
                    Grade Setara: <strong className="text-white">
                      {assessmentScore >= 90 ? 'A (Excellent)' : 
                       assessmentScore >= 80 ? 'B (Good)' :
                       assessmentScore >= 70 ? 'C (Average)' :
                       assessmentScore >= 60 ? 'D (Poor)' : 'F (Risk Alert)'}
                    </strong>
                  </span>
                </div>
              )}

              <button
                onClick={handleSaveAssessment}
                disabled={!selectedAssessmentVendor || assessmentScore === null}
                className={`w-full py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                  selectedAssessmentVendor && assessmentScore !== null
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                }`}
              >
                <Save className="h-4 w-4" /> Simpan Hasil Audit Sistem
              </button>
            </div>
          </div>

          {/* Form right question list checklists */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-10 -mx-5 px-5 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 font-mono">
                  Framework: {activeTemplate.framework}
                </span>
                <h3 className="text-sm font-bold text-slate-800 mt-1">{activeTemplate.name}</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">{activeTemplate.questions.length} Pertanyaan Uji</span>
            </div>

            <div className="space-y-4.5 max-h-[460px] overflow-y-auto pr-1">
              {activeTemplate.questions.map((q, index) => {
                const currentVal = answers[q.id] || '';
                
                return (
                  <div key={q.id} className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl space-y-2.5 hover:bg-slate-100/50 transition">
                    <div className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-slate-400 bg-slate-200 h-5.5 w-5.5 rounded-full flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">{q.category}</span>
                        <p className="text-xs text-slate-800 font-medium leading-relaxed">{q.text}</p>
                      </div>
                    </div>

                    {/* Radio Answer Toggle Switches */}
                    <div className="flex items-center gap-4 pl-8">
                      {(['Yes', 'No', 'N/A'] as const).map(option => (
                        <label key={option} className="flex items-center gap-1 text-xs cursor-pointer select-none">
                          <input
                            type="radio"
                            name={`ans-${q.id}`}
                            value={option}
                            checked={currentVal === option}
                            onChange={() => handleCheckAnswer(q.id, option)}
                            className="text-indigo-600 focus:ring-0"
                          />
                          <span className={`${
                            option === 'Yes' && currentVal === 'Yes' ? 'text-emerald-700 font-bold' :
                            option === 'No' && currentVal === 'No' ? 'text-rose-700 font-bold' :
                            option === 'N/A' && currentVal === 'N/A' ? 'text-slate-500 font-bold' : 'text-slate-500'
                          }`}>
                            {option}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="bg-indigo-50 border border-indigo-150 p-3 rounded-lg text-[11px] leading-relaxed text-indigo-750 flex items-start gap-2">
              <Eye className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <strong>Metodologi Perhitungan Otomatis:</strong> Setiap jawaban <strong>Yes</strong> menyumbang poin bobot, jawaban <strong>No</strong> bernilai 0, sedangkan <strong>N/A</strong> mengeliminasi pertanyaan dari batas sum total denominator sehingga tidak mengurangi representasi nilai validasi.
              </div>
            </div>

          </div>

        </div>
      )}


      {/* VIEW SUB-TAB 3: Remediation / Action Plans Tracking */}
      {activeSubTab === 'actions' && (
        <div id="tprm-action-plans-view" className="space-y-4">
          
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Pemantauan Remediasi & Tindak Lanjut (Action Plans)</h3>
              <p className="text-xs text-slate-400 mt-1">Daftar kesepakatan rencana aksi mitigasi celah keamanan siber untuk mitra-mitra siber yang bermasalah.</p>
            </div>
            <button
              onClick={() => setShowAddActionForm(!showAddActionForm)}
              className="px-3.5 py-1.5 bg-slate-800 text-white font-bold rounded-lg text-xs hover:bg-slate-700 transition flex items-center gap-1 shrink-0"
            >
              <Plus className="h-4 w-4" /> Tambah Kebutuhan Aksi
            </button>
          </div>

          {/* Collapsible Creator Form */}
          {showAddActionForm && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-md max-w-2xl">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5">
                Kirim Perintah Rencana Remediasi Baru
              </h4>
              
              <form onSubmit={handleCreateActionPlan} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Pilih Vendor Sasaran *</label>
                  <select
                    value={actionVendorId}
                    onChange={(e) => setActionVendorId(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-md"
                  >
                    <option value="">-- Pilih Vendor Mitra --</option>
                    {vendors.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Mitra Assignee / Assigned To *</label>
                  <input
                    type="text"
                    placeholder="Contoh: Tim IT Support GSI"
                    value={actionAssignTo}
                    onChange={(e) => setActionAssignTo(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Temuan Risiko (Risk Finding) *</label>
                  <input
                    type="text"
                    placeholder="Contoh: Proteksi endpoint server database di bawah standard industri siber"
                    value={actionFinding}
                    onChange={(e) => setActionFinding(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Rincian Perbaikan (Action Item) *</label>
                  <textarea
                    placeholder="Wajib melakukan migrasi siber, isolasi credential, audit siber..."
                    rows={2}
                    value={actionItem}
                    onChange={(e) => setActionItem(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Batas Waktu Target (Due Date)</label>
                  <input
                    type="date"
                    value={actionDueDate}
                    onChange={(e) => setActionDueDate(e.target.value)}
                    className="w-full p-1.5 border border-slate-200 rounded-md"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-bold transition"
                  >
                    Terbitkan Rencana Mandat
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Action item lists board cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {actionPlans.map(plan => {
              const vendor = vendors.find(v => v.id === plan.vendorId);
              
              return (
                <div key={plan.id} className="bg-white p-5 rounded-xl border border-slate-100 shadow-3xs flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-mono font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">{plan.id}</span>
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[8px] border ${
                        plan.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        plan.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        plan.status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 text-slate-550 border-slate-200'
                      }`}>
                        {plan.status}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-indigo-650 block truncate">
                        {vendor?.name || plan.vendorId}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 leading-tight mt-1.5">
                        {plan.riskFinding}
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{plan.actionItem}</p>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-1 text-[10px]">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <User className="h-3 w-3 shrink-0" />
                        <span><strong>Petugas:</strong> {plan.assignedTo}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span><strong>Due Date:</strong> {plan.dueDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Manual inline Status changers */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">Hubungi Status:</span>
                    <div className="flex gap-1">
                      {plan.status !== 'In Progress' && plan.status !== 'Completed' && (
                        <button
                          onClick={() => onUpdateOnboardingStatus && onUpdateActionPlanStatus(plan.id, 'In Progress')}
                          className="px-2 py-0.5 bg-slate-100 hover:bg-amber-50 hover:text-amber-700 rounded transition font-bold"
                        >
                          In Progress
                        </button>
                      )}
                      {plan.status !== 'Completed' && (
                        <button
                          onClick={() => onUpdateOnboardingStatus && onUpdateActionPlanStatus(plan.id, 'Completed')}
                          className="px-2 py-0.5 bg-indigo-50 text-indigo-650 hover:bg-emerald-600 hover:text-white rounded transition font-bold"
                        >
                          Tandai Selesai
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
}
