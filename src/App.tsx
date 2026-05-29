/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useTPRMState } from './useTPRMState';
import { RiskDashboard } from './components/RiskDashboard';
import { VendorInventory } from './components/VendorInventory';
import { AssessmentManagement } from './components/AssessmentManagement';
import { KpiMetrics } from './components/KpiMetrics';
import { AuditReport } from './components/AuditReport';
import { IntegrationGuide } from './components/IntegrationGuide';

// Icons
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Users, 
  ClipboardCheck, 
  BarChart3, 
  FileLock, 
  Database,
  RefreshCw,
  Clock,
  UserCheck
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);

  // Load custom global synchronized states
  const {
    vendors,
    incidents,
    actionPlans,
    auditLogs,
    gasUrl,
    setGasUrl,
    isSyncing,
    syncError,
    addVendor,
    updateVendor,
    deleteVendor,
    addIncident,
    closeIncident,
    addActionPlan,
    updateActionPlanStatus,
    uploadEvidence,
    submitAssessment,
    updateOnboardingStatus,
    resetAll,
    logActivity
  } = useTPRMState();

  // Navigation controller supporting deep linking from charts/cards
  const handleSelectVendorDeep = (vendor: any) => {
    setSelectedVendorId(vendor.id);
    setActiveTab('inventory');
  };

  // Helper mapping component rendering
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <RiskDashboard 
            vendors={vendors} 
            incidents={incidents} 
            onSelectVendor={handleSelectVendorDeep}
            onChangeTab={(tab) => setActiveTab(tab)}
          />
        );
      case 'inventory':
        return (
          <VendorInventory 
            vendors={vendors}
            onAddVendor={addVendor}
            onUpdateVendor={updateVendor}
            onDeleteVendor={deleteVendor}
            onUploadEvidence={uploadEvidence}
            selectedVendorId={selectedVendorId}
            onSelectVendor={(v) => setSelectedVendorId(v ? v.id : null)}
          />
        );
      case 'assessments':
        return (
          <AssessmentManagement 
            vendors={vendors}
            actionPlans={actionPlans}
            onAddActionPlan={addActionPlan}
            onUpdateActionPlanStatus={updateActionPlanStatus}
            onUpdateOnboardingStatus={updateOnboardingStatus}
            onSubmitAssessment={submitAssessment}
          />
        );
      case 'kpis':
        return (
          <KpiMetrics 
            vendors={vendors} 
            incidents={incidents} 
            actionPlans={actionPlans}
          />
        );
      case 'reports':
        return (
          <AuditReport 
            vendors={vendors} 
            incidents={incidents} 
            auditLogs={auditLogs}
            onResetAllData={resetAll}
          />
        );
      case 'guide':
        return (
          <IntegrationGuide 
            gasUrl={gasUrl} 
            setGasUrl={setGasUrl} 
            isSyncing={isSyncing} 
            syncError={syncError}
          />
        );
      default:
        return <div className="text-center py-10">Tab tidak ditemukan.</div>;
    }
  };

  // Safe variables for dynamic stats
  const activeCount = vendors.filter(v => v.status === 'Active').length;
  const criticalCount = vendors.filter(v => v.tier === 'Critical').length;
  const pendingReviewCount = vendors.filter(v => v.questionnaireStatus === 'Pending Review').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row overflow-hidden" id="tprm-app-container">
      
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0 justify-between">
        <div className="flex flex-col flex-1">
          {/* Logo branding block */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between md:block shrink-0">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-xs font-black">T</div>
                <h1 className="font-bold text-lg tracking-tight text-slate-950">TPRM <span className="text-indigo-600">Hub</span></h1>
              </div>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Risk Management Portal</p>
            </div>
            
            {/* Minimal Mobile menu summary */}
            <div className="md:hidden flex items-center gap-2">
              <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-1 rounded">
                Active: {activeCount}
              </span>
            </div>
          </div>

          {/* Navigation link elements with Clean Minimalism layout */}
          <nav className="py-4 space-y-0.5 flex-1 overflow-y-auto">
            
            {/* Dashboard Utama */}
            <button
              onClick={() => { setActiveTab('dashboard'); setSelectedVendorId(null); }}
              className={`w-full px-6 py-2.5 text-sm flex items-center gap-3 transition-colors cursor-pointer text-left ${
                activeTab === 'dashboard'
                  ? 'bg-slate-50 border-r-4 border-indigo-600 text-indigo-750 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard Utama</span>
            </button>

            {/* Vendor Inventory */}
            <button
              onClick={() => setActiveTab('inventory')}
              className={`w-full px-6 py-2.5 text-sm flex items-center gap-3 transition-colors cursor-pointer text-left ${
                activeTab === 'inventory'
                  ? 'bg-slate-50 border-r-4 border-indigo-600 text-indigo-750 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Vendor Inventory</span>
            </button>

            {/* Assessment Management */}
            <button
              onClick={() => setActiveTab('assessments')}
              className={`w-full px-6 py-2.5 text-sm flex items-center gap-3 transition-colors cursor-pointer text-left ${
                activeTab === 'assessments'
                  ? 'bg-slate-50 border-r-4 border-indigo-600 text-indigo-750 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>Assessment Tool</span>
            </button>

            {/* KPI Metrics */}
            <button
              onClick={() => setActiveTab('kpis')}
              className={`w-full px-6 py-2.5 text-sm flex items-center gap-3 transition-colors cursor-pointer text-left ${
                activeTab === 'kpis'
                  ? 'bg-slate-50 border-r-4 border-indigo-600 text-indigo-750 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>KPI & KRI Metrics</span>
            </button>

            {/* Audit Trail & Export */}
            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full px-6 py-2.5 text-sm flex items-center gap-3 transition-colors cursor-pointer text-left ${
                activeTab === 'reports'
                  ? 'bg-slate-50 border-r-4 border-indigo-600 text-indigo-750 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }`}
            >
              <FileLock className="w-4 h-4 shrink-0" />
              <span>Audit Reports</span>
            </button>

            {/* Skema Sheets & GAS */}
            <button
              onClick={() => setActiveTab('guide')}
              className={`w-full px-6 py-2.5 text-sm flex items-center gap-3 transition-colors cursor-pointer text-left ${
                activeTab === 'guide'
                  ? 'bg-slate-50 border-r-4 border-indigo-600 text-indigo-750 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
              }`}
            >
              <Database className="w-4 h-4 shrink-0" />
              <span>Skema Sheets & GAS</span>
            </button>

          </nav>
        </div>

        {/* Corporate login details footer */}
        <div className="p-6 border-t border-slate-100 shrink-0">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
            <p className="text-[10px] text-slate-400 font-bold uppercase mb-2 select-none">User Session</p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 text-xs font-black shrink-0">RS</div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-850 truncate">Robby@company.com</p>
                <p className="text-[10px] text-slate-400 truncate font-semibold">IT Security Lead</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT WRAPPER */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header layout matching sample mockup */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8 shrink-0">
          <h2 className="text-xs md:text-sm font-semibold text-slate-600 flex items-center flex-wrap">
            <span>Global Risk Perspective</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-900 font-bold uppercase tracking-tight">
              {activeTab === 'dashboard' && 'Dashboard Utama'}
              {activeTab === 'inventory' && 'Vendor Inventory'}
              {activeTab === 'assessments' && 'Assessment Tool'}
              {activeTab === 'kpis' && 'KPI & KRI Metrics'}
              {activeTab === 'reports' && 'Audit Reports'}
              {activeTab === 'guide' && 'Skema Sheets & GAS'}
            </span>
          </h2>
          
          <div className="flex items-center gap-4 text-xs">
            {/* Live Sync Status indicator */}
            <div className="flex items-center gap-2">
              {isSyncing ? (
                <div className="flex items-center gap-1 bg-amber-55/70 text-amber-800 px-2.5 py-0.8 rounded-full border border-amber-200 text-[10px] font-bold">
                  <RefreshCw className="h-3 w-3 animate-spin text-amber-600" />
                  <span>Syncing...</span>
                </div>
              ) : gasUrl ? (
                <div className="flex items-center gap-1 bg-emerald-50 text-emerald-750 px-2.5 py-0.8 rounded-full border border-emerald-200 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Live Sheet</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 bg-slate-105/85 text-slate-550 px-2.5 py-0.8 rounded-full border border-slate-200 text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                  <span>Offline Simulasi</span>
                </div>
              )}
            </div>

            {/* Live Count badge for high tier indicator */}
            <div className="hidden lg:flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>{activeCount} Active</span>
              </div>
              <div className="flex items-center gap-1.5 text-rose-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                <span>{criticalCount} Critical Tier</span>
              </div>
              {pendingReviewCount > 0 && (
                <div className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-bold border border-indigo-100">
                  {pendingReviewCount} Pending Review
                </div>
              )}
            </div>

            <div className="text-right">
              <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">Last Sync</p>
              <p className="text-xs font-semibold text-slate-700 font-mono">2026-05-29 14:50 UTC</p>
            </div>
          </div>
        </header>

        {/* Content canvas containing main frame portal */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-50">
          <div className="max-w-7xl mx-auto">
            {renderTabContent()}
          </div>
        </div>
      </main>

    </div>
  );
}
