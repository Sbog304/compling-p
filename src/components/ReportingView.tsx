/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  CheckSquare, 
  FileSpreadsheet, 
  ExternalLink,
  ChevronRight,
  Loader2,
  FileText
} from "lucide-react";

interface ReportingViewProps {
  currentScore: number;
  fineRisk: number;
  onTriggerLog: (message: string) => void;
}

export function ReportingView({ currentScore, fineRisk, onTriggerLog }: ReportingViewProps) {
  const [compilingReport, setCompilingReport] = useState<string | null>(null);

  const handleCompileReport = (reportName: string) => {
    setCompilingReport(reportName);
    onTriggerLog(`Compiling report job initialized: ${reportName}`);
    
    setTimeout(() => {
      setCompilingReport(null);
      onTriggerLog(`Report generation finalize logic complete. Ready for cryptographic download: "${reportName}"`);
    }, 1500);
  };

  // Historical compliance rate monthly benchmarks (Jan - Jun)
  const scoreData = [65, 71, 74, 78, 80, currentScore];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

  // Monthly fine risks projections (dropping down as audits are met!)
  const fineChartVal = [98000000, 85000000, 72000000, 60000000, 52000000, fineRisk];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6 w-full font-sans select-none"
    >
      {/* Title */}
      <div>
        <h2 className="font-serif text-[32px] font-extrabold text-[#1B3022] tracking-tight">
          Executive Compliance Reporting
        </h2>
        <p className="text-xs text-[#434654] font-medium leading-relaxed mt-1">
          Historical posture progression metrics, CBN-focused report builders, and automated PDF export systems.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Metric Chart 1: Historical Compliance Trend */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 p-5 flex flex-col justify-between shadow-[0_4px_24px_rgba(27,48,34,0.02)] min-h-[360px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#003d9b] uppercase bg-indigo-50 px-2.5 py-1 rounded">
              Posture Trend
            </span>
            <h4 className="font-serif text-[18px] font-bold text-[#1b3022] pt-2">
              Monthly Rating Progression
            </h4>
            <p className="text-[11px] text-[#434654] leading-relaxed">
              Historical compliance scores from Q1-Jan up to active current June standards.
            </p>
          </div>

          {/* SVG Line/Area Progression Chart */}
          <div className="py-6 flex items-end justify-between h-44 gap-2.5 bg-[#f3f3fd]/20 border border-dashed border-slate-100 p-4 rounded-xl relative">
            {months.map((m, idx) => {
              const score = scoreData[idx];
              // Height ratio calculation
              const heightPct = `${score}%`;
              return (
                <div key={m} className="flex-1 flex flex-col items-center gap-2 group z-10">
                  <span className="text-[10px] font-mono font-bold text-[#003d9b] opacity-0 group-hover:opacity-100 transition-opacity pb-1">
                    {score.toFixed(1)}%
                  </span>
                  <div className="w-full bg-[#f3f3fd] rounded-md h-24 flex items-end overflow-hidden">
                    <div 
                      style={{ height: heightPct }}
                      className="w-full bg-[#003d9b] rounded-t-md hover:bg-indigo-500 transition-all duration-500"
                    />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#737685] tracking-wider uppercase mt-1">
                    {m}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
            <span className="text-[#434654] font-medium">Compliance Posture Progression</span>
            <span className="text-emerald-600 font-bold flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              ↑ +{(currentScore - 65).toFixed(1)}% Since Jan
            </span>
          </div>
        </div>

        {/* Metric Chart 2: Historical Fine Risks drops */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 p-5 flex flex-col justify-between shadow-[0_4px_24px_rgba(27,48,34,0.02)] min-h-[360px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-wider font-extrabold text-red-700 uppercase bg-red-50 px-2.5 py-1 rounded">
              Liability Trend
            </span>
            <h4 className="font-serif text-[18px] font-bold text-[#1b3022] pt-2">
              Assessed Monetary Fine Risks
            </h4>
            <p className="text-[11px] text-[#434654] leading-relaxed">
              Drop rate of fine exposure in Nigerian Naira (NGN) mapped against audit mitigations.
            </p>
          </div>

          {/* SVG Bar Chart for Fine drops */}
          <div className="py-6 flex items-end justify-between h-44 gap-2.5 bg-red-50/10 border border-dashed border-red-100/30 p-4 rounded-xl relative">
            {months.map((m, idx) => {
              const val = fineChartVal[idx];
              // Math ratio (max is 100M Naira)
              const heightPct = `${(val / 100000000) * 100}%`;
              return (
                <div key={m} className="flex-1 flex flex-col items-center gap-2 group z-10">
                  <span className="text-[8px] font-mono font-bold text-red-700 opacity-0 group-hover:opacity-100 transition-opacity pb-1">
                    ₦{(val / 1000000).toFixed(0)}M
                  </span>
                  <div className="w-full bg-red-50/20 rounded-md h-24 flex items-end overflow-hidden">
                    <div 
                      style={{ height: heightPct }}
                      className="w-full bg-red-700/80 rounded-t-md hover:bg-red-700 transition-all duration-500"
                    />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#737685] tracking-wider uppercase mt-1">
                    {m}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
            <span className="text-[#434654] font-medium">Fine Liabilities Mitigated</span>
            <span className="text-emerald-600 font-bold">
              - ₦{((98000000 - fineRisk) / 1000000).toFixed(1)}M Cleared
            </span>
          </div>
        </div>

      </div>

      {/* Interactive Report Filing Generators */}
      <div className="bg-white rounded-2xl border border-outline-variant/40 p-6 shadow-[0_4px_24px_rgba(27,48,34,0.02)]">
        <h3 className="font-serif text-[18px] md:text-[20px] font-bold text-[#1B3022] border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
          <FileText className="w-5.5 h-5.5 text-[#003d9b]" />
          Structured Statutory Output Compilers
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Action Report 1 */}
          <div className="border border-outline-variant/55 bg-slate-50/45 p-5 rounded-2xl flex flex-col justify-between hover:border-primary/50 transition-all select-none">
            <div className="space-y-2">
              <span className="text-[9px] font-mono font-bold text-[#737685] uppercase block">QUARTERLY COMPLIANCE BRIEF</span>
              <h5 className="font-bold text-sm text-[#1B3022]">Q2 CBN AML/CFT Filing</h5>
              <p className="text-[11px] text-[#434654] leading-relaxed">
                Aggregates active KYC validations, suspicious activity files, and core audit records into standard Central Bank templates.
              </p>
            </div>
            <button
              type="button"
              disabled={compilingReport !== null}
              onClick={() => handleCompileReport("Q2 CBN AML-CFT Audit Briefing.pdf")}
              className="mt-5 w-full h-10 border border-[#003d9b] hover:bg-[#003d9b] hover:text-white transition-all text-[#003d9b] rounded-full text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {compilingReport === "Q2 CBN AML-CFT Audit Briefing.pdf" ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Compiling PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Generate PDF File</span>
                </>
              )}
            </button>
          </div>

          {/* Action Report 2 */}
          <div className="border border-outline-variant/55 bg-slate-50/45 p-5 rounded-2xl flex flex-col justify-between hover:border-primary/50 transition-all select-none">
            <div className="space-y-2">
              <span className="text-[9px] font-mono font-bold text-[#737685] uppercase block">ANNUAL PRIVACY REPORT</span>
              <h5 className="font-bold text-sm text-[#1B3022]">NDPR Compliance Registry</h5>
              <p className="text-[11px] text-[#434654] leading-relaxed">
                Binds technical data policy guidelines, user consent benchmarks, and DPO audit checklist certificates for federal submission.
              </p>
            </div>
            <button
              type="button"
              disabled={compilingReport !== null}
              onClick={() => handleCompileReport("NDPR Federal Audit Compliance Log.xlsx")}
              className="mt-5 w-full h-10 border border-[#003d9b] hover:bg-[#003d9b] hover:text-white transition-all text-[#003d9b] rounded-full text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {compilingReport === "NDPR Federal Audit Compliance Log.xlsx" ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Compiling Excel...</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Generate Excel Sheet</span>
                </>
              )}
            </button>
          </div>

          {/* Action Report 3 */}
          <div className="border border-outline-variant/55 bg-slate-50/45 p-5 rounded-2xl flex flex-col justify-between hover:border-primary/50 transition-all select-none">
            <div className="space-y-2">
              <span className="text-[9px] font-mono font-bold text-[#737685] uppercase block">ISO CERTIFICATION STATUS</span>
              <h5 className="font-bold text-sm text-[#1B3022]">ISO 27001 Posture Brief</h5>
              <p className="text-[11px] text-[#434654] leading-relaxed">
                Compiles technical server cluster telemetry, secure access log maps, and active encryptions status reports.
              </p>
            </div>
            <button
              type="button"
              disabled={compilingReport !== null}
              onClick={() => handleCompileReport("ISO-27001 Threat Posture Ledger.pdf")}
              className="mt-5 w-full h-10 border border-[#003d9b] hover:bg-[#003d9b] hover:text-white transition-all text-[#003d9b] rounded-full text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {compilingReport === "ISO-27001 Threat Posture Ledger.pdf" ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Compiling PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Generate Report Ledger</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>

    </motion.div>
  );
}
