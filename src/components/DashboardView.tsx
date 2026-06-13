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
  Plus, 
  AlertTriangle, 
  CheckSquare, 
  AlertCircle, 
  ArrowUpRight,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Search,
  Settings,
  Bell,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  X,
  FileCheck2,
  Lock,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { ComplianceTask, RiskLevel, AuditLog } from "../types";
import { ComplianceAuditorDashboard } from "./ComplianceAuditorDashboard";

interface DashboardViewProps {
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

interface MonitoredAccount {
  id: string;
  name: string;
  kycStatus: "Verified" | "Under Review" | "Pending Docs" | "Halted";
  riskScore: number;
  riskLevel: "Low" | "Med" | "High";
  velocityCurrent: number;
  velocityLimit: number;
  unit: string;
  avatarText: string;
  avatarBg: string;
  sublabel?: string;
}

export function DashboardView({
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
}: DashboardViewProps) {

  // Dynamic SVG Circular Donut Math for Manager View
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (complianceScore / 100) * circumference;

  const formatNaira = (value: number) => {
    return "₦" + value.toLocaleString("en-US");
  };

  // --- Compliance Analyst Interactive States ---
  const [kycFilter, setKycFilter] = useState<string>("All Statuses");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [analystSearchQuery, setAnalystSearchQuery] = useState<string>(" "); // starts as clean
  const [isInvestigationModalOpen, setIsInvestigationModalOpen] = useState(false);
  const [localToast, setLocalToast] = useState<{ message: string; type: "success" | "warning" | "info" } | null>(null);

  // Initial Account dataset (perfect match with Analyst Dashboard mockup)
  const [monitoredAccounts, setMonitoredAccounts] = useState<MonitoredAccount[]>([
    // Page 1
    {
      id: "8842-X",
      name: "Marcus Sterling",
      kycStatus: "Verified",
      riskScore: 32,
      riskLevel: "Low",
      velocityCurrent: 45,
      velocityLimit: 100,
      unit: "k",
      avatarText: "MS",
      avatarBg: "bg-[#003d9b]"
    },
    {
      id: "9102-B",
      name: "Elena Rodriguez",
      kycStatus: "Under Review",
      riskScore: 85,
      riskLevel: "High",
      velocityCurrent: 98,
      velocityLimit: 100,
      unit: "k",
      avatarText: "ER",
      avatarBg: "bg-rose-500",
      sublabel: "Approaching hard limit"
    },
    {
      id: "7714-Y",
      name: "Tanaka Kenji",
      kycStatus: "Pending Docs",
      riskScore: 55,
      riskLevel: "Med",
      velocityCurrent: 12,
      velocityLimit: 25,
      unit: "k",
      avatarText: "TK",
      avatarBg: "bg-amber-600"
    },
    {
      id: "1102-C (Entity)",
      name: "Global Corp Ltd",
      kycStatus: "Verified",
      riskScore: 40,
      riskLevel: "Low",
      velocityCurrent: 1.2,
      velocityLimit: 5.0,
      unit: "M",
      avatarText: "GC",
      avatarBg: "bg-[#8B5E3C]"
    },
    // Page 2
    {
      id: "6112-D",
      name: "Zara Patel",
      kycStatus: "Verified",
      riskScore: 18,
      riskLevel: "Low",
      velocityCurrent: 15,
      velocityLimit: 150,
      unit: "k",
      avatarText: "ZP",
      avatarBg: "bg-emerald-600"
    },
    {
      id: "5540-K",
      name: "Marcus Vance",
      kycStatus: "Under Review",
      riskScore: 78,
      riskLevel: "High",
      velocityCurrent: 65,
      velocityLimit: 75,
      unit: "k",
      avatarText: "MV",
      avatarBg: "bg-purple-600",
      sublabel: "Approaching limit"
    },
    {
      id: "3349-H",
      name: "Fatima Al-Sayed",
      kycStatus: "Verified",
      riskScore: 24,
      riskLevel: "Low",
      velocityCurrent: 8,
      velocityLimit: 100,
      unit: "k",
      avatarText: "FA",
      avatarBg: "bg-teal-600"
    },
    {
      id: "9331-X (Entity)",
      name: "Vanguard Corp",
      kycStatus: "Pending Docs",
      riskScore: 48,
      riskLevel: "Med",
      velocityCurrent: 220,
      velocityLimit: 500,
      unit: "k",
      avatarText: "VC",
      avatarBg: "bg-indigo-600"
    }
  ]);

  // Toast Helper
  const triggerLocalToast = (message: string, type: "success" | "warning" | "info" = "success") => {
    setLocalToast({ message, type });
    setTimeout(() => {
      setLocalToast(null);
    }, 4500);
  };

  // --- Create Investigation Modal state ---
  const [modalName, setModalName] = useState("");
  const [modalId, setModalId] = useState("");
  const [modalKycStatus, setModalKycStatus] = useState<"Verified" | "Under Review" | "Pending Docs">("Verified");
  const [modalRisk, setModalRisk] = useState("45");
  const [modalCurrent, setModalCurrent] = useState("20");
  const [modalLimit, setModalLimit] = useState("100");
  const [modalUnit, setModalUnit] = useState("k");

  // Handle emergency Halt action for Elena Rodriguez or other high risk models
  const handleHaltAccount = (accountId: string, accountName: string) => {
    setMonitoredAccounts(prev => prev.map(acc => {
      if (acc.id === accountId) {
        return {
          ...acc,
          kycStatus: "Halted",
          velocityCurrent: 0, // Freeze limits
          sublabel: "REGULATORY COMPLIANCE LOCK ACTIVE"
        };
      }
      return acc;
    }));

    // Trigger Audit log
    onAddAuditLog?.({
      action: "Emergency Account Halt",
      severity: "Critical",
      status: "SUCCESS",
      module: "transaction-velocity",
      details: `Completed immediate velocity restriction for ${accountName} (ID: ${accountId}) after reaching high risk threshold parameters.`
    });

    triggerLocalToast(`Emergency halt triggered for ${accountName}. Outbound transactions blocked.`, "warning");
  };

  // Resolve or analyze card actions in Urgencies left side column
  const handleResolveAnalystTask = (title: string) => {
    // Generate simple trace
    onAddAuditLog?.({
      action: `Resolved Action: ${title}`,
      severity: "High",
      status: "SUCCESS",
      module: "analyst-interaction",
      details: `Completed quick check sequence on high-priority task marker [${title}]. Posture stabilized.`
    });

    triggerLocalToast(`Regulatory status initialized for task: "${title}". Log appended.`, "success");
  };

  // Handle + New Investigation form submit
  const handleCreateInvestigation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalName || !modalId) {
      triggerLocalToast("Please provide is valid Name and Entity ID parameter.", "warning");
      return;
    }

    const scoreNum = parseInt(modalRisk) || 45;
    const level: "Low" | "Med" | "High" = scoreNum > 75 ? "High" : scoreNum > 40 ? "Med" : "Low";

    const newAcc: MonitoredAccount = {
      id: modalId,
      name: modalName,
      kycStatus: modalKycStatus,
      riskScore: scoreNum,
      riskLevel: level,
      velocityCurrent: parseFloat(modalCurrent) || 0,
      velocityLimit: parseFloat(modalLimit) || 100,
      unit: modalUnit,
      avatarText: modalName.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2),
      avatarBg: "bg-[#003d9b]"
    };

    setMonitoredAccounts(prev => [newAcc, ...prev]);
    setIsInvestigationModalOpen(false);

    // Dynamic Audit Log Creation
    onAddAuditLog?.({
      action: "KYC Case Investigation Initiated",
      severity: level === "High" ? "High" : level === "Med" ? "Medium" : "Low",
      status: "SUCCESS",
      module: "kyc-verification",
      details: `Initiated proactive compliance audit profile for account ${modalName} (ID: ${modalId}) with risk rating ${scoreNum}/100.`
    });

    // Reset fields
    setModalName("");
    setModalId("");
    setModalKycStatus("Verified");
    setModalRisk("45");
    setModalCurrent("20");
    setModalLimit("100");
    setModalUnit("k");

    triggerLocalToast(`Case profile created for ${modalName}. Assigned folder folder-ID #INV-${Math.floor(Math.random() * 8000 + 1000)}.`, "success");
  };

  // Filtering Accounts logic
  const filteredAccounts = useMemo(() => {
    return monitoredAccounts.filter(acc => {
      // 1. Filter by KYC dropdown status
      if (kycFilter !== "All Statuses") {
        if (kycFilter === "Halted" && acc.kycStatus !== "Halted") return false;
        if (kycFilter === "Verified" && acc.kycStatus !== "Verified") return false;
        if (kycFilter === "Under Review" && acc.kycStatus !== "Under Review") return false;
        if (kycFilter === "Pending Docs" && acc.kycStatus !== "Pending Docs") return false;
      }
      // 2. Filter by search query (Insensitive)
      const cleanQuery = analystSearchQuery.trim().toLowerCase();
      if (cleanQuery) {
        return acc.name.toLowerCase().includes(cleanQuery) || acc.id.toLowerCase().includes(cleanQuery);
      }
      return true;
    });
  }, [monitoredAccounts, kycFilter, analystSearchQuery]);

  // Pagination bounds
  const accountsPerPage = 4;
  const totalPages = Math.ceil(filteredAccounts.length / accountsPerPage) || 1;
  const paginatedAccounts = useMemo(() => {
    const start = (currentPage - 1) * accountsPerPage;
    return filteredAccounts.slice(start, start + accountsPerPage);
  }, [filteredAccounts, currentPage]);

  const activePageDisplayString = `Showing ${filteredAccounts.length === 0 ? 0 : (currentPage - 1) * accountsPerPage + 1}-${Math.min(currentPage * accountsPerPage, filteredAccounts.length)} of ${filteredAccounts.length} monitored accounts`;

  // --- Render Compliance Auditor View ---
  if (activeRole === "Compliance Auditor" || activeRole.toLowerCase().includes("auditor")) {
    return (
      <ComplianceAuditorDashboard
        tasks={tasks}
        complianceScore={complianceScore}
        fineRisk={fineRisk}
        pendingAuditsCount={pendingAuditsCount}
        violationsCount={violationsCount}
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        onOpenNewAssessment={onOpenNewAssessment}
        onSelectTask={onSelectTask}
        onExportReport={onExportReport}
        onAddAuditLog={onAddAuditLog}
      />
    );
  }

  // --- Render Compliance Analyst View ---
  if (activeRole === "Compliance Analyst" || activeRole === "Institution Compliance Analyst") {
    return (
      <div className="flex flex-col gap-6 w-full font-sans text-[#191b23] select-none">
        
        {/* TOP STATUS FEEDBACK ALERTS */}
        <AnimatePresence>
          {localToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className={`p-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center justify-between gap-4 z-50 fixed top-6 right-6 max-w-sm ${
                localToast.type === "warning" 
                  ? "bg-amber-50 border-amber-200 text-amber-800" 
                  : localToast.type === "info"
                  ? "bg-blue-50 border-blue-200 text-blue-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <div className="flex items-center gap-2">
                {localToast.type === "warning" ? <AlertTriangle className="w-5 h-5 shrink-0" /> : <ShieldCheck className="w-5 h-5 shrink-0" />}
                <span>{localToast.message}</span>
              </div>
              <button onClick={() => setLocalToast(null)} className="hover:opacity-75 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOP COMPLIANCE NAV BAR */}
        <div className="flex justify-between items-center bg-white border border-[#c3c6d6]/60 rounded-2xl px-5 h-16 shadow-[0_2px_12px_rgba(27,48,34,0.015)] select-none">
          {/* Mock Real header search input connected to search */}
          <div className="relative w-64 md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={analystSearchQuery === " " ? "" : analystSearchQuery}
              onChange={(e) => {
                setAnalystSearchQuery(e.target.value);
                setCurrentPage(1); // Reset to page 1 on active search
              }}
              placeholder="Search accounts, transactions, entities..."
              className="w-full bg-slate-50 border border-slate-200/80 rounded-full h-9 pl-9 pr-4 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-[#003d9b] transition-all"
            />
            {analystSearchQuery.trim() !== "" && (
              <button 
                onClick={() => setAnalystSearchQuery(" ")} 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Header Action Elements */}
          <div className="flex items-center gap-4">
            {/* Bell icon with notification trigger */}
            <div 
              onClick={() => triggerLocalToast("System synchronized: 14 high priority compliance items active.", "info")}
              className="relative p-2 rounded-full hover:bg-slate-100 cursor-pointer text-slate-500 transition-colors"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            </div>

            {/* Config controls */}
            <div 
              onClick={() => triggerLocalToast("Opening system settings. Integrity standard rules enforce CBN-2026.", "info")}
              className="p-2 rounded-full hover:bg-slate-100 cursor-pointer text-slate-500 transition-colors"
            >
              <Settings className="w-4.5 h-4.5" />
            </div>

            {/* Profile Avatar Frame from Mockup */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <img
                alt="Alex Thompson profile headshot"
                className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
              />
            </div>
          </div>
        </div>

        {/* MAIN TITLE BAR */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mt-1">
          <div>
            <h2 className="font-serif text-[30px] md:text-[34px] font-extrabold text-[#1B3022] tracking-tight leading-tight">
              Analyst Dashboard
            </h2>
            <p className="text-[13px] md:text-[14px] text-[#434654] font-medium tracking-wide mt-1.5 leading-relaxed">
              Real-time monitoring and urgent action center.
            </p>
          </div>

          {/* ACTIVE ROLE ACTION BUTTONS BAR */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Active Role Selector dropdown */}
            <div className="bg-[#ededf8] border border-outline-variant/50 rounded-xl px-3.5 py-1.5 flex flex-col justify-center min-w-[210px] relative">
              <span className="text-[9px] font-mono tracking-wider font-extrabold uppercase text-[#003d9b]">
                Active Role
              </span>
              <select
                value={activeRole}
                onChange={(e) => {
                  setActiveRole(e.target.value);
                  triggerLocalToast(`Switched active environment role authorization to: ${e.target.value}`, "info");
                }}
                className="font-sans text-xs font-bold text-[#191b23] bg-transparent outline-none pr-6 cursor-pointer"
              >
                <option value="Compliance Manager">Compliance Manager</option>
                <option value="Compliance Analyst">Institution Compliance Analyst</option>
                <option value="Compliance Auditor">Compliance Auditor</option>
                <option value="Chief Risk Officer">Chief Risk Officer</option>
              </select>
            </div>

            {/* Export action */}
            <button
              type="button"
              onClick={() => {
                onExportReport();
                triggerLocalToast("Initiating secure audit database CSV export...", "success");
              }}
              className="flex items-center justify-center gap-1.5 px-4 h-11 border border-outline-variant/60 rounded-xl bg-white hover:bg-slate-50 transition-all font-sans text-xs font-bold text-[#1B3022] cursor-pointer shadow-sm shadow-indigo-100/30"
            >
              <Download className="w-4 h-4 text-[#003d9b] shrink-0" />
              <span>Export Report</span>
            </button>

            {/* + New Investigation */}
            <button
              type="button"
              onClick={() => setIsInvestigationModalOpen(true)}
              className="flex items-center justify-center gap-1.5 px-5 h-11 rounded-xl bg-[#003d9b] hover:bg-[#002e75] text-white transition-all font-sans text-xs font-bold tracking-wide cursor-pointer shadow-md shadow-indigo-900/15"
            >
              <Plus className="w-4.5 h-4.5 shrink-0" />
              <span>New Investigation</span>
            </button>
          </div>
        </div>

        {/* GRID OF 4 HIGH RESOLUTE STAT METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 select-none">
          {/* STAT 1: System Integrity */}
          <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-[0_4px_16px_rgba(27,48,34,0.015)] relative overflow-hidden flex items-center justify-between min-h-[105px]">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#737685] uppercase">
                SYSTEM INTEGRITY
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-[#191b23] tracking-tight">99.8%</span>
                <span className="text-[11px] font-bold text-emerald-600 flex items-center">↑ 0.1%</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          {/* STAT 2: Urgent Actions */}
          <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-[0_4px_16px_rgba(27,48,34,0.015)] relative overflow-hidden flex items-center justify-between min-h-[105px]">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#737685] uppercase">
                URGENT ACTIONS
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-[#191b23] tracking-tight">14</span>
                <span className="text-[11px] font-bold text-red-600 flex items-center">↑ 3 new</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>

          {/* STAT 3: Pending Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200/70 p-5 shadow-[0_4px_16px_rgba(27,48,34,0.015)] relative overflow-hidden flex items-center justify-between min-h-[105px]">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#737685] uppercase">
                PENDING REVIEWS
              </span>
              <div className="flex flex-col mt-1.5">
                <span className="text-3xl font-black text-[#191b23] tracking-tight">42</span>
                <span className="text-[10px] font-semibold text-amber-700 leading-none">Requires attention</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>

          {/* STAT 4: Avg Resolution Time */}
          <div className="bg-white rounded-2xl border border-[#c3c6d6]/50 p-5 shadow-[0_4px_16px_rgba(27,48,34,0.015)] relative overflow-hidden flex items-center justify-between min-h-[105px]">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#737685] uppercase">
                AVG RESOLUTION TIME
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-[#191b23] tracking-tight">2.4h</span>
                <span className="text-[11px] font-bold text-cyan-600 flex items-center">↓ 15m</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* TWO INTERACTIVE COLUMNS SECTION */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start select-none">
          
          {/* LEFT COLUMN: Urgent Actions list (xl:col-span-5) */}
          <div className="xl:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_4px_24px_rgba(27,48,34,0.01)] flex flex-col justify-between min-h-[580px]">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <h3 className="text-base font-bold text-[#1B3022] font-serif flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                  Urgent Actions
                </h3>
                <span className="bg-red-50 text-red-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  14 Tasks
                </span>
              </div>

              {/* Stack of Cards (Matches picture perfectly!) */}
              <div className="flex flex-col gap-3">
                
                {/* CARD 1: STR Filing Due */}
                <div className="p-4 rounded-xl border border-red-100 bg-red-50/5 hover:bg-red-50/20 transition-all flex flex-col gap-2 relative">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-red-700 tracking-wider">STR FILING DUE</span>
                    <span className="text-[10px] font-semibold text-red-600">2h remaining</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    Suspicious activity detected on account #8892-A. Threshold exceeded by 400%.
                  </p>
                  <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-100/60">
                    <span className="text-[10px] font-mono text-slate-500 font-medium">Assigned to: You</span>
                    <button 
                      onClick={() => handleResolveAnalystTask("STR Filing Due - Account #8892-A")}
                      className="text-[10px] font-bold text-red-700 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Resolve</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* CARD 2: PEP Match Review */}
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/10 hover:bg-amber-50/25 transition-all flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-amber-800 tracking-wider">PEP MATCH REVIEW</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[9px] font-mono font-bold uppercase">In Progress</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    Potential politically exposed person match for newly onboarded client "S. Al-Fayed".
                  </p>
                  <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-100/60">
                    <span className="text-[10px] font-mono text-slate-500 font-medium">Assigned to: Team Alpha</span>
                    <button 
                      onClick={() => handleResolveAnalystTask("PEP Match Review - client 'S. Al-Fayed'")}
                      className="text-[10px] font-bold text-amber-800 hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Analyze</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* CARD 3: High-Risk Transfer */}
                <div className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-slate-600 tracking-wider">HIGH-RISK TRANSFER</span>
                    <span className="text-[10px] font-semibold text-slate-500 font-medium">Pending</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                    Outbound transfer of $250k to unverified jurisdiction. Requires manual sign-off.
                  </p>
                  <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-100/60">
                    <span className="text-[10px] font-mono text-slate-500 font-medium">Assigned to: Pool</span>
                    <button 
                      onClick={() => handleResolveAnalystTask("High-Risk Transfer - $250k Limit")}
                      className="text-[10px] font-bold text-[#003d9b] hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Authorize</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* CARD 4: Document Expiry */}
                <div className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-slate-600 tracking-wider">DOCUMENT EXPIRY</span>
                    <span className="text-[10px] font-semibold text-slate-500">Tomorrow</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                    Corporate registration documents for Nexus Corp are expiring.
                  </p>
                  <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-100/60">
                    <span className="text-[10px] font-mono text-slate-500 font-medium">Assigned to: You</span>
                    <button 
                      onClick={() => handleResolveAnalystTask("Document Expiry - Nexus Corp")}
                      className="text-[10px] font-bold text-[#003d9b] hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Process</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* View All Actions Trigger */}
            <div className="border-t border-slate-100 pt-3.5 mt-4">
              <button 
                onClick={() => {
                  setKycFilter("All Statuses");
                  setAnalystSearchQuery(" ");
                  triggerLocalToast("Synchronized work queues. Refreshing items database.", "info");
                }}
                className="w-full h-11 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-bold font-semibold text-slate-600 flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <span>View All Actions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: KYC & Velocity Monitor (xl:col-span-12 is perfect grid layout) */}
          <div className="xl:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_4px_24px_rgba(27,48,34,0.01)] min-h-[580px] flex flex-col justify-between">
            
            <div>
              {/* Header with Title and Filters */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4 select-none">
                <div>
                  <h3 className="text-base font-bold text-[#1B3022] font-serif flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#003d9b]" />
                    <span>KYC & Velocity Monitor</span>
                  </h3>
                </div>

                {/* Filters Dropdown */}
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 shrink-0">
                  <span className="text-[10px] font-mono font-bold text-[#003d9b]">KYC STATUS:</span>
                  <select
                    value={kycFilter}
                    onChange={(e) => {
                      setKycFilter(e.target.value);
                      setCurrentPage(1); // Set bound to page 1
                    }}
                    className="bg-transparent border-none text-xs font-bold text-[#191b23] outline-none cursor-pointer pr-3 max-w-[120px]"
                  >
                    <option value="All Statuses">All Statuses</option>
                    <option value="Verified">Verified</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Pending Docs">Pending Docs</option>
                    <option value="Halted">Halted</option>
                  </select>
                </div>
              </div>

              {/* TABLE CONTAINER */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#191b23] border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-slate-100 font-mono text-[9px] uppercase text-[#737685] tracking-wider select-none">
                      <th className="py-2 px-1">Account &amp; Entity</th>
                      <th className="py-2 px-3">KYC Status</th>
                      <th className="py-2 px-3 text-center">Risk Score</th>
                      <th className="py-2 px-4">Velocity (7d limit)</th>
                      <th className="py-2 px-2 text-center w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {paginatedAccounts.map(acc => {
                      const velocityPercent = acc.kycStatus === "Halted" ? 0 : Math.min(100, Math.floor((acc.velocityCurrent / acc.velocityLimit) * 100));
                      return (
                        <tr key={acc.id} className="hover:bg-slate-50/40 transition-all font-sans group">
                          {/* Account Entity column */}
                          <td className="py-3 px-1">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-8 h-8 rounded-full ${acc.avatarBg} text-white flex items-center justify-center font-mono font-bold text-[11px] shrink-0`}>
                                {acc.avatarText}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="font-bold text-[13px] text-slate-900 leading-tight block group-hover:text-[#003d9b] transition-colors">{acc.name}</span>
                                <span className="text-[10px] font-mono text-slate-500 font-medium tracking-wide mt-0.5">ID: {acc.id}</span>
                              </div>
                            </div>
                          </td>

                          {/* KYC Status Badge column */}
                          <td className="py-3 px-3">
                            {acc.kycStatus === "Verified" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono text-emerald-700 bg-emerald-50 border border-emerald-100/50">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                Verified
                              </span>
                            ) : acc.kycStatus === "Under Review" ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono text-amber-800 bg-amber-50 border border-amber-200/50">
                                <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                                Under Review
                              </span>
                            ) : acc.kycStatus === "Halted" ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono text-red-800 bg-red-100 border border-red-300">
                                <Lock className="w-3 h-3 text-red-700 shrink-0" />
                                Halted
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono text-slate-700 bg-slate-50 border border-slate-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                                Pending Docs
                              </span>
                            )}
                          </td>

                          {/* Risk Rating column */}
                          <td className="py-3 px-3 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-bold ${
                              acc.riskLevel === "High" 
                                ? "text-red-800 bg-red-50 font-extrabold" 
                                : acc.riskLevel === "Med"
                                ? "text-amber-800 bg-amber-50"
                                : "text-slate-700"
                            }`}>
                              {acc.riskScore} {acc.riskLevel}
                            </span>
                          </td>

                          {/* Velocity Meter limits bar column */}
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1 select-none">
                              <div className="flex justify-between text-[10px] font-semibold text-slate-700 font-mono">
                                <span>₦{acc.velocityCurrent}{acc.unit} / ₦{acc.velocityLimit}{acc.unit}</span>
                                <span>{velocityPercent}%</span>
                              </div>
                              {/* Sliders track */}
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  style={{ width: `${velocityPercent}%` }}
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    acc.kycStatus === "Halted" 
                                      ? "bg-slate-800" 
                                      : velocityPercent > 90 
                                      ? "bg-red-600 animate-pulse" 
                                      : velocityPercent > 60
                                      ? "bg-amber-600"
                                      : "bg-[#003d9b]"
                                  }`}
                                />
                              </div>
                              {acc.sublabel && (
                                <span className={`text-[9px] font-mono leading-none font-bold block ${acc.kycStatus === "Halted" ? "text-red-700" : "text-red-500 animate-pulse"}`}>
                                  {acc.sublabel}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Emergency Halt control elements */}
                          <td className="py-3 px-2 text-center">
                            {acc.kycStatus === "Halted" ? (
                              <span className="text-[10px] font-mono font-extrabold text-[#737685] select-none block italic bg-slate-100 py-1.5 rounded-md border border-slate-200/50">
                                Halted
                              </span>
                            ) : acc.kycStatus === "Under Review" && acc.riskLevel === "High" ? (
                              <button
                                onClick={() => handleHaltAccount(acc.id, acc.name)}
                                className="px-3 py-1.5 rounded-md text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer w-16 text-center select-none shadow hover:shadow-md outline-none"
                              >
                                Halt
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  onAddAuditLog?.({
                                    action: "KYC Folder Checked",
                                    severity: "Low",
                                    status: "SUCCESS",
                                    module: "kyc-verification",
                                    details: `Completed interactive checklist review for ${acc.name} (ID: ${acc.id}). Data verified.`
                                  });
                                  triggerLocalToast(`E-verification checklist verified for ${acc.name}.`, "success");
                                }}
                                className="px-2.5 py-1 border border-slate-200 rounded-md text-[10px] font-semibold text-slate-600 hover:text-[#003d9b] hover:bg-slate-50 transition-colors cursor-pointer outline-none select-none"
                              >
                                Review
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {filteredAccounts.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs font-mono text-slate-500 italic bg-slate-50/50">
                          🔍 No monitored accounts match the selected status or filter parameters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* PAGINATION SECTION */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4 select-none">
              <span className="text-[11px] font-mono text-slate-500 font-semibold leading-relaxed">
                {activePageDisplayString}
              </span>
              <div className="flex items-center gap-1">
                {/* Back page arrow */}
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200/80 hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {/* Indexed pagination circles */}
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentPage === i + 1
                        ? "bg-[#003d9b] text-white"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                {/* Next page arrow */}
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200/80 hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* ========================================================== */}
        {/* + NEW CASE INVESTIGATION POPUP DIALOG MODAL */}
        {/* ========================================================== */}
        <AnimatePresence>
          {isInvestigationModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn select-none">
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden p-6 relative font-sans"
              >
                {/* Header Row */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#003d9b] shrink-0" />
                    <h3 className="text-lg font-bold font-serif text-[#1B3022]">
                      New Investigation Trigger
                    </h3>
                  </div>
                  <button 
                    onClick={() => setIsInvestigationModalOpen(false)}
                    className="p-1 px-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form fields */}
                <form onSubmit={handleCreateInvestigation} className="flex flex-col gap-4">
                  
                  {/* Account detail columns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-mono font-bold text-[#737685] uppercase">
                        Account / Entity Name
                      </label>
                      <input
                        type="text"
                        required
                        value={modalName}
                        onChange={(e) => setModalName(e.target.value)}
                        placeholder="e.g. Fatima Al-Sayed"
                        className="h-10 px-3 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#003d9b] focus:ring-1 focus:ring-[#003d9b]/10 focus:bg-white"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-mono font-bold text-[#737685] uppercase">
                        Entity Target ID
                      </label>
                      <input
                        type="text"
                        required
                        value={modalId}
                        onChange={(e) => setModalId(e.target.value)}
                        placeholder="e.g. 5589-K"
                        className="h-10 px-3 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:border-[#003d9b] focus:ring-1 focus:ring-[#003d9b]/10 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* KYC Dropdowns select status */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-mono font-bold text-[#737685] uppercase">
                        KYC Status Checklist
                      </label>
                      <select
                        value={modalKycStatus}
                        onChange={(e) => setModalKycStatus(e.target.value as any)}
                        className="h-10 px-2.5 border border-slate-200 rounded-xl text-[#191b23] text-xs font-bold focus:outline-none focus:border-[#003d9b] select-none"
                      >
                        <option value="Verified">Verified</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Pending Docs">Pending Docs</option>
                      </select>
                    </div>

                    {/* Risk Slider Score */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-mono font-bold text-[#737685] uppercase flex justify-between">
                        <span>Risk Target Score</span>
                        <span className="text-[#003d9b] font-mono font-black">{modalRisk} / 100</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={modalRisk}
                        onChange={(e) => setModalRisk(e.target.value)}
                        className="h-10 cursor-pointer accent-[#003d9b]"
                      />
                    </div>
                  </div>

                  {/* Velocity Limit details */}
                  <div className="bg-slate-50 border border-slate-200/50 p-3.5 rounded-2xl flex flex-col gap-2">
                    <span className="text-[10px] font-mono font-extrabold text-[#737685] uppercase tracking-wider block border-b border-slate-200/80 pb-1.5 mb-1 select-none">
                      7-Day Monitored Threshold Limits
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-mono font-extrabold text-slate-500 uppercase">Usage Status</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={modalCurrent}
                          onChange={(e) => setModalCurrent(e.target.value)}
                          placeholder="e.g. 45"
                          className="h-9 px-2 border border-slate-200 rounded-lg text-slate-800 text-xs font-semibold focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-mono font-extrabold text-slate-500 uppercase">Hard Limits</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={modalLimit}
                          onChange={(e) => setModalLimit(e.target.value)}
                          placeholder="e.g. 100"
                          className="h-9 px-2 border border-slate-200 rounded-lg text-slate-800 text-xs font-semibold focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-mono font-extrabold text-slate-500 uppercase">Denom</label>
                        <select
                          value={modalUnit}
                          onChange={(e) => setModalUnit(e.target.value)}
                          className="h-9 px-1.5 border border-slate-200 rounded-lg text-[#191b23] text-xs font-bold"
                        >
                          <option value="k">Thousands (₦k)</option>
                          <option value="M">Millions (₦M)</option>
                        </select>
                      </div>

                    </div>
                  </div>

                  {/* Submit Controls */}
                  <div className="flex gap-3 justify-end mt-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsInvestigationModalOpen(false)}
                      className="px-4 h-10 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer outline-none"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 h-10 rounded-lg bg-[#003d9b] hover:bg-[#002e75] text-white text-xs font-bold flex items-center gap-1 cursor-pointer outline-none transition-all shadow"
                    >
                      <span>Initiate Case Scan</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // --- Render Original Compliance Manager Overview (Pre-existing backup) ---
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6 w-full font-sans text-on-surface select-none"
    >
      {/* Top Header Row of Main Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="font-serif text-[32px] md:text-[38px] font-extrabold text-[#1B3022] tracking-tight leading-tight">
            Compliance Overview
          </h2>
          <p className="text-[13px] md:text-[14px] text-[#434654] font-medium tracking-wide mt-1.5 leading-relaxed">
            Real-time regulatory posture and critical action items.
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Active Role Selector */}
          <div className="bg-[#ededf8] border border-outline-variant/50 rounded-xl px-3 py-1.5 flex flex-col justify-center min-w-[150px]">
            <span className="text-[9px] font-mono tracking-wider font-extrabold uppercase text-[#003d9b]">
              Active Role
            </span>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value)}
              className="font-sans text-xs font-bold text-[#191b23] bg-transparent outline-none pr-6 cursor-pointer"
            >
              <option value="Compliance Manager">Compliance Manager</option>
              <option value="Compliance Analyst">Compliance Analyst</option>
              <option value="Compliance Auditor">Compliance Auditor</option>
              <option value="Chief Risk Officer">Chief Risk Officer</option>
            </select>
          </div>

          {/* Export Report */}
          <button
            type="button"
            onClick={onExportReport}
            className="flex items-center justify-center gap-1.5 px-4 h-11 border border-outline-variant/60 rounded-xl bg-white hover:bg-slate-50 transition-all font-sans text-xs font-bold font-semibold text-[#1B3022] cursor-pointer shadow-sm shadow-indigo-100/30"
          >
            <Download className="w-4 h-4 text-[#003d9b] shrink-0" />
            <span>Export Report</span>
          </button>

          {/* + New Assessment */}
          <button
            type="button"
            onClick={onOpenNewAssessment}
            className="flex items-center justify-center gap-1.5 px-5 h-11 rounded-xl bg-[#003d9b] hover:bg-[#002e75] text-white transition-all font-sans text-xs font-bold tracking-wide cursor-pointer shadow-md shadow-indigo-900/15"
          >
            <Plus className="w-4.5 h-4.5 shrink-0" />
            <span>New Assessment</span>
          </button>
        </div>
      </div>

      {/* Bento-style Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* CARD 1: Compliance Score Donut Chart */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 p-5 shrink-0 shadow-[0_4px_24px_rgba(27,48,34,0.02)] flex flex-col justify-between min-h-[295px]">
          <div>
            <span className="text-xs font-bold text-[#1b3022] font-display uppercase tracking-wider block mb-2">
              Compliance Score
            </span>
            <span className="bg-emerald-50 text-emerald-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              Stable
            </span>
          </div>

          {/* SENSORY Donut SVG progress chart */}
          <div className="relative flex items-center justify-center py-4">
            <svg className="w-36 h-36 transform -rotate-90">
              {/* Circular Track */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-[#f3f3fd]"
                strokeWidth="11"
                fill="transparent"
              />
              {/* Circular Progress track with glowing/drop shadow styles */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-[#003d9b] transition-all duration-700 ease-out"
                strokeWidth="11"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            {/* Centered Percentage indicators */}
            <div className="absolute text-center flex flex-col">
              <span className="font-display text-3xl font-extrabold tracking-tight text-[#191b23]">
                {complianceScore.toFixed(0)}%
              </span>
              <span className="text-[10px] font-mono tracking-wider text-[#737685] font-semibold uppercase mt-0.5">
                System Active
              </span>
            </div>
          </div>

          {/* Card bottom comparison parameters */}
          <div className="border-t border-slate-100 pt-3 flex justify-between text-xs mt-1">
            <div className="flex flex-col">
              <span className="text-[10px] font-mono text-[#737685] uppercase">vs Last Month</span>
              <span className="text-emerald-600 font-bold mt-0.5">↑ +3.4%</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[10px] font-mono text-[#737685] uppercase">Target</span>
              <span className="text-[#191b23] font-bold mt-0.5">95.0%</span>
            </div>
          </div>
        </div>

        {/* CARD 2: Estimated Fine Risk (warning icon) */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 p-5 shrink-0 shadow-[0_4px_24px_rgba(27,48,34,0.02)] flex flex-col justify-between min-h-[295px] relative overflow-hidden">
          {/* Accent decoration overlay */}
          <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
          
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5.5 h-5.5" />
            </div>
            <span className="bg-red-50 text-red-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              High Priority
            </span>
          </div>

          <div className="py-2">
            <span className="text-[#434654] text-xs font-bold block">
              Estimated Fine Risk
            </span>
            <span className="font-display text-[26px] xl:text-[30px] font-extrabold text-red-700 leading-none tracking-tight block mt-3 antialiased">
              {formatNaira(fineRisk)}
            </span>
          </div>

          {/* Warning label description metrics */}
          <div className="border-t border-slate-100 pt-3 flex gap-2 items-center text-xs mt-1">
            <div className="text-[11px] leading-snug">
              <span className="text-red-700 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                Projected increase
              </span>
              <span className="text-[#737685] mt-0.5 block">if unmitigated by Q3</span>
            </div>
          </div>
        </div>

        {/* CARD 3: Pending Audits */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 p-5 shrink-0 shadow-[0_4px_24px_rgba(27,48,34,0.02)] flex flex-col justify-between min-h-[140px]">
          <div>
            <span className="text-[#434654] text-xs font-semibold block uppercase font-display tracking-wider">
              Pending Audits
            </span>
            <span className="font-display text-4xl font-black text-[#191b23] block mt-4">
              {pendingAuditsCount}
            </span>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-[11px] font-mono text-[#737685] uppercase">ACTIVE CHECKS</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#003d9b] flex items-center justify-center">
              <CheckSquare className="w-4.5 h-4.5" />
            </div>
          </div>
        </div>

        {/* CARD 4: Policy Violations */}
        <div className="bg-white rounded-2xl border border-outline-variant/40 p-5 shrink-0 shadow-[0_4px_24px_rgba(27,48,34,0.02)] flex flex-col justify-between min-h-[140px]">
          <div>
            <span className="text-[#434654] text-xs font-semibold block uppercase font-display tracking-wider">
              Policy Violations
            </span>
            <span className="font-display text-4xl font-black text-[#191b23] block mt-4">
              {violationsCount}
            </span>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-[11px] font-mono text-[#737685] uppercase">FLAGGED THREATS</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-4.5 h-4.5" />
            </div>
          </div>
        </div>

      </div>

      {/* Urgent Actions Queue Section Table */}
      <div className="bg-white rounded-2xl border border-outline-variant/40 p-6 shadow-[0_4px_24px_rgba(27,48,34,0.02)]">
        <div className="flex justify-between items-center gap-4 border-b border-slate-100 pb-4 mb-2">
          <div>
            <h3 className="font-serif text-[18px] md:text-[20px] font-bold text-[#1B3022] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping shrink-0" />
              Urgent Actions Queue
            </h3>
            <p className="text-[12px] text-[#434654] font-medium leading-relaxed mt-1">
              Requires immediate compliance officer intervention.
            </p>
          </div>
          <button
            type="button"
            className="text-[12px] font-mono font-bold text-[#003d9b] hover:underline flex items-center gap-1 transition-all text-left"
          >
            <span>View All</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Responsive Table Layout */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#191b23] border-collapse">
            <thead>
              <tr className="border-b border-slate-100 font-mono text-[10px] uppercase text-[#737685] tracking-wider select-none">
                <th className="py-3 px-3.5 text-center w-24">Task ID</th>
                <th className="py-3 px-4">Action Item</th>
                <th className="py-3 px-4 text-center w-28">Risk Level</th>
                <th className="py-3 px-4 w-40">Deadline</th>
                <th className="py-3 px-4 text-center w-28">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              
              {tasks.filter(t => t.status === "Pending").map((task) => (
                <tr 
                  key={task.id} 
                  className="hover:bg-[#f3f3fd]/20 transition-all font-sans group"
                >
                  {/* Task ID */}
                  <td className="py-3.5 px-3.5 text-center font-mono font-bold text-[#737685] group-hover:text-[#003d9b] transition-colors">
                    {task.id}
                  </td>
                  
                  {/* Action Item Description */}
                  <td className="py-3.5 px-4 font-sans">
                    <div className="font-semibold text-sm text-[#1B3022] leading-snug">
                      {task.title}
                    </div>
                    <div className="text-[11px] text-[#434654] font-medium mt-1 leading-normal max-w-sm">
                      {task.subtitle}
                    </div>
                  </td>
                  
                  {/* Risk Level Badge */}
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold rounded-full ${
                      task.riskLevel === "Critical" 
                        ? "bg-red-50 text-red-700 border border-red-200/50" 
                        : task.riskLevel === "High"
                        ? "bg-orange-50 text-orange-700 border border-orange-200/50"
                        : task.riskLevel === "Medium"
                        ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                        : "bg-blue-50 text-blue-700 border border-blue-200/50"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        task.riskLevel === "Critical" ? "bg-red-600" :
                        task.riskLevel === "High" ? "bg-orange-600" :
                        task.riskLevel === "Medium" ? "bg-amber-600" : "bg-blue-600"
                      }`} />
                      {task.riskLevel}
                    </span>
                  </td>
                  
                  {/* Deadline Parameters */}
                  <td className="py-3.5 px-4 font-mono font-bold text-[#434654] leading-relaxed">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300" />
                      {task.deadline}
                    </span>
                  </td>
                  
                  {/* Action Trigger Buttons */}
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => onSelectTask(task)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all border outline-none cursor-pointer active:scale-95 ${
                        task.riskLevel === "Critical"
                          ? "border-red-600 text-red-700 bg-red-50/20 hover:bg-red-600 hover:text-white"
                          : task.riskLevel === "High"
                          ? "border-orange-600 text-orange-700 bg-orange-50/20 hover:bg-orange-600 hover:text-white"
                          : "border-indigo-600 text-indigo-700 bg-indigo-50/20 hover:bg-indigo-600 hover:text-white"
                      }`}
                    >
                      {task.actionLabel}
                    </button>
                  </td>
                </tr>
              ))}
              
              {tasks.filter(t => t.status === "Pending").length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center font-mono text-xs text-[#737685] bg-slate-50/50">
                    🎉 Excellent! All urgent regulatory flags have been cleared completely.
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
