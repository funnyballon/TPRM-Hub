/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Vendor, Incident, ActionPlan, AuditLog, RiskTier, BusinessImpact } from './types';
import { initialVendors, initialIncidents, initialActionPlans, initialAuditLogs, getGrade } from './mockData';

export function useTPRMState() {
  const [gasUrl, setGasUrl] = useState<string>(() => {
    return localStorage.getItem('tprm_gas_url') || '';
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const data = localStorage.getItem('tprm_vendors');
    return data ? JSON.parse(data) : initialVendors;
  });

  const [incidents, setIncidents] = useState<Incident[]>(() => {
    const data = localStorage.getItem('tprm_incidents');
    return data ? JSON.parse(data) : initialIncidents;
  });

  const [actionPlans, setActionPlans] = useState<ActionPlan[]>(() => {
    const data = localStorage.getItem('tprm_action_plans');
    return data ? JSON.parse(data) : initialActionPlans;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const data = localStorage.getItem('tprm_audit_logs');
    return data ? JSON.parse(data) : initialAuditLogs;
  });

  // Save GAS URL to LocalStorage when changed
  useEffect(() => {
    localStorage.setItem('tprm_gas_url', gasUrl);
  }, [gasUrl]);

  // Sync state to localStorage as optimistic fallback
  useEffect(() => {
    localStorage.setItem('tprm_vendors', JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    localStorage.setItem('tprm_incidents', JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem('tprm_action_plans', JSON.stringify(actionPlans));
  }, [actionPlans]);

  useEffect(() => {
    localStorage.setItem('tprm_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Read all tables from Google Sheets on startup or URL configuration change
  useEffect(() => {
    if (!gasUrl) return;

    let active = true;
    async function loadDataFromGas() {
      setIsSyncing(true);
      setSyncError(null);
      try {
        // We use query parameter action=getAllData
        const res = await fetch(`${gasUrl}?action=getAllData`);
        const result = await res.json();
        
        if (!active) return;

        if (result.status === 'success') {
          if (Array.isArray(result.vendors)) setVendors(result.vendors);
          if (Array.isArray(result.incidents)) setIncidents(result.incidents);
          if (Array.isArray(result.actionPlans)) setActionPlans(result.actionPlans);
          if (Array.isArray(result.auditLogs)) setAuditLogs(result.auditLogs);
          console.log('Successfully synchronized database with Google Sheets!');
        } else {
          setSyncError(result.message || 'Gagal sinkronisasi data dari Google Sheets.');
        }
      } catch (err: any) {
        if (active) {
          setSyncError(`Koneksi gagal. Pastikan URL Web App benar dan opsi "Who has access" adalah "Anyone". Error: ${err.message}`);
        }
      } finally {
        if (active) setIsSyncing(false);
      }
    }

    loadDataFromGas();
    return () => {
      active = false;
    };
  }, [gasUrl]);

  // POST Dispatcher Helper
  const sendToSheet = async (action: string, payload: any) => {
    if (!gasUrl) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      // Modern browsers handle redirects for simple requests containing text/plain best with GAS
      const response = await fetch(gasUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8' // Bypasses preflight checks
        },
        body: JSON.stringify({ action, data: payload })
      });
      const resVal = await response.json();
      if (resVal.status !== 'success') {
        console.warn('Google Sheet write warning:', resVal.message);
        setSyncError(`Peringatan Google Sheets: ${resVal.message}`);
      }
    } catch (err: any) {
      console.error('Failed to dispatch record write to Google Sheets:', err);
      setSyncError(`Gagal mengirim data ke Google Sheets: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  // General Log Helper
  const logActivity = (actionType: string, details: string, vendorId?: string) => {
    const entry: AuditLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      userEmail: 'Robbysampoerna@gmail.com', // Extracted from metadata
      actionType,
      details,
      timestamp: new Date().toISOString(),
      vendorId,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    sendToSheet('logActivity', entry);
  };

  // Vendor Operations
  const addVendor = (newVen: Omit<Vendor, 'id' | 'grade' | 'lastAssessmentDate' | 'questionnaireStatus' | 'actionPlanStatus' | 'evidenceFiles'>) => {
    const id = `VND-${String(vendors.length + 1).padStart(3, '0')}`;
    const grade = getGrade(newVen.securityRating);
    const vendor: Vendor = {
      ...newVen,
      id,
      grade,
      lastAssessmentDate: new Date().toISOString().slice(0, 10),
      questionnaireStatus: 'Not Started',
      actionPlanStatus: 'Open',
      evidenceFiles: [],
    };
    setVendors((prev) => [...prev, vendor]);
    sendToSheet('addVendor', vendor);
    logActivity('CREATE_VENDOR', `Berhasil mendaftarkan vendor baru: ${vendor.name} (${id})`, id);
  };

  const updateVendor = (updated: Vendor) => {
    updated.grade = getGrade(updated.securityRating);
    setVendors((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    sendToSheet('updateVendor', updated);
    logActivity('UPDATE_VENDOR', `Memperbarui profil / metadata vendor: ${updated.name}`, updated.id);
  };

  const deleteVendor = (id: string) => {
    const target = vendors.find((v) => v.id === id);
    if (!target) return;
    setVendors((prev) => prev.filter((v) => v.id !== id));
    sendToSheet('deleteVendor', { id });
    logActivity('DELETE_VENDOR', `Menghapus vendor dari inventaris: ${target.name}`, id);
  };

  // Incident Operations
  const addIncident = (inc: Omit<Incident, 'id'>) => {
    const id = `INC-${String(incidents.length + 1).padStart(3, '0')}`;
    const incident: Incident = { ...inc, id };
    setIncidents((prev) => [incident, ...prev]);
    sendToSheet('addIncident', incident);

    // Automatically update action plan status state on Vendor is affected
    const targetVendor = vendors.find((v) => v.id === inc.vendorId);
    if (targetVendor) {
      logActivity('ADD_INCIDENT', `Menambahkan insiden keamanan (${inc.severity}): ${inc.description}`, inc.vendorId);
    }
  };

  const closeIncident = (id: string) => {
    setIncidents((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          const updatedInc = { ...i, status: 'Closed' as const };
          sendToSheet('closeIncident', updatedInc);
          logActivity('CLOSE_INCIDENT', `Menyelesaikan insiden ${id}: ${i.description}`, i.vendorId);
          return updatedInc;
        }
        return i;
      })
    );
  };

  // Action Plans Operations
  const addActionPlan = (plan: Omit<ActionPlan, 'id'>) => {
    const id = `PLN-${String(actionPlans.length + 1).padStart(3, '0')}`;
    const actionPlan: ActionPlan = { ...plan, id };
    setActionPlans((prev) => [...prev, actionPlan]);
    sendToSheet('addActionPlan', actionPlan);
    logActivity('CREATE_ACTION_PLAN', `Membuat Action Plan baru: ${plan.actionItem}`, plan.vendorId);
  };

  const updateActionPlanStatus = (id: string, status: ActionPlan['status']) => {
    setActionPlans((prev) =>
      prev.map((ap) => {
        if (ap.id === id) {
          const updatedAp = { ...ap, status };
          sendToSheet('updateActionPlanStatus', updatedAp);
          logActivity('UPDATE_ACTION_PLAN', `Mengubah status Action Plan ${id} menjadi ${status}`, ap.vendorId);
          return updatedAp;
        }
        return ap;
      })
    );
  };

  // Evidence upload simulator
  const uploadEvidence = (vendorId: string, filename: string, size: number) => {
    setVendors((prev) => {
      const updated = prev.map((v) => {
        if (v.id === vendorId) {
          const files = v.evidenceFiles || [];
          const updatedFiles = [...files, { name: filename, size, uploadedAt: new Date().toISOString() }];
          const updatedVendor = { ...v, evidenceFiles: updatedFiles };
          sendToSheet('updateVendor', updatedVendor);
          return updatedVendor;
        }
        return v;
      });
      return updated;
    });
    logActivity('EVIDENCE_UPLOAD', `Selesai mengunggah bukti audit "${filename}"`, vendorId);
  };

  // Automated Questionnaire Scoring & Assessment Completion
  const submitAssessment = (vendorId: string, templateId: string, score: number, answersCount: { yes: number, no: number }) => {
    setVendors((prev) => {
      const updated = prev.map((v) => {
        if (v.id === vendorId) {
          const updatedVendor = {
            ...v,
            securityRating: score,
            grade: getGrade(score),
            questionnaireStatus: 'Completed' as const,
            lastAssessmentDate: new Date().toISOString().slice(0, 10),
          };
          sendToSheet('submitAssessment', updatedVendor);
          return updatedVendor;
        }
        return v;
      });
      return updated;
    });
    logActivity(
      'SUBMIT_ASSESSMENT',
      `Menyelesaikan evaluasi kuesioner (${templateId}) dengan skor otomatis: ${score}/100 (Yes: ${answersCount.yes}, No: ${answersCount.no})`,
      vendorId
    );
  };

  // Onboarding Status Change
  const updateOnboardingStatus = (vendorId: string, status: Vendor['questionnaireStatus']) => {
    setVendors((prev) => {
      const updated = prev.map((v) => {
        if (v.id === vendorId) {
          const updatedVendor = { ...v, questionnaireStatus: status };
          sendToSheet('updateOnboardingStatus', updatedVendor);
          return updatedVendor;
        }
        return v;
      });
      return updated;
    });
    logActivity('ONBOARDING_WORKFLOW', `Mengubah status onboarding/assessment ke: ${status}`, vendorId);
  };

  // Reset Storage & Sheets
  const resetAll = () => {
    setVendors(initialVendors);
    setIncidents(initialIncidents);
    setActionPlans(initialActionPlans);
    setAuditLogs(initialAuditLogs);
    localStorage.removeItem('tprm_vendors');
    localStorage.removeItem('tprm_incidents');
    localStorage.removeItem('tprm_action_plans');
    localStorage.removeItem('tprm_audit_logs');
    sendToSheet('writeAll', {
      vendors: initialVendors,
      incidents: initialIncidents,
      actionPlans: initialActionPlans,
      auditLogs: initialAuditLogs,
    });
    logActivity('SYSTEM_RESET', 'Mengatur ulang data dashboard ke data awal bawaan sistem.');
  };

  return {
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
    logActivity,
    resetAll,
  };
}
