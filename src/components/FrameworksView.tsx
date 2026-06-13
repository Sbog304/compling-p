/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Building, 
  Shield, 
  Layers, 
  Check, 
  AlertTriangle, 
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Info
} from "lucide-react";
import { Framework, FrameworkControl } from "../types";

interface FrameworksViewProps {
  frameworks: Framework[];
  onToggleControl: (frameworkId: string, controlId: string) => void;
}

export function FrameworksView({ frameworks, onToggleControl }: FrameworksViewProps) {
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>("cbn");

  const activeFramework = frameworks.find(f => f.id === selectedFrameworkId) || frameworks[0];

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
          Compliance Frameworks
        </h2>
        <p className="text-xs text-[#434654] font-medium leading-relaxed mt-1">
          Scrutinize and execute specific technical controls mapping to legal state regulations.
        </p>
      </div>

      {/* Overview Cards row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {frameworks.map((fw) => {
          const isActive = fw.id === selectedFrameworkId;
          return (
            <div
              key={fw.id}
              onClick={() => setSelectedFrameworkId(fw.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-h-[145px] hover:shadow-md ${
                isActive
                  ? "border-[#003d9b] bg-[#003d9b]/5 shadow-[0_4px_20px_rgba(0,61,155,0.04)]"
                  : "border-outline-variant/40 bg-white"
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex gap-2.5 items-center">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    isActive ? "bg-[#003d9b] text-white" : "bg-[#f3f3fd] text-[#003d9b]"
                  }`}>
                    {fw.id === "cbn" ? <Building className="w-4 h-4" /> :
                     fw.id === "ndpr" ? <Shield className="w-4 h-4" /> :
                     <Layers className="w-4 h-4" />}
                  </div>
                  <span className="font-display font-extrabold text-[#1b3022] text-sm">
                    {fw.name}
                  </span>
                </div>
                <ChevronRight className={`w-4 h-4 text-outline transition-transform ${
                  isActive ? "rotate-90 text-[#003d9b] stroke-[2.5]" : ""
                }`} />
              </div>

              <div className="mt-4 flex justify-between items-end">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-outline font-mono font-bold uppercase block">COMPLIANCE RATIO</span>
                  <span className="font-display font-black text-2xl text-[#1b3022]">
                    {fw.score.toFixed(0)}%
                  </span>
                </div>
                <div className="text-right text-[11px] font-mono text-[#434654] font-semibold">
                  {fw.compliantControls}/{fw.totalControls} Controls met
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Framework Details Block */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Aspect: General Guidelines about Active Framework */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-outline-variant/40 p-5 flex flex-col justify-between shadow-[0_4px_24px_rgba(27,48,34,0.02)] min-h-[280px]">
          <div className="space-y-4">
            <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#003d9b] uppercase bg-indigo-50 px-2.5 py-1 rounded">
              Framework Profile
            </span>
            <h4 className="font-serif text-[20px] font-bold text-[#1b3022] mt-2">
              {activeFramework.name} Guidelines
            </h4>
            <p className="text-xs text-[#434654] mt-2 leading-relaxed">
              {activeFramework.description}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-6">
            <div className="bg-[#f3f3fd] border border-primary/10 p-3.5 rounded-xl flex gap-3 text-xs text-[#434654] leading-relaxed">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>
                <strong>Auditor Notice:</strong> Toggling any controls as Compliant immediately regenerates the institutional ratings and publishes a cryptographically signed telemetry record in raw audit log trails.
              </span>
            </div>
          </div>
        </div>

        {/* Right Aspect: Specific Controls Checklist */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-outline-variant/40 shadow-[0_4px_24px_rgba(27,48,34,0.02)] overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-100 px-5 py-3.5 font-mono text-xs font-bold text-[#1b3022] uppercase tracking-wide">
            Control Requirements Mapping ({activeFramework.name})
          </div>

          <div className="divide-y divide-slate-100">
            {activeFramework.controls.map((control) => {
              const isCompliant = control.status === "Compliant";
              return (
                <div
                  key={control.id}
                  className="p-4 flex items-start justify-between gap-4 transition-all hover:bg-[#f3f3fd]/10 group"
                >
                  <div className="flex items-start gap-3">
                    {/* Tick box Trigger toggle */}
                    <button
                      type="button"
                      onClick={() => onToggleControl(activeFramework.id, control.id)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all outline-none cursor-pointer ${
                        isCompliant
                          ? "bg-emerald-600 border-emerald-600 text-white shadow"
                          : "border-outline-variant hover:border-[#003d9b] bg-white text-transparent"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <div>
                      <span className="font-mono text-[10px] font-bold text-[#737685] tracking-wider uppercase block">
                        Control ID: {control.id}
                      </span>
                      <span className="font-bold text-sm text-[#1B3022] leading-snug block mt-0.5">
                        {control.name}
                      </span>
                      <p className="text-[11px] text-[#434654] font-medium leading-relaxed mt-1">
                        {control.description}
                      </p>
                    </div>
                  </div>

                  {/* Status Tag Pill */}
                  <span className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded-full select-none shrink-0 ${
                    isCompliant
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                      : "bg-red-50 text-red-800 border border-red-100"
                  }`}>
                    {isCompliant ? "COMPLIANT" : "OFF-COMPLIANT"}
                  </span>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </motion.div>
  );
}
