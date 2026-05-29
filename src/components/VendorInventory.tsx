/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Vendor, RiskTier, BusinessImpact, AssessmentStatus, ActionPlanStatus, VendorStatus } from '../types';
import { Search, Plus, Filter, FileText, Check, Trash2, Edit3, X, Mail, ShieldAlert, UploadCloud, FileCheck, AlertOctagon, TrendingUp } from 'lucide-react';

interface VendorInventoryProps {
  vendors: Vendor[];
  onAddVendor: (v: Omit<Vendor, 'id' | 'grade' | 'lastAssessmentDate' | 'questionnaireStatus' | 'actionPlanStatus' | 'evidenceFiles'>) => void;
  onUpdateVendor: (v: Vendor) => void;
  onDeleteVendor: (id: string) => void;
  onUploadEvidence: (vendorId: string, filename: string, size: number) => void;
  selectedVendorId: string | null;
  onSelectVendor: (v: Vendor | null) => void;
}

export function VendorInventory({
  vendors,
  onAddVendor,
  onUpdateVendor,
  onDeleteVendor,
  onUploadEvidence,
  selectedVendorId,
  onSelectVendor,
}: VendorInventoryProps) {
  
  // 1. Local State
  const [search, setSearch] = useState('');
  const [filterTier, setFilterTier] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterImpact, setFilterImpact] = useState<string>('All');
  
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form Fields State
  const [formName, setFormName] = useState('');
  const [formTier, setFormTier] = useState<RiskTier>('Medium');
  const [formImpact, setFormImpact] = useState<BusinessImpact>('Medium');
  const [formRating, setFormRating] = useState(70);
  const [formRiskOwner, setFormRiskOwner] = useState('');
  const [formContractEnd, setFormContractEnd] = useState('2026-12-31');
  const [formDescription, setFormDescription] = useState('');
  const [formLikelihood, setFormLikelihood] = useState(3);
  const [formImpactScore, setFormImpactScore] = useState(3);
  const [formStatus, setFormStatus] = useState<VendorStatus>('Active');

  // Drag and Drop State
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Selected Vendor reference
  const activeVendor = vendors.find(v => v.id === selectedVendorId) || null;

  // 2. Filter Operations
  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase()) || 
                          v.riskOwner.toLowerCase().includes(search.toLowerCase());
    const matchesTier = filterTier === 'All' || v.tier === filterTier;
    const matchesStatus = filterStatus === 'All' || v.status === filterStatus;
    const matchesImpact = filterImpact === 'All' || v.businessImpact === filterImpact;
    return matchesSearch && matchesTier && matchesStatus && matchesImpact;
  });

  // 3. Form Submission Handlers
  const handleOpenAdd = () => {
    setFormName('');
    setFormTier('Medium');
    setFormImpact('Medium');
    setFormRating(70);
    setFormRiskOwner('');
    setFormContractEnd('2026-12-31');
    setFormDescription('');
    setFormLikelihood(3);
    setFormImpactScore(3);
    setFormStatus('Active');
    setIsAdding(true);
    setIsEditing(false);
  };

  const handleOpenEdit = (v: Vendor) => {
    setFormName(v.name);
    setFormTier(v.tier);
    setFormImpact(v.businessImpact);
    setFormRating(v.securityRating);
    setFormRiskOwner(v.riskOwner);
    setFormContractEnd(v.contractEndDate);
    setFormDescription(v.description || '');
    setFormLikelihood(v.likelihoodScore);
    setFormImpactScore(v.impactScore);
    setFormStatus(v.status);
    setIsEditing(true);
    setIsAdding(false);
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formRiskOwner.trim()) {
      alert('Mohon lengkapi Nama Vendor dan Risk Owner!');
      return;
    }
    onAddVendor({
      name: formName,
      tier: formTier,
      businessImpact: formImpact,
      securityRating: Number(formRating),
      riskOwner: formRiskOwner,
      contractEndDate: formContractEnd,
      status: formStatus,
      description: formDescription,
      likelihoodScore: Number(formLikelihood),
      impactScore: Number(formImpactScore),
    });
    setIsAdding(false);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVendor) return;
    if (!formName.trim() || !formRiskOwner.trim()) {
      alert('Mohon lengkapi Nama Vendor dan Risk Owner!');
      return;
    }
    
    onUpdateVendor({
      ...activeVendor,
      name: formName,
      tier: formTier,
      businessImpact: formImpact,
      securityRating: Number(formRating),
      riskOwner: formRiskOwner,
      contractEndDate: formContractEnd,
      status: formStatus,
      description: formDescription,
      likelihoodScore: Number(formLikelihood),
      impactScore: Number(formImpactScore),
    });
    setIsEditing(false);
  };

  // 4. Evidence Files Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!activeVendor) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      onUploadEvidence(activeVendor.id, file.name, file.size);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeVendor) return;
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      onUploadEvidence(activeVendor.id, file.name, file.size);
    }
  };

  // 5. Stylers
  const getTierBadge = (tier: RiskTier) => {
    switch (tier) {
      case 'Critical': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Low': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="tprm-vendor-inventory-view">
      
      {/* LEFT & CENTER PANEL: Search, Filter, Vendor List Table */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Search controls card */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari vendor berdasarkan nama atau risk owner..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400"
              />
            </div>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-700 transition flex items-center gap-1.5 justify-center"
            >
              <Plus className="h-4 w-4" /> Tambah Vendor
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs pt-1 border-t border-slate-50 text-slate-500">
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium">Filter:</span>
            </div>
            
            {/* By Tier */}
            <div className="flex items-center gap-1">
              <span>Risiko:</span>
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-[11px] rounded px-1.5 py-0.5"
              >
                <option value="All">Semua Tier</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* By Impact */}
            <div className="flex items-center gap-1">
              <span>Impact:</span>
              <select
                value={filterImpact}
                onChange={(e) => setFilterImpact(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-[11px] rounded px-1.5 py-0.5"
              >
                <option value="All">Semua Impact</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* By Status */}
            <div className="flex items-center gap-1">
              <span>Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-[11px] rounded px-1.5 py-0.5"
              >
                <option value="All">Semua Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {filteredVendors.length !== vendors.length && (
              <button
                onClick={() => {
                  setSearch('');
                  setFilterTier('All');
                  setFilterImpact('All');
                  setFilterStatus('All');
                }}
                className="text-[10px] font-semibold text-rose-600 hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Vendors table card */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800">Daftar Inventaris Mitra</h3>
            <span className="font-mono text-xs text-slate-400 font-semibold">{filteredVendors.length} Hasil</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500">
              <thead className="text-[10px] text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100 select-none">
                <tr>
                  <th className="py-3 px-4">Metadata Vendor</th>
                  <th className="py-3 px-2">Risk Tier / Impact</th>
                  <th className="py-3 px-2 text-center">Security Rating</th>
                  <th className="py-3 px-2">Owner / Kontrak</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredVendors.map(vendor => {
                  const isSelected = selectedVendorId === vendor.id;
                  return (
                    <tr
                      key={vendor.id}
                      onClick={() => onSelectVendor(vendor)}
                      className={`hover:bg-slate-50/75 transition cursor-pointer ${isSelected ? 'bg-indigo-50/40 border-l-2 border-indigo-600' : ''}`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-850 flex items-center gap-1.5">
                          {vendor.name}
                          <span className="text-[9px] font-mono text-slate-400 font-bold bg-slate-100 px-1 py-0.2 rounded border border-slate-200">
                            {vendor.id}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">
                          Evaluasi Terakhir: {vendor.lastAssessmentDate}
                        </div>
                      </td>
                      <td className="py-3.5 px-2">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${getTierBadge(vendor.tier)}`}>
                            Tier: {vendor.tier}
                          </span>
                          <span className="text-[10px] text-slate-400 pl-1">
                            Impact: <span className="font-semibold text-slate-600">{vendor.businessImpact}</span>
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${
                            vendor.securityRating >= 80 ? 'text-emerald-700 bg-emerald-50' :
                            vendor.securityRating >= 60 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50'
                          }`}>
                            {vendor.securityRating}
                          </span>
                          <span className="text-[9px] font-mono font-bold text-slate-400 uppercase mt-0.5">Grade {vendor.grade}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-2">
                        <div className="text-slate-700 font-medium truncate max-w-[125px]">{vendor.riskOwner}</div>
                        <div className="text-[10px] text-slate-400 mt-1">Berakhir: {vendor.contractEndDate}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex flex-col gap-1.5 items-end justify-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold rounded-full ${vendor.status === 'Active' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-400 bg-slate-100'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${vendor.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                            {vendor.status}
                          </span>
                          <span className={`px-1.5 py-0.2 text-[9px] font-semibold border rounded ${
                            vendor.questionnaireStatus === 'Completed' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            vendor.questionnaireStatus === 'In Progress' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-500'
                          }`}>
                            {vendor.questionnaireStatus}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredVendors.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                      Tidak ada data vendor ditemukan. Coba reset pencarian Anda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>


      {/* RIGHT PANEL: Vendor details, Evidence drag drop upload, Add/Edit state forms */}
      <div className="space-y-4">
        
        {/* State 1: Adding a new vendor */}
        {isAdding && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-md space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Plus className="h-4.5 w-4.5 text-indigo-500" />
                Registrasi Vendor Baru
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitAdd} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama Vendor *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: PT Swakarsa Digital"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Risk Tier *</label>
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as RiskTier)}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                  >
                    <option value="Critical">Critical (Sangat Tinggi)</option>
                    <option value="High">High (Tinggi)</option>
                    <option value="Medium">Medium (Sedang)</option>
                    <option value="Low">Low (Rendah)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Business Impact *</label>
                  <select
                    value={formImpact}
                    onChange={(e) => setFormImpact(e.target.value as BusinessImpact)}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Likelihood (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formLikelihood}
                    onChange={(e) => setFormLikelihood(Number(e.target.value))}
                    className="w-full p-1 bg-white border border-slate-200 rounded text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Impact (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formImpactScore}
                    onChange={(e) => setFormImpactScore(Number(e.target.value))}
                    className="w-full p-1 bg-white border border-slate-200 rounded text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Risk Rating (0-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formRating}
                    onChange={(e) => setFormRating(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Tgl Berakhir Kontrak</label>
                  <input
                    type="date"
                    value={formContractEnd}
                    onChange={(e) => setFormContractEnd(e.target.value)}
                    className="w-full p-1.5 border border-slate-200 rounded-md focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Risk Owner (Penanggung Jawab) *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={formRiskOwner}
                  onChange={(e) => setFormRiskOwner(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Deskripsi & Peran Vendor</label>
                <textarea
                  placeholder="Isi deskripsi singkat mengenai keterlibatan data dan fungsonal vendor di sistem..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  className="w-full p-2 border border-slate-200 rounded-md focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
              >
                Simpan & Daftarkan Vendor
              </button>
            </form>
          </div>
        )}

        {/* State 2: Editing an existing vendor */}
        {isEditing && activeVendor && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-md space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Edit3 className="h-4.5 w-4.5 text-amber-500" />
                Ubah Metadata Vendor
              </h3>
              <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Nama Vendor *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: PT Swakarsa Digital"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Risk Tier</label>
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as RiskTier)}
                    className="w-full p-2 border border-slate-200 rounded-md focus:outline-none"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Business Impact</label>
                  <select
                    value={formImpact}
                    onChange={(e) => setFormImpact(e.target.value as BusinessImpact)}
                    className="w-full p-2 border border-slate-200 rounded-md"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Likelihood (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formLikelihood}
                    onChange={(e) => setFormLikelihood(Number(e.target.value))}
                    className="w-full p-1 bg-white border border-slate-200 rounded text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Impact (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formImpactScore}
                    onChange={(e) => setFormImpactScore(Number(e.target.value))}
                    className="w-full p-1 bg-white border border-slate-200 rounded text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Security Rating (0-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formRating}
                    onChange={(e) => setFormRating(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Status Keaktifan</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as VendorStatus)}
                    className="w-full p-2 border border-slate-200 rounded-md"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Tgl Selesai Kontrak</label>
                  <input
                    type="date"
                    value={formContractEnd}
                    onChange={(e) => setFormContractEnd(e.target.value)}
                    className="w-full p-1.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Risk Owner *</label>
                  <input
                    type="text"
                    required
                    value={formRiskOwner}
                    onChange={(e) => setFormRiskOwner(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Deskripsi & Peran Vendor</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  className="w-full p-2 border border-slate-200 rounded-md resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition"
              >
                Ubah Profil Vendor
              </button>
            </form>
          </div>
        )}

        {/* State 3: Displaying the details of a selected Vendor */}
        {!isAdding && !isEditing && activeVendor && (
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs divide-y divide-slate-100">
            
            {/* Header Block: Title, Controls */}
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-start gap-1">
                <div>
                  <span className="font-mono text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    {activeVendor.id}
                  </span>
                  <h3 className="text-base font-bold text-slate-800 mt-1">{activeVendor.name}</h3>
                </div>
                
                {/* Operations Tools */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(activeVendor)}
                    title="Ubah profil"
                    className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Yakin ingin menghapus vendor "${activeVendor.name}" dari sistem?`)) {
                        onDeleteVendor(activeVendor.id);
                        onSelectVendor(null);
                      }
                    }}
                    title="Hapus vendor"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => onSelectVendor(null)} className="text-slate-400 hover:text-slate-600 p-1">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50/75 p-2 rounded-lg italic">
                {activeVendor.description || 'Tidak ada deskripsi singkat untuk vendor ini.'}
              </p>
            </div>

            {/* Metadata Detail Rows */}
            <div className="p-5 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Risk Tier:</span>
                <span className={`inline-flex px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold rounded-md border ${getTierBadge(activeVendor.tier)}`}>
                  {activeVendor.tier}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Business Impact:</span>
                <span className="font-bold text-slate-700">{activeVendor.businessImpact}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Security Score & Grade:</span>
                <span className="font-mono font-bold text-slate-700 flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.2 rounded font-black ${activeVendor.securityRating >= 80 ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'}`}>
                    {activeVendor.securityRating}/100
                  </span>
                  <span>(Grade {activeVendor.grade})</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Risk Matrix Score:</span>
                <span className="font-mono font-bold text-slate-700">
                  {activeVendor.likelihoodScore} &times; {activeVendor.impactScore} = {activeVendor.likelihoodScore * activeVendor.impactScore}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Onboarding Status:</span>
                <span className="font-semibold text-slate-700">{activeVendor.questionnaireStatus}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Risk Owner:</span>
                <span className="font-semibold text-indigo-600 flex items-center gap-1">
                  <Mail className="h-3 w-3" /> {activeVendor.riskOwner}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Akhir Kontrak:</span>
                <span className="font-medium text-slate-700">{activeVendor.contractEndDate}</span>
              </div>
            </div>

            {/* Evidence Documents Upload Section (Supports click or drag and drop) */}
            <div className="p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileCheck className="h-4 w-4" /> Bukti Kepatuhan & Sertifikat
              </h4>

              {/* Drag & Drop Box */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                  isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                />
                <UploadCloud className="h-8 w-8 text-slate-400 mx-auto mb-1" />
                <p className="text-[11px] font-bold text-slate-700">Tarik berkas atau klik disini</p>
                <p className="text-[9px] text-slate-400 mt-0.5">Mendukung file PDF, SOC2, Audit Report</p>
              </div>

              {/* Uploaded Documents List */}
              <div className="space-y-1.5 font-sans mt-2">
                {activeVendor.evidenceFiles && activeVendor.evidenceFiles.length > 0 ? (
                  activeVendor.evidenceFiles.map((f, i) => (
                    <div key={i} className="flex justify-between items-center bg-slate-50 border border-slate-150 p-2 rounded-lg text-[10px]">
                      <div className="flex items-center gap-1.5 truncate max-w-[170px]">
                        <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-750 truncate">{f.name}</span>
                      </div>
                      <span className="font-mono text-slate-400 shrink-0">{formatBytes(f.size)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-slate-400 text-center italic py-2">Belum ada dokumen bukti yang terunggah.</p>
                )}
              </div>
            </div>

          </div>
        )}

        {/* State 4: Default fallback when no vendor is selected */}
        {!isAdding && !isEditing && !activeVendor && (
          <div className="bg-slate-50/50 rounded-xl p-6 text-center border border-dashed border-slate-200 text-slate-400 space-y-2">
            <Search className="h-10 w-10 mx-auto mb-1 text-slate-300" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Pratinjau Informasi Vendor</h4>
            <p className="text-[11px] leading-relaxed max-w-[200px] mx-auto">Click salah satu mitra dari tabel daftar di samping untuk meninjau informasi data dan daftar kuesioner audit.</p>
          </div>
        )}

      </div>

    </div>
  );
}
