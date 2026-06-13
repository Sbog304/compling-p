/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Plus, Info, Loader2, Calendar } from "lucide-react";
import { RiskLevel, ComplianceTask } from "../types";

interface NewAssessmentModalProps {
  onClose: () => void;
  onAdd: (task: ComplianceTask) => void;
}

export function NewAssessmentModal({ onClose, onAdd }: NewAssessmentModalProps) {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [riskLevel, setRiskLevel] = useState<RiskLevel>("Medium");
  const [framework, setFramework] = useState("CBN Guidelines");
  const [deadlineDate, setDeadlineDate] = useState("Today, 18:00");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subtitle) return;
    
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      
      const randomId = `#TSK-${Math.floor(8000 + Math.random() * 1000)}`;
      const newTask: ComplianceTask = {
        id: randomId,
        title,
        subtitle,
        riskLevel,
        deadline: deadlineDate,
        actionLabel: riskLevel === "Critical" ? "File Report" : riskLevel === "High" ? "Review" : "Analyze",
        status: "Pending",
        description: notes,
        framework
      };

      onAdd(newTask);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-[#1B3022]/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-[0_12px_40px_rgba(27,48,34,0.15)] border border-outline-variant/30 flex flex-col max-h-[90vh] overflow-hidden select-none">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dashed border-slate-100 bg-[#F4F8F5]/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#003d9b]/10 flex items-center justify-center text-[#003d9b]">
              <Plus className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-[18px] font-bold text-[#1B3022]">Inbound Compliance Initiative</h3>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-[#434654] hover:text-[#191b23] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Info */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-sm font-sans">
          
          <div className="bg-[#f3f3fd] border border-primary/10 p-3.5 rounded-xl flex gap-3 text-xs leading-relaxed text-[#434654]">
            <Info className="w-4 h-4 text-[#003d9b] shrink-0 mt-0.5" />
            <span>
              Create a targeted auditing task. Instantly maps controls to structural compliance records and increases overall regulatory readiness benchmarks when cleared.
            </span>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-on-surface">Compliance Auditing Item *</label>
            <input
              type="text"
              required
              placeholder="e.g., Audit Smart Contract Balances"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-outline-variant rounded-lg px-3.5 py-2 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
            />
          </div>

          {/* Subtitle / Context */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-on-surface font-sans">Action Description / Focus Target *</label>
            <input
              type="text"
              required
              placeholder="e.g., Verify decentralization thresholds for treasury multisig wallets"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full border border-outline-variant rounded-lg px-3.5 py-2 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Risk Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-on-surface">Criticality Level</label>
              <select
                value={riskLevel}
                onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                className="w-full border border-outline-variant rounded-lg px-3.5 py-2 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface font-medium cursor-pointer"
              >
                <option value="Critical">🚨 Critical</option>
                <option value="High">⚠️ High</option>
                <option value="Medium">⚡ Medium</option>
                <option value="Low">✓ Low</option>
              </select>
            </div>

            {/* Framework Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-on-surface">Regulatory Framework</label>
              <select
                value={framework}
                onChange={(e) => setFramework(e.target.value)}
                className="w-full border border-outline-variant rounded-lg px-3.5 py-2 text-xs bg-[#faf8ff] focus:border-[#003d9b] focus:ring-1 focus:ring-[#003d9b] outline-none text-on-surface font-medium cursor-pointer"
              >
                <option value="CBN Guidelines">CBN Guidelines (Central Bank)</option>
                <option value="NDPR Audit">NDPR Audit (Data Protection)</option>
                <option value="ISO 27001">ISO 27001 (InfoSec Standards)</option>
              </select>
            </div>
          </div>

          {/* Deadline input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-on-surface">Filing Deadline</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
              <input
                type="text"
                placeholder="e.g., Oct 24, 2026 or Today, 18:00"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full pl-9 pr-3.5 border border-outline-variant rounded-lg py-2 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
              />
            </div>
          </div>

          {/* Extra Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-on-surface">Governance / Background Notes (Optional)</label>
            <textarea
              rows={2}
              placeholder="e.g., Action mandated by CBN auditor review dated Q2-2026..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-outline-variant rounded-lg p-3 text-xs bg-[#faf8ff] focus:border-primary focus:ring-1 focus:ring-primary outline-none text-on-surface"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex gap-3 justify-end pt-2 border-t border-dashed border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 border border-outline-variant hover:bg-slate-50 text-xs font-semibold rounded-full text-[#434654]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title || !subtitle}
              className="h-10 px-5 bg-[#003d9b] hover:bg-[#002e75] text-white text-xs font-bold rounded-full flex items-center gap-1 transition-all shadow-md active:scale-98 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Provisioning Initiative...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Register Auditor Action</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
