/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Percent, 
  Activity, 
  ShieldAlert, 
  Plus, 
  Sliders, 
  Info, 
  ArrowRight,
  TrendingUp,
  AlertOctagon
} from "lucide-react";
import { RiskLevel, ComplianceTask } from "../types";

interface RiskAssessmentViewProps {
  onAddCustomTask: (task: ComplianceTask) => void;
}

export function RiskAssessmentView({ onAddCustomTask }: RiskAssessmentViewProps) {
  // Calculator states
  const [threatName, setThreatName] = useState("");
  const [likelihood, setLikelihood] = useState(3);
  const [impact, setImpact] = useState(3);
  const [vulnerability, setVulnerability] = useState(2);
  const [category, setCategory] = useState("Information Security");

  // Math: Likelihood * Impact * Vulnerability (Max score is 5*5*5 = 125)
  const exposureScore = likelihood * impact * vulnerability;

  let computedRiskLevel: RiskLevel = "Low";
  let badgeColor = "bg-blue-50 text-blue-800 border-blue-200";
  let textColor = "text-blue-700";
  let progressColor = "bg-blue-600";

  if (exposureScore >= 75) {
    computedRiskLevel = "Critical";
    badgeColor = "bg-red-50 text-red-800 border-red-200";
    textColor = "text-red-700";
    progressColor = "bg-red-700";
  } else if (exposureScore >= 40) {
    computedRiskLevel = "High";
    badgeColor = "bg-orange-50 text-orange-800 border-orange-200";
    textColor = "text-orange-700";
    progressColor = "bg-orange-600";
  } else if (exposureScore >= 15) {
    computedRiskLevel = "Medium";
    badgeColor = "bg-amber-50 text-amber-800 border-amber-200";
    textColor = "text-amber-700";
    progressColor = "bg-amber-600";
  }

  const handleInjectActionFromRisk = () => {
    if (!threatName) return;

    const randomId = `#TSK-${Math.floor(8100 + Math.random() * 800)}`;
    const newTask: ComplianceTask = {
      id: randomId,
      title: `Remediate: ${threatName}`,
      subtitle: `Targeted risk response triggered by automated threat modeling analysis (Exposure: ${exposureScore}).`,
      riskLevel: computedRiskLevel,
      deadline: "Within 48 hours",
      actionLabel: computedRiskLevel === "Critical" ? "File Report" : computedRiskLevel === "High" ? "Review" : "Analyze",
      status: "Pending",
      description: `Risk modeling params: Likelihood: ${likelihood}, Impact: ${impact}, Vulnerability: ${vulnerability}. Category: ${category}.`,
      framework: category === "Financial Integrity" ? "CBN Guidelines" : category === "Data Protection" ? "NDPR Audit" : "ISO 27001"
    };

    onAddCustomTask(newTask);
    setThreatName("");
  };

  // 5x5 Heatmap data plotting
  // Helper to check if a matrix coordinate matches active selection
  const isSelectedCoordinate = (x: number, y: number) => {
    return likelihood === x && impact === y;
  };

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
          Risk Assessment Modeling
        </h2>
        <p className="text-xs text-[#434654] font-medium leading-relaxed mt-1">
          Perform formal risk exposure calculations and inject critical mitigations into primary auditing lists.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Heatmap Section */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-outline-variant/40 p-6 flex flex-col justify-between shadow-[0_4px_24px_rgba(27,48,34,0.02)] min-h-[460px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#003d9b] uppercase bg-indigo-50 px-2.5 py-1 rounded">
              Heatmap Plotter
            </span>
            <h4 className="font-serif text-[18px] font-bold text-[#1b3022] pt-2">
              5x5 Likelihood vs. Impact Grid
            </h4>
            <p className="text-[11px] text-[#434654] leading-relaxed">
              Visualize corporate hazards in real-time. Active selection represents custom threat coordinates.
            </p>
          </div>

          {/* 5x5 Matrix Layout */}
          <div className="py-6 flex flex-col items-center">
            <div className="flex bg-slate-50 border border-slate-100 p-2.5 rounded-xl gap-2 w-full max-w-[340px]">
              
              {/* Y Axis Label (Impact) */}
              <div className="flex flex-col justify-between text-[9px] font-bold text-[#737685] py-2 shrink-0 select-none">
                <span>IMPACT (5)</span>
                <span>(1)</span>
              </div>

              {/* Grid 5x5 */}
              <div className="grid grid-cols-5 gap-1.5 flex-1 aspect-square max-w-[280px]">
                {[5, 4, 3, 2, 1].map((impactVal) => {
                  return [1, 2, 3, 4, 5].map((likeVal) => {
                    const activeCoord = isSelectedCoordinate(likeVal, impactVal);
                    // Decide background color depending on coordinates (standard risk colors)
                    const sum = likeVal * impactVal;
                    let cellBg = "bg-emerald-50 text-emerald-600 hover:bg-emerald-100";
                    if (sum >= 16) {
                      cellBg = "bg-red-50 text-red-600 hover:bg-red-100";
                    } else if (sum >= 9) {
                      cellBg = "bg-orange-50 text-orange-600 hover:bg-orange-100";
                    } else if (sum >= 4) {
                      cellBg = "bg-amber-50 text-amber-600 hover:bg-amber-100";
                    }

                    return (
                      <div
                        key={`${likeVal}-${impactVal}`}
                        className={`aspect-square rounded-md flex items-center justify-center text-[10px] font-sans font-bold transition-all relative select-none ${cellBg} ${
                          activeCoord ? "scale-110 ring-4 ring-[#003d9b]/25 border-2 border-[#003d9b] z-10 font-black shadow" : "opacity-80"
                        }`}
                        title={`Likelihood: ${likeVal}, Impact: ${impactVal}`}
                      >
                        {activeCoord && (
                          <span className="absolute -top-1.5 -right-1.5 bg-[#003d9b] text-white w-4.5 h-4.5 rounded-full border-2 border-white flex items-center justify-center font-mono font-bold text-[8px] animate-pulse">
                            ★
                          </span>
                        )}
                        <span>{sum}</span>
                      </div>
                    );
                  });
                })}
              </div>

            </div>

            {/* X-Axis Label */}
            <div className="text-[9px] font-bold text-[#737685] tracking-wider uppercase mt-4 select-none">
              ← LIKELIHOOD (1-5) →
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 text-[10px] leading-relaxed text-[#737685] flex flex-wrap gap-x-4 justify-center">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-500 rounded-sm" /> High Danger (16-25)</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-orange-500 rounded-sm" /> Elevated (9-15)</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500 rounded-sm" /> Moderate (4-8)</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" /> Standard (1-3)</span>
          </div>
        </div>

        {/* Risk Calculator Section */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-outline-variant/40 p-6 flex flex-col justify-between shadow-[0_4px_24px_rgba(27,48,34,0.02)] min-h-[460px]">
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#003d9b] uppercase bg-indigo-50 px-2.5 py-1 rounded">
                Risk Calculator
              </span>
              <h4 className="font-serif text-[18px] font-bold text-[#1b3022] pt-2">
                Evaluate Incident Rating
              </h4>
            </div>

            <div className="space-y-4">
              {/* Threat title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#1b3022]">Identified Risk Threat Item</label>
                <input
                  type="text"
                  placeholder="e.g. Unauthenticated API Endpoints"
                  value={threatName}
                  onChange={(e) => setThreatName(e.target.value)}
                  className="w-full border border-outline-variant rounded-lg px-3 py-2 text-xs bg-[#faf8ff] focus:border-primary outline-none"
                />
              </div>

              {/* Slider for Likelihood */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#1b3022]">Threat Likelihood ({likelihood}/5)</span>
                  <span className="font-mono text-outline font-medium text-[10px]">PROBABILITY</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={likelihood}
                  onChange={(e) => setLikelihood(parseInt(e.target.value))}
                  className="w-full select-none cursor-pointer accent-[#BB8A52]"
                />
              </div>

              {/* Slider for Impact */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#1b3022]">Business Impact ({impact}/5)</span>
                  <span className="font-mono text-outline font-medium text-[10px]">SEVERITY</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={impact}
                  onChange={(e) => setImpact(parseInt(e.target.value))}
                  className="w-full select-none cursor-pointer accent-[#BB8A52]"
                />
              </div>

              {/* Slider for Vulnerability */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#1b3022]">Security Vulnerability ({vulnerability}/5)</span>
                  <span className="font-mono text-outline font-medium text-[10px]">EXPOSURE</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={vulnerability}
                  onChange={(e) => setVulnerability(parseInt(e.target.value))}
                  className="w-full select-none cursor-pointer accent-[#BB8A52]"
                />
              </div>

              {/* Category */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-[#1b3022]">Regulatory Category Domain</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-outline-variant bg-white p-2 text-xs rounded-lg font-medium cursor-pointer"
                >
                  <option value="Information Security">Information Security (ISO 27001)</option>
                  <option value="Data Protection">Data Privacy Standards (NDPR)</option>
                  <option value="Financial Integrity">Banking Operations (CBN Guidelines)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mathematical result panel */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-4">
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200/50 p-3.5 rounded-xl">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#737685] uppercase">Risk Exposure Value</span>
                <span className="text-[#191b23] font-display text-2xl font-black block mt-1">
                  {exposureScore} <span className="text-xs font-mono font-bold text-[#737685]">/ 125</span>
                </span>
              </div>

              <span className={`px-3 py-1 text-xs font-mono font-black border rounded-full select-none uppercase tracking-wide ${badgeColor}`}>
                {computedRiskLevel}
              </span>
            </div>

            <button
              type="button"
              disabled={!threatName}
              onClick={handleInjectActionFromRisk}
              className="w-full h-11 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white rounded-full font-sans text-xs font-bold tracking-wider flex items-center justify-center gap-1.5 shadow transition-all active:scale-98 cursor-pointer"
            >
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>Queue Remediation Action</span>
            </button>
          </div>
        </div>

      </div>

    </motion.div>
  );
}
