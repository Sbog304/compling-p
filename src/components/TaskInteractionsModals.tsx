/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  X, 
  Check, 
  AlertTriangle, 
  FileText, 
  ShieldAlert, 
  UserCheck, 
  Loader2, 
  CheckSquare,
  Building,
  DollarSign,
  Briefcase
} from "lucide-react";
import { ComplianceTask } from "../types";

interface ModalProps {
  task: ComplianceTask;
  onClose: () => void;
  onComplete: (taskId: string, scoreDelta: number, fineDelta: number, logMessage: string) => void;
}

export function TaskInteractionsModals({ task, onClose, onComplete }: ModalProps) {
  const [loading, setLoading] = useState(false);

  // Task-specific state variables
  // KYC State
  const [kycDocs, setKycDocs] = useState({
    idVerified: false,
    addressVerified: false,
    sanctionsChecked: false,
    pepCleared: false,
  });

  // STR State
  const [strAccountNo, setStrAccountNo] = useState("NGN-ACT-83901A");
  const [strAmount, setStrAmount] = useState("14,500,000");
  const [strDescription, setStrDescription] = useState("Unexplained cash deposits segmented across multiple branches within 48 hours.");
  const [strSummary, setStrSummary] = useState("");
  const [strFilingCode, setStrFilingCode] = useState("CBN-STR-2026-092");
  const [strChecked, setStrChecked] = useState(false);

  // PEP State
  const [pepResolution, setPepResolution] = useState<"approve" | "escalate" | "decline" | null>(null);
  const [pepNotes, setPepNotes] = useState("");

  // Generic State
  const [genericNotes, setGenericNotes] = useState("");
  const [genericChecked, setGenericChecked] = useState(false);

  const handleKYCConfirm = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete(
        task.id,
        2.5, // increase score by 2.5%
        -5000000, // reduce fine risk by 5M Naira
        "KYC Re-verification Approved: Verified client ID, proof of address, and passed sanctions/PEP check."
      );
    }, 1200);
  };

  const handleSTRSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!strSummary) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete(
        task.id,
        3.0, // increase score by 3%
        -8000000, // reduce fine by 8M Naira
        `STR Filed Successfully: Report submitted to CBN under Filing Code ${strFilingCode} for Account ${strAccountNo}.`
      );
    }, 1400);
  };

  const handlePEPResolve = () => {
    if (!pepResolution) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const outcome = pepResolution === "approve" 
        ? "False Positive Approved" 
        : pepResolution === "escalate" 
        ? "Escalated to Chief Compliance Officer" 
        : "Vendor Engagement Declined";

      onComplete(
        task.id,
        1.5,
        -4000000,
        `PEP Match Resolved: (${outcome}). Decision Notes: ${pepNotes || "No notes provided"}`
      );
    }, 1200);
  };

  const handleGenericSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete(
        task.id,
        1.0,
        -2000000,
        `Task Completed: ${task.title}. Review comments: ${genericNotes || "None"}`
      );
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-[#1B3022]/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-[0_12px_40px_rgba(27,48,34,0.15)] border border-outline-variant/30 flex flex-col md:max-h-[90vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dashed border-slate-100 bg-[#F4F8F5]/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-bold bg-[#003d9b]/10 text-[#003d9b] px-2 py-0.5 rounded">
              {task.id}
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${
                task.riskLevel === "Critical" ? "bg-red-500 animate-pulse" :
                task.riskLevel === "High" ? "bg-orange-500" :
                task.riskLevel === "Medium" ? "bg-amber-500" : "bg-blue-500"
              }`} />
              <span className="text-xs font-mono font-bold text-on-surface-variant uppercase space-x-1">
                <span>{task.riskLevel} Risk</span>
                <span>•</span>
                <span>{task.framework}</span>
              </span>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-[#434654] hover:text-[#191b23] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 font-sans text-sm">
          {/* Action Item Header */}
          <div className="mb-6">
            <h3 className="font-serif text-xl font-bold text-[#1B3022] leading-tight">
              {task.title}
            </h3>
            <p className="text-xs text-[#434654] mt-1.5 leading-relaxed bg-[#f3f3fd] p-2.5 rounded-lg border border-primary/5">
              {task.subtitle}
            </p>
          </div>

          {/* SENSORY KYC WORKFLOW FORM */}
          {task.id === "#TSK-8921" && (
            <div className="space-y-5">
              <div className="text-xs text-[#434654] space-y-2 leading-relaxed">
                <p>
                  Perform standard enhanced due diligence (EDD) validations for this regulatory flag. All checkboxes must be scrutinized programmatically to authorize file closure.
                </p>
              </div>

              <div className="space-y-3 bg-[#F4F8F5]/60 border border-outline-variant/30 p-4 rounded-xl">
                {/* Checkbox 1 */}
                <label className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white transition-all cursor-pointer">
                  <input
                    type="checkbox"
                    checked={kycDocs.idVerified}
                    onChange={(e) => setKycDocs({ ...kycDocs, idVerified: e.target.checked })}
                    className="w-4 h-4 rounded mt-0.5 border-outline-variant text-[#003d9b] focus:ring-[#003d9b]"
                  />
                  <div>
                    <span className="font-semibold text-[#1b3022] text-xs">Verify Government-Issued Passport / Identity Document</span>
                    <p className="text-[10px] text-[#434654] mt-0.5">Check image quality, expiration dates, and metadata credentials match.</p>
                  </div>
                </label>

                {/* Checkbox 2 */}
                <label className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white transition-all cursor-pointer">
                  <input
                    type="checkbox"
                    checked={kycDocs.addressVerified}
                    onChange={(e) => setKycDocs({ ...kycDocs, addressVerified: e.target.checked })}
                    className="w-4 h-4 rounded mt-0.5 border-outline-variant text-[#003d9b] focus:ring-[#003d9b]"
                  />
                  <div>
                    <span className="font-semibold text-[#1b3022] text-xs">Confirm Institutional Address Verification Data</span>
                    <p className="text-[10px] text-[#434654] mt-0.5">Scrutinize official utility bills or bank files issued within the past 90 days.</p>
                  </div>
                </label>

                {/* Checkbox 3 */}
                <label className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white transition-all cursor-pointer">
                  <input
                    type="checkbox"
                    checked={kycDocs.sanctionsChecked}
                    onChange={(e) => setKycDocs({ ...kycDocs, sanctionsChecked: e.target.checked })}
                    className="w-4 h-4 rounded mt-0.5 border-outline-variant text-[#003d9b] focus:ring-[#003d9b]"
                  />
                  <div>
                    <span className="font-semibold text-[#1b3022] text-xs">Perform Live OFAC / Global Sanction Screens</span>
                    <p className="text-[10px] text-[#434654] mt-0.5">Cross-reference client dossier against UN, EU, and OFAC high-priority lists.</p>
                  </div>
                </label>

                {/* Checkbox 4 */}
                <label className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white transition-all cursor-pointer">
                  <input
                    type="checkbox"
                    checked={kycDocs.pepCleared}
                    onChange={(e) => setKycDocs({ ...kycDocs, pepCleared: e.target.checked })}
                    className="w-4 h-4 rounded mt-0.5 border-outline-variant text-[#003d9b] focus:ring-[#003d9b]"
                  />
                  <div>
                    <span className="font-semibold text-[#1b3022] text-xs">Verify PEP (Politically Exposed Person) Status</span>
                    <p className="text-[10px] text-[#434654] mt-0.5">Confirm direct kinship, state alignments, or high-profile public positions.</p>
                  </div>
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 border border-outline-variant hover:bg-slate-50 text-xs font-semibold rounded-full text-[#434654]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={loading || !(kycDocs.idVerified && kycDocs.addressVerified && kycDocs.sanctionsChecked && kycDocs.pepCleared)}
                  onClick={handleKYCConfirm}
                  className="h-10 px-5 bg-[#003d9b] hover:bg-[#002e75] text-white text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all shadow-md active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Approve KYC Dossier</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STR REPORT FILING WORKFLOW FORM */}
          {task.id === "#TSK-8922" && (
            <form onSubmit={handleSTRSubmit} className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs select-none">
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                  <span className="font-mono text-[10px] text-outline uppercase font-bold">Suspected Entity</span>
                  <span className="font-bold text-[#1b3022] flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-primary" /> Branch A Cash Accounts
                  </span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                  <span className="font-mono text-[10px] text-outline uppercase font-bold">Transaction Value</span>
                  <span className="font-bold text-red-700">₦{strAmount} NGN</span>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-outline uppercase font-bold block mb-0.5">Compliance Flag Code</span>
                  <p className="text-[11px] leading-relaxed text-[#434654]">{strDescription}</p>
                </div>
              </div>

              <div className="space-y-3.5">
                {/* Summary text */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#1b3022] pl-0.5">Filing Officer Summary Remarks</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Specify suspect's source of funds, suspicious triggers, and actions taken (e.g. Account suspended for review)..."
                    value={strSummary}
                    onChange={(e) => setStrSummary(e.target.value)}
                    className="w-full border border-outline-variant rounded-lg p-3 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>

                {/* Code prefix selector */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-[#1b3022] pl-0.5">Regulatory Filing Code</label>
                    <input
                      type="text"
                      className="w-full border border-outline-variant bg-[#ededf8] text-slate-700 px-3 py-2 rounded-lg text-xs font-mono font-bold"
                      value={strFilingCode}
                      readOnly
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-[#1b3022] pl-0.5">Asset Vault Target</label>
                    <input
                      type="text"
                      className="w-full border border-outline-variant bg-[#ededf8] text-slate-700 px-3 py-2 rounded-lg text-xs font-mono font-bold"
                      value={strAccountNo}
                      readOnly
                    />
                  </div>
                </div>

                {/* Checklist compliance verify */}
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={strChecked}
                    onChange={(e) => setStrChecked(e.target.checked)}
                    className="w-4 h-4 rounded mt-0.5 border-outline-variant text-[#003d9b]"
                  />
                  <span className="text-[11px] text-[#434654] leading-relaxed">
                    I verify this Suspicious Transaction Report satisfies section 6 of CBN Anti-Money Laundering Framework guidelines.
                  </span>
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 border border-outline-variant hover:bg-slate-50 text-xs font-semibold rounded-full text-[#434654]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !strSummary || !strChecked}
                  className="h-10 px-5 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all shadow-md active:scale-98 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Filing Suspicious report...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      <span>Transmit STR to CBN</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* PEP MATCH AUDIT RESOLUTION */}
          {task.id === "#TSK-8925" && (
            <div className="space-y-4">
              <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 flex gap-3 text-xs">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-amber-950">94% Cryptographic Name Match Score</span>
                  <p className="text-[#434654] leading-relaxed text-[11px]">
                    The onboarding onboarding vendor <strong>&quot;Alhaji Musa Dikko&quot;</strong> matches historical databases for <strong>&quot;Musa Dikko (Former Minister of Transport)&quot;</strong> closely. Politically Exposed Persons (PEPs) represent enhanced institutional risk.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-[#1b3022] pl-0.5">Determine Audit Resolution Action</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPepResolution("approve")}
                    className={`p-3 border rounded-xl flex flex-col items-center gap-1.5 transition-all outline-none ${
                      pepResolution === "approve"
                        ? "border-[#003d9b] bg-[#003d9b]/5 text-[#003d9b] ring-2 ring-[#003d9b]/20"
                        : "border-outline-variant hover:border-[#003d9b]"
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">False Positive</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPepResolution("escalate")}
                    className={`p-3 border rounded-xl flex flex-col items-center gap-1.5 transition-all outline-none ${
                      pepResolution === "escalate"
                        ? "border-amber-600 bg-amber-50 text-amber-700 ring-2 ring-amber-200"
                        : "border-outline-variant hover:border-amber-600"
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Escalate Case</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPepResolution("decline")}
                    className={`p-3 border rounded-xl flex flex-col items-center gap-1.5 transition-all outline-none ${
                      pepResolution === "decline"
                        ? "border-red-600 bg-red-50 text-red-700 ring-2 ring-red-200"
                        : "border-outline-variant hover:border-red-600"
                    }`}
                  >
                    <X className="w-4 h-4" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Reject Vendor</span>
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 mt-2">
                  <label className="text-xs font-bold text-[#1b3022] pl-0.5">Decision Backing Rationale / Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Provide specific notes mapping to CBN corporate governance parameters..."
                    value={pepNotes}
                    onChange={(e) => setPepNotes(e.target.value)}
                    className="w-full border border-outline-variant rounded-lg p-3 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 border border-outline-variant hover:bg-slate-50 text-xs font-semibold rounded-full text-[#434654]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={loading || !pepResolution}
                  onClick={handlePEPResolve}
                  className="h-10 px-5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all shadow-md active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving decision...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Resolution Action</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* GENERIC COMPLIANCE TASK AUDITOR MODE */}
          {task.id !== "#TSK-8921" && task.id !== "#TSK-8922" && task.id !== "#TSK-8925" && (
            <form onSubmit={handleGenericSubmit} className="space-y-4">
              <div className="text-xs text-[#434654] leading-relaxed">
                Review this newly identified compliance requirement. Audit its controls, add policy observations below, and sign off on completion.
              </div>

              <div className="space-y-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-[#1b3022] pl-0.5">Audit Observation / Notes</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Enter audit remarks, evidence verification logs, or review outcomes..."
                    value={genericNotes}
                    onChange={(e) => setGenericNotes(e.target.value)}
                    className="w-full border border-outline-variant rounded-lg p-3 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    required
                    checked={genericChecked}
                    onChange={(e) => setGenericChecked(e.target.checked)}
                    className="w-4 h-4 rounded mt-0.5 border-outline-variant text-[#003d9b]"
                  />
                  <span className="text-[11px] text-[#434654] leading-relaxed mt-0.5">
                    I attest that this control review conforms to CompliNG institutional accountability rules and is supported by verifiable auditable evidence documents.
                  </span>
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 border border-outline-variant hover:bg-slate-50 text-xs font-semibold rounded-full text-[#434654]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !genericNotes || !genericChecked}
                  className="h-10 px-5 bg-[#003d9b] hover:bg-[#002e75] text-white text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all shadow-md active:scale-98 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing off...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Sign Off Task Completion</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
