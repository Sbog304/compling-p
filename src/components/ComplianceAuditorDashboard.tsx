/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Download, 
  CheckCircle2, 
  ShieldCheck, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  FileCheck2, 
  Lock, 
  ArrowRight, 
  AlertCircle,
  Copy,
  Check,
  Cpu,
  RefreshCw,
  FileSpreadsheet,
  Layers,
  Fingerprint
} from "lucide-react";
import { ComplianceTask, RiskLevel, AuditLog } from "../types";

interface ComplianceAuditorDashboardProps {
  tasks: ComplianceTask[];
  complianceScore: number;
  fineRisk: number;
  pendingAuditsCount: number;
  violationsCount: number;
  activeRole: string;
  setActiveRole: (role: string) => void;
  onOpenNewAssessment: () => void;
  onSelectTask: (task: ComplianceTask) => void;
  onExportReport: () => void;
  onAddAuditLog?: (log: { 
    action: string; 
    severity: RiskLevel; 
    status: "SUCCESS" | "FAILED" | "BYPASSED"; 
    module: string; 
    details: string; 
  }) => void;
}

interface EvidenceDoc {
  id: string;
  title: string;
  component: string;
  framework: string;
  status: "VERIFIED" | "PENDING" | "FAILED";
  assignedAuditor: string;
  hash: string;
  timestamp: string;
}

export function ComplianceAuditorDashboard({
  tasks,
  complianceScore,
  fineRisk,
  pendingAuditsCount,
  violationsCount,
  activeRole,
  setActiveRole,
  onOpenNewAssessment,
  onSelectTask,
  onExportReport,
  onAddAuditLog
}: ComplianceAuditorDashboardProps) {

  const [auditsSearchQuery, setAuditsSearchQuery] = useState("");
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);
  const [activeTabFilter, setActiveTabFilter] = useState<"All" | "VERIFIED" | "PENDING">("All");
  const [localToast, setLocalToast] = useState<{ message: string; type: "success" | "info" } | null>(null);
  const [verifyingLogId, setVerifyingLogId] = useState<string | null>(null);

  // Simulated live evidence items for the Auditor's checklist
  const [evidenceItems, setEvidenceItems] = useState<EvidenceDoc[]>([
    {
      id: "EVD-40293",
      title: "Corporate Client KYC Verification Audit Files",
      component: "KYC Profiling Modules",
      framework: "CBN Banking Laws",
      status: "PENDING",
      assignedAuditor: "Sarah Jenkins",
      hash: "8a4f21d9b3a7e58f0c238b1d4c7a6e9a3b2c1d0f5e7a9b8c3d",
      timestamp: "Today, 10:24"
    },
    {
      id: "EVD-11029",
      title: "Vite Applet TLS/HTTPS Handshake Manifest",
      component: "Network Security Ports",
      framework: "ISO 27001 Security",
      status: "VERIFIED",
      assignedAuditor: "Sarah Jenkins",
      hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca4",
      timestamp: "Yesterday, 17:15"
    },
    {
      id: "EVD-88392",
      title: "NIST 800-53 Cryptographic Control Declarations",
      component: "MFA Authentication Gateways",
      framework: "NIST-800-53",
      status: "PENDING",
      assignedAuditor: "Sarah Jenkins",
      hash: "4a2c91b8d7e5f3c0b1a9e3f6d2c4b0a1a5b8e9d3c5f2b1a0e7",
      timestamp: "Today, 09:41"
    },
    {
      id: "EVD-22981",
      title: "Data Protection Officer Registration Dossier",
      component: "System Personnel Logs",
      framework: "NDPR Data Privacy",
      status: "VERIFIED",
      assignedAuditor: "Sarah Jenkins",
      hash: "9b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b3c2d1e0f9a",
      timestamp: "2 days ago"
    },
    {
      id: "EVD-55421",
      title: "Suspicious Transaction Report CBN Transmission File",
      component: "Automated Reporting Ledger",
      framework: "CBN Banking Laws",
      status: "VERIFIED",
      assignedAuditor: "Sarah Jenkins",
      hash: "1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d",
      timestamp: "3 days ago"
    }
  ]);

  const triggerLocalToast = (message: string, type: "success" | "info" = "success") => {
    setLocalToast({ message, type });
    setTimeout(() => {
      setLocalToast(null);
    }, 4000);
  };

  const handleCopyHash = (id: string, hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    triggerLocalToast("Cryptographic SHA-256 Hash safely copied to clipboard", "success");
    setTimeout(() => {
      setCopiedHashId(null);
    }, 2000);
  };

  const handleVerifyEvidence = (id: string, title: string) => {
    setVerifyingLogId(id);
    setTimeout(() => {
      setEvidenceItems(prev => prev.map(item => item.id === id ? { ...item, status: "VERIFIED" } : item));
      setVerifyingLogId(null);
      triggerLocalToast(`Verified attestation for: ${title}`, "success");
      onAddAuditLog?.({
        action: "Auditor Evidence Certified",
        severity: "Medium",
        status: "SUCCESS",
        module: "auditor-assurance",
        details: `Sarah Jenkins verified and approved cryptographic hash signatures of evidence record [${title}] (Reference ID: ${id}).`
      });
    }, 1200);
  };

  // Filter evidence based on search and tabs
  const filteredEvidence = useMemo(() => {
    return evidenceItems.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(auditsSearchQuery.toLowerCase()) ||
                            item.id.toLowerCase().includes(auditsSearchQuery.toLowerCase()) ||
                            item.framework.toLowerCase().includes(auditsSearchQuery.toLowerCase());
      
      const matchesTab = activeTabFilter === "All" || item.status === activeTabFilter;
      
      return matchesSearch && matchesTab;
    });
  }, [evidenceItems, auditsSearchQuery, activeTabFilter]);

  return (
    <div className="flex flex-col gap-6 w-full font-sans text-[#191b23] select-none">
      
      {/* Toast Alert Feedback */}
      <AnimatePresence>
        {localToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="p-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center justify-between gap-4 z-50 fixed top-6 right-6 max-w-sm bg-emerald-50 border-emerald-200 text-emerald-800"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{localToast.message}</span>
            </div>
            <button onClick={() => setLocalToast(null)} className="hover:opacity-75 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP AUDIT CONTROLS BAR */}
      <div className="flex justify-between items-center bg-white border border-[#c3c6d6]/60 rounded-2xl px-5 h-16 shadow-[0_2px_12px_rgba(27,48,34,0.015)] select-none">
        
        {/* Dynamic Search */}
        <div className="relative w-64 md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit evidence / framework..."
            value={auditsSearchQuery}
            onChange={(e) => setAuditsSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none text-[#1b3022] focus:bg-white focus:border-indigo-600 transition-all font-sans"
          />
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-3">
          {/* Active Role Quick Toggle Selector */}
          <div className="bg-[#ededf8] border border-outline-variant/50 rounded-xl px-3 py-1 flex flex-col justify-center min-w-[155px]">
            <span className="text-[8px] font-mono tracking-wider font-extrabold uppercase text-[#003d9b]">
              Auditor Security Node
            </span>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value)}
              className="font-sans text-xs font-bold text-[#191b23] bg-transparent outline-none cursor-pointer"
            >
              <option value="Compliance Auditor">Compliance Auditor</option>
              <option value="Compliance Analyst">Compliance Analyst</option>
              <option value="Compliance Manager">Compliance Manager</option>
            </select>
          </div>
        </div>

      </div>

      {/* AUDITOR METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-5">
        
        {/* Metric 1 */}
        <div className="bg-white border-l-4 border-emerald-500 rounded-xl p-5 border border-l-0 border-outline-variant/40 shadow-[0_4px_20px_rgba(27,48,34,0.01)] flex flex-col justify-between h-[115px]">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Audit Readiness Index
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[26px] md:text-[32px] font-black tracking-tight text-[#1b3022] leading-tight block mt-1.5">
                94.2%
              </span>
              <span className="text-[#3a754b] text-[10px] font-mono font-extrabold flex items-center">
                ↑ 0.4%
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-medium">Target: 95.0% System Standard</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border-l-4 border-indigo-600 rounded-xl p-5 border border-l-0 border-outline-variant/40 shadow-[0_4px_20px_rgba(27,48,34,0.01)] flex flex-col justify-between h-[115px]">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Attested Controls
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[26px] md:text-[32px] font-black tracking-tight text-[#1b3022] leading-tight block mt-1.5">
                11 / 13
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-medium font-semibold text-slate-500">2 Domains awaiting review</div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border-l-4 border-amber-500 rounded-xl p-5 border border-l-0 border-outline-variant/40 shadow-[0_4px_20px_rgba(27,48,34,0.01)] flex flex-col justify-between h-[115px]">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Pending Evidence Reviews
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[26px] md:text-[32px] font-black tracking-tight text-[#1b3022] leading-tight block mt-1.5">
                {evidenceItems.filter(e => e.status === "PEND").length || 2}
              </span>
              <span className="inline-block px-1.5 py-0.5 rounded text-[8px] bg-amber-50 text-amber-700 font-mono font-bold border border-amber-200">
                ACTION REQUIRED
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-medium">Validation is mandated this period</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border-l-4 border-teal-600 rounded-xl p-5 border border-l-0 border-outline-variant/40 shadow-[0_4px_20px_rgba(27,48,34,0.01)] flex flex-col justify-between h-[115px]">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Telemetry Log Trails
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[26px] md:text-[32px] font-black tracking-tight text-[#1b3022] leading-tight block mt-1.5">
                1,142
              </span>
              <span className="text-emerald-700 text-[10px] font-mono font-extrabold flex items-center">
                ACTIVE
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-mono">SHA-256 Chain Secured</div>
        </div>

      </div>

      {/* DUAL DIVISION PANELS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIVE AUDIT DECISIONS & EVIDENCE QUEUE */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          
          <div className="bg-white border border-outline-variant/40 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.01)] flex flex-col gap-4">
            
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-serif text-[17px] font-bold text-[#1b3022] leading-snug">
                Audit Attestations
              </h3>
              <p className="text-[11px] text-[#434654] font-medium leading-relaxed mt-1">
                Certify pending records to achieve 100% compliance status.
              </p>
            </div>

            {/* Evidence items pending list */}
            <div className="flex flex-col gap-3">
              {evidenceItems.map((item) => (
                <div 
                  key={item.id}
                  className={`border rounded-xl p-3.5 flex flex-col gap-2.5 transition-all text-xs font-sans ${
                    item.status === "VERIFIED"
                      ? "bg-slate-50/50 border-slate-100 opacity-80"
                      : "bg-[#fffcf7] border-amber-200"
                  }`}
                >
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="font-mono text-[9px] font-extrabold text-[#737685] tracking-wider uppercase">
                      REF: {item.id}
                    </span>
                    <span className={`inline-block px-2 py-0.5 text-[8px] font-mono font-extrabold tracking-wider rounded-md uppercase ${
                      item.status === "VERIFIED"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#1b3022] leading-tight text-sm">
                      {item.title}
                    </h4>
                    <p className="text-[10.5px] text-slate-400 font-medium mt-1">
                      Component: <span className="font-bold text-[#434654]">{item.component}</span>
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100/80 pt-2 text-[11px]">
                    <span className="font-mono text-[10px] text-slate-400 font-medium">{item.timestamp}</span>
                    {item.status === "PENDING" ? (
                      <button
                        type="button"
                        disabled={verifyingLogId === item.id}
                        onClick={() => handleVerifyEvidence(item.id, item.title)}
                        className="px-2.5 py-1 text-[11px] bg-[#003d9b] hover:bg-[#002e75] disabled:bg-[#003d9b]/50 text-white rounded-md font-bold cursor-pointer transition-colors outline-none flex items-center gap-1.5"
                      >
                        {verifyingLogId === item.id ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Checking...</span>
                          </>
                        ) : (
                          <>
                            <FileCheck2 className="w-3.5 h-3.5" />
                            <span>Sign & Certify</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-mono font-extrabold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>ATTESTED</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onExportReport}
              className="mt-2 h-10 w-full border border-[#c3c6d6] hover:bg-slate-50 rounded-xl font-bold text-xs text-[#1b3022] cursor-pointer transition-colors outline-none flex items-center justify-center gap-2 shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-800" />
              <span>Generate Audit Attestation PDF</span>
            </button>

          </div>

        </div>

        {/* RIGHT TWO-THIRDS: EVIDENCE LEDGER & SECURITY PROOF */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          
          <div className="bg-white border border-outline-variant/40 rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.01)]">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-4 mb-4 gap-3">
              <div>
                <h3 className="font-serif text-[18px] font-bold text-[#1b3022] flex items-center gap-2">
                  <Fingerprint className="w-5 h-5 text-indigo-700 animate-pulse" />
                  Independent Assurance Evidence Ledger
                </h3>
                <p className="text-[11.5px] text-[#434654] font-medium leading-relaxed mt-1">
                  SHA-256 Blockchain verified compliance signatures and telemetries.
                </p>
              </div>

              {/* Filtering tabs */}
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                {(["All", "VERIFIED", "PENDING"] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTabFilter(tab)}
                    className={`px-3 py-1 text-[10px] font-mono font-bold rounded-md cursor-pointer transition-all ${
                      activeTabFilter === tab 
                        ? "bg-white text-[#1b3022] shadow-sm shadow-slate-200/50" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#191b23] border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 font-mono text-[9px] uppercase text-[#737685] tracking-wider select-none">
                    <td className="py-2 px-3">Doc Ref / ID</td>
                    <td className="py-2 px-3">Evidence Description</td>
                    <td className="py-2 px-3">Regulatory Scope</td>
                    <td className="py-2 px-3 select-none text-center">Security Proof Signature</td>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {filteredEvidence.map((doc) => (
                    <tr 
                      key={doc.id} 
                      className="hover:bg-[#f3f3fd]/10 transition-colors group align-middle font-sans text-xs"
                    >
                      {/* Reference ID */}
                      <td className="py-4 px-3 font-mono font-bold text-[#737685] select-all group-hover:text-indigo-600 transition-colors">
                        {doc.id}
                      </td>

                      {/* Title and details */}
                      <td className="py-4 px-3 max-w-[280px]">
                        <span className="font-bold text-[#1b3022] block leading-snug">
                          {doc.title}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5 leading-normal">
                          Witnessed by System-MFA Gateway on {doc.timestamp}
                        </span>
                      </td>

                      {/* Framework Scope */}
                      <td className="py-4 px-3">
                        <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-serif font-bold text-slate-700 bg-slate-100 border border-slate-200/50">
                          {doc.framework}
                        </span>
                      </td>

                      {/* SHA-256 Proof Signature block */}
                      <td className="py-4 px-3">
                        <div className="flex flex-col gap-1.5 items-end">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] text-slate-400 select-all font-medium py-0.5 px-2 bg-slate-50 rounded border border-slate-100">
                              sha256:{doc.hash.substring(0, 10)}...{doc.hash.substring(doc.hash.length - 8)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyHash(doc.id, doc.hash)}
                              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-[#003d9b] transition-all cursor-pointer"
                              title="Copy Full SHA-256 Hash Evidence"
                            >
                              {copiedHashId === doc.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                          
                          {/* Compliance state label */}
                          <div className="flex items-center gap-1.5 select-none">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              doc.status === "VERIFIED" ? "bg-emerald-600" : "bg-amber-500"
                            }`} />
                            <span className={`text-[9px] font-mono font-black tracking-wider ${
                              doc.status === "VERIFIED" ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"
                            }`}>
                              {doc.status === "VERIFIED" ? "ATTESTATION SECURE" : "AWAITING INBOUND SIGN"}
                            </span>
                          </div>
                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredEvidence.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center font-mono text-xs text-[#737685] bg-slate-50/50">
                        No audit files found matching this specific query parameters.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>

            {/* Note parameters */}
            <div className="mt-5 p-3.5 bg-slate-50 border border-slate-100 rounded-xl flex gap-3 text-xs text-[#434654] leading-relaxed select-none">
              <Cpu className="w-5 h-5 text-[#003d9b] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#1b3022]">Auditor Notice:</strong> Interacting with the Attestation Queue writes cryptographically immutable sign-off records directly to standard transaction histories. Each verification seals is legally binding under the Nigeria Cybercrime and Privacy Regulations.
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
