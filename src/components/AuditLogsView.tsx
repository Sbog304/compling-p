/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Search, 
  Filter, 
  FileText, 
  Terminal, 
  Download, 
  CheckCircle, 
  X,
  AlertTriangle,
  Zap
} from "lucide-react";
import { AuditLog, RiskLevel } from "../types";

interface AuditLogsViewProps {
  logs: AuditLog[];
  onExport: () => void;
}

export function AuditLogsView({ logs, onExport }: AuditLogsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.module.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeverity = severityFilter === "ALL" || log.severity === severityFilter;
    const matchesStatus = statusFilter === "ALL" || log.status === statusFilter;
    
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6 w-full font-sans select-none"
    >
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-serif text-[32px] font-extrabold text-[#1B3022] tracking-tight">
            Institutional Audit Trails
          </h2>
          <p className="text-xs text-[#434654] font-medium leading-relaxed mt-1">
            Tamper-proof, cryptographically signed events mapping to corporate actions.
          </p>
        </div>
        <button
          type="button"
          onClick={onExport}
          className="flex items-center justify-center gap-1.5 px-4 h-10 border border-outline-variant/60 rounded-xl bg-white hover:bg-slate-50 transition-all font-sans text-xs font-bold text-[#1B3022] cursor-pointer shadow-sm"
        >
          <Download className="w-4 h-4 text-primary" />
          <span>Export Logs CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar Row */}
      <div className="bg-white rounded-2xl border border-outline-variant/40 p-4 shadow-[0_4px_24px_rgba(27,48,34,0.02)] flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-outline" />
          <input
            type="text"
            placeholder="Search logs by action, actor, ID, or subsystem..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-outline-variant/60 rounded-xl bg-[#faf8ff] text-xs font-medium outline-none text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
          />
          {searchQuery && (
            <button 
              type="button" 
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2.5 shrink-0">
          {/* Severity */}
          <div className="flex items-center gap-1.5 bg-[#f3f3fd] border border-outline-variant/40 px-3 py-1.5 rounded-xl">
            <span className="text-[10px] font-mono font-bold text-[#003d9b] uppercase">Severity:</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent text-xs font-bold outline-none cursor-pointer text-on-surface"
            >
              <option value="ALL">All Levels</option>
              <option value="Critical">🚨 Critical</option>
              <option value="High">⚠️ High</option>
              <option value="Medium">⚡ Medium</option>
              <option value="Low">✓ Low</option>
            </select>
          </div>

          {/* Status */}
          <div className="flex items-center gap-1.5 bg-[#f3f3fd] border border-outline-variant/40 px-3 py-1.5 rounded-xl">
            <span className="text-[10px] font-mono font-bold text-[#003d9b] uppercase">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-bold outline-none cursor-pointer text-on-surface"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Success</option>
              <option value="FAILED">Failed</option>
              <option value="BYPASSED">Bypassed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-[0_4px_24px_rgba(27,48,34,0.02)] overflow-hidden">
        <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-100 flex justify-between items-center text-xs font-mono select-none">
          <span className="flex items-center gap-1.5 font-bold text-[#1b3022]">
            <Terminal className="w-4 h-4 text-[#003d9b]" />
            LIVE SECURITY AUDIT LOG ARCHIVE
          </span>
          <span className="text-[#737685] font-semibold">showing {filteredLogs.length} of {logs.length} logged records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#191b23] border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/40 font-mono text-[9px] uppercase text-[#737685] tracking-wider font-semibold select-none">
                <th className="py-2.5 px-4 w-44">Timestamp</th>
                <th className="py-2.5 px-4 w-32">Log ID</th>
                <th className="py-2.5 px-4 w-48">Actor Domain</th>
                <th className="py-2.5 px-4">Action Event / Details</th>
                <th className="py-2.5 px-4 w-32 text-center">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#f3f3fd]/10 font-sans group">
                  {/* Timestamp */}
                  <td className="py-3 px-4 font-mono text-[#737685] text-[11px]">
                    {log.timestamp}
                  </td>
                  
                  {/* Log ID */}
                  <td className="py-3 px-4 font-mono font-bold text-[#434654] group-hover:text-primary transition-colors">
                    {log.id}
                  </td>
                  
                  {/* Actor */}
                  <td className="py-3 px-4 text-xs font-mono font-bold text-[#1b3022]">
                    <span className="bg-stone-100 px-2 py-0.5 rounded text-stone-700">
                      {log.actor}
                    </span>
                  </td>
                  
                  {/* Action Message */}
                  <td className="py-3 px-4">
                    <div className="font-semibold text-sm text-[#1B3022]">
                      {log.action}
                    </div>
                    <div className="text-[11px] text-[#434654] leading-normal font-sans font-medium mt-1 select-all bg-slate-50 border border-slate-100 p-2 rounded-lg">
                      <span className="text-[#737685] uppercase font-mono text-[9px] mr-1.5 font-bold">Subsystem: {log.module} • Details:</span>
                      {log.details}
                    </div>
                  </td>
                  
                  {/* Status Outcome Badge */}
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold rounded-full select-none ${
                      log.status === "SUCCESS" 
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-100" 
                        : log.status === "FAILED"
                        ? "bg-red-50 text-red-800 border border-red-100"
                        : "bg-amber-50 text-amber-800 border border-amber-100"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        log.status === "SUCCESS" ? "bg-emerald-600 animate-pulse" :
                        log.status === "FAILED" ? "bg-red-600" : "bg-amber-600"
                      }`} />
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center font-mono text-xs text-[#737685]">
                    No search results matched your filters. Try clearing queries of custom filters.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
