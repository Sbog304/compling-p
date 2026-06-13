/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  Compass, 
  KeyRound, 
  ArrowLeft, 
  X, 
  Loader2, 
  ShieldAlert, 
  Info, 
  Eye, 
  EyeOff,
  HelpCircle,
  Copy,
  Check,
  Server,
  Terminal,
  LayoutDashboard,
  FileText,
  Layers,
  Activity,
  TrendingUp,
  LogOut
} from "lucide-react";

import { 
  ActiveDashboardTab, 
  ComplianceTask, 
  AuditLog, 
  Framework,
  RiskLevel
} from "./types";

import { DashboardView } from "./components/DashboardView";
import { AuditLogsView } from "./components/AuditLogsView";
import { FrameworksView } from "./components/FrameworksView";
import { RiskAssessmentView } from "./components/RiskAssessmentView";
import { ReportingView } from "./components/ReportingView";
import { NewAssessmentModal } from "./components/NewAssessmentModal";
import { TaskInteractionsModals } from "./components/TaskInteractionsModals";

interface Toast {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

export default function App() {
  // Navigation State: "role-select" | "login" | "mfa-setup" | "success" (Secured Dashboard Portal)
  const [activeTab, setActiveTab] = useState<"role-select" | "login" | "mfa-setup" | "success">("role-select");
  const [activeDashboardTab, setActiveDashboardTab] = useState<ActiveDashboardTab>("dashboard");

  // Input states for Login Page
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberDevice, setRememberDevice] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState<{ email?: string; password?: string }>({});
  const [loginLoading, setLoginLoading] = useState(false);

  // States for standard verification PIN (from Login page transition)
  const [fortressMfaCode, setFortressMfaCode] = useState("");
  const [fortressMfaError, setFortressMfaError] = useState("");
  const [fortressStep, setFortressStep] = useState<"credentials" | "verify">("credentials");

  // States for FIRST TIME MFA SETUP (the requested screen)
  const [mfaDigit4, setMfaDigit4] = useState("");
  const [mfaDigit5, setMfaDigit5] = useState("");
  const [mfaDigit6, setMfaDigit6] = useState("");
  const [isCopiedSecret, setIsCopiedSecret] = useState(false);
  const [manualEntryMode, setManualEntryMode] = useState(false);
  const [setupLoading, setSetupLoading] = useState(false);
  const [setupError, setSetupError] = useState("");

  // System status / modal interactive flags
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSystemStatsOpen, setIsSystemStatsOpen] = useState(false);
  const [ssoRedirecting, setSsoRedirecting] = useState<string | null>(null);

  // Focus tracking for highlight micro-interactions
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Notification Toast state
  const [toasts, setToasts] = useState<Toast[]>([]);

  // DOM Refs for multi-digit jumps
  const codeDigit4Ref = useRef<HTMLInputElement>(null);
  const codeDigit5Ref = useRef<HTMLInputElement>(null);
  const codeDigit6Ref = useRef<HTMLInputElement>(null);

  // Simulated live counters for authentic enterprise experience
  const [countdown, setCountdown] = useState(30);

  // Compliance Manager Dashboard state values
  const [activeRole, setActiveRole] = useState("Compliance Analyst");

  // User profile derived state mapping
  const currentProfile = useMemo(() => {
    if (activeRole.toLowerCase().includes("analyst")) {
      return {
        name: "Alex Thompson",
        id: "a_thompson@compli.ng",
        role: "Compliance Analyst",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
        badge: "INSTITUTION_ANALYST"
      };
    } else if (activeRole.toLowerCase().includes("auditor")) {
      return {
        name: "Sarah Jenkins",
        id: "s_jenkins@compli.ng",
        role: "Compliance Auditor",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop",
        badge: "SECURE_AUDITOR"
      };
    } else {
      return {
        name: "Marcus Vance",
        id: "m_vance@compli.ng",
        role: "Compliance Manager",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&auto=format&fit=crop",
        badge: "COMPLIANCE_MANAGER"
      };
    }
  }, [activeRole]);

  const [selectedTask, setSelectedTask] = useState<ComplianceTask | null>(null);
  const [isNewAssessmentOpen, setIsNewAssessmentOpen] = useState(false);

  // Sandbox Tasks (Initially matching provided screenshot)
  const [tasks, setTasks] = useState<ComplianceTask[]>([
    {
      id: "#TSK-8921",
      title: "KYC Re-verification",
      subtitle: "High Net Worth Client Portfolio",
      riskLevel: "High",
      deadline: "Today, 14:00",
      actionLabel: "Review",
      status: "Pending",
      description: "Perform mandatory high net-worth client review protocol and screen sanctions database files.",
      framework: "ISO 27001"
    },
    {
      id: "#TSK-8922",
      title: "Monthly STR Filing",
      subtitle: "Suspicious Transaction Report - Branch A",
      riskLevel: "Critical",
      deadline: "Tomorrow",
      actionLabel: "File Report",
      status: "Pending",
      description: "Submit suspected financial transfers file to CBN based on local branch alert indicators.",
      framework: "CBN Guidelines"
    },
    {
      id: "#TSK-8925",
      title: "PEP Match Review",
      subtitle: "New Vendor Onboarding (Entity 4042)",
      riskLevel: "Medium",
      deadline: "Oct 24, 2023",
      actionLabel: "Analyze",
      status: "Pending",
      description: "Evaluate name database match triggers suggesting PEP associations for active vendor.",
      framework: "NDPR Audit"
    }
  ]);

  // Framework Checklist models supporting live percentage calculations
  const [frameworks, setFrameworks] = useState<Framework[]>([
    {
      id: "cbn",
      name: "CBN Banking Laws",
      description: "Central Bank of Nigeria frameworks managing money laundering, reporting structures, and liquidity monitoring controls.",
      score: 80,
      totalControls: 5,
      compliantControls: 4,
      controls: [
        { id: "CBN-01", name: "Client KYC Profiling Protocols", description: "Mandate documentation for corporate account configurations.", status: "Compliant" },
        { id: "CBN-02", name: "Automated STR Reporting", description: "Enable background triggers for suspicious segmented transfers.", status: "Non-Compliant" },
        { id: "CBN-03", name: "AML Compliance Director Checkpoint", description: "Designate and authorize specific roles to check and register audits.", status: "Compliant" },
        { id: "CBN-04", name: "Quarterly Asset Telemetry Sharing", description: "Regularly report liquidity levels directly to public agencies.", status: "Compliant" },
        { id: "CBN-05", name: "Kinship Assessment Logs", description: "Register familial mappings for PEP related associations.", status: "Compliant" }
      ]
    },
    {
      id: "ndpr",
      name: "NDPR Data Privacy",
      description: "Nigeria Data Protection Regulation criteria ensuring user authorization logging, consent structures, and secure databases.",
      score: 75,
      totalControls: 4,
      compliantControls: 3,
      controls: [
        { id: "NDPR-01", name: "Consent Agreement Logs", description: "Capture explicit approvals for telemetry cookie caching databases.", status: "Compliant" },
        { id: "NDPR-02", name: "Dynamic Asset Mapping Layout", description: "Create visual records listing active files and server hosting endpoints.", status: "Non-Compliant" },
        { id: "NDPR-03", name: "Data Protection Officer Appointee", description: "Designate a dedicated DPO resource and register them federally.", status: "Compliant" },
        { id: "NDPR-04", name: "Annual Privacy Audit Dossier", description: "Compile and audit technical operations parameters on a yearly basis.", status: "Compliant" }
      ]
    },
    {
      id: "iso",
      name: "ISO 27001 Security",
      description: "Universal Information Security standards governing hardware tracking, cryptographic protocols, and disaster guidelines.",
      score: 75,
      totalControls: 4,
      compliantControls: 3,
      controls: [
        { id: "ISO-01", name: "Hardware Compute Registry", description: "Log coordinates of physical server blocks, ports, and databases.", status: "Compliant" },
        { id: "ISO-02", name: "Strict Verification Access Rules", description: "Govern portal endpoints using JWT tokens, cookies, and multi-factor authorization.", status: "Compliant" },
        { id: "ISO-03", name: "Rotative Cryptative Vault Keys", description: "Enforce regular cryptographic certificate cycles and salt encryption parameters.", status: "Compliant" },
        { id: "ISO-04", name: "Disaster Recovery Guideline Files", description: "Formulate contingency protocols and regular database backups status listings.", status: "Non-Compliant" }
      ]
    }
  ]);

  // Audit Logs (populated with actions and handshakes)
  const [logs, setLogs] = useState<AuditLog[]>([
    {
      id: "LOG-3829",
      timestamp: "Today, 07:12:05",
      actor: "sys_auth",
      action: "MFA PIN Verification Passed",
      severity: "Low",
      status: "SUCCESS",
      module: "auth-engine",
      details: "Approved standard TOTP validation sequence generated dynamically by user device."
    },
    {
      id: "LOG-3828",
      timestamp: "Today, 07:11:42",
      actor: "a_thompson@compli.ng",
      action: "Session established via Okta SSO",
      severity: "Low",
      status: "SUCCESS",
      module: "session-manager",
      details: "Establishing secure cryptographic handshakes with external identity provider."
    },
    {
      id: "LOG-3827",
      timestamp: "Yesterday, 18:24:31",
      actor: "sys_guard",
      action: "NIST control update handshake",
      severity: "Medium",
      status: "SUCCESS",
      module: "policy-compliance",
      details: "System self-auditing routines validated 12 normal latency cluster nodes."
    },
    {
      id: "LOG-3826",
      timestamp: "Yesterday, 14:15:20",
      actor: "r_morris@compli.ng",
      action: "Automated weekly CBN audit report",
      severity: "High",
      status: "SUCCESS",
      module: "reporting-ledger",
      details: "Compiled statutory report with zero clearance failures detected."
    }
  ]);

  // Dynamically calculated numbers based on framework checklist status
  const totalViolations = frameworks.reduce(
    (acc, fw) => acc + fw.controls.filter((c) => c.status === "Non-Compliant").length,
    0
  );

  const pendingAuditsCount = tasks.filter((t) => t.status === "Pending").length;

  // Global score is the mathematical average of the 3 active frameworks score
  const globalComplianceScore = frameworks.reduce((acc, fw) => acc + fw.score, 0) / frameworks.length;

  // Estimated fines: Base is 15,000,000 Naira per active non-compliant control
  const estimatedFineRisk = totalViolations * 15000000;

  // Standard timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const copyManualSecretKey = () => {
    navigator.clipboard.writeText("K5XG 43DP O5XX E3TP");
    setIsCopiedSecret(true);
    addToast("Secret Key copied! Setup code: K5XG43DPO5XXE3TP", "success");
    setTimeout(() => setIsCopiedSecret(false), 2000);
  };

  // Actions
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { email?: string; password?: string } = {};
    
    if (!loginEmail) {
      newErrors.email = "Primary Email Address is required";
    } else if (!/\S+@\S+\.\S+/.test(loginEmail)) {
      newErrors.email = "Format error - must be a valid institutional address";
    }

    if (!loginPassword) {
      newErrors.password = "Secured system password is required";
    } else if (loginPassword.length < 5) {
      newErrors.password = "Authentication key must exceed 5 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setLoginErrors(newErrors);
      addToast("Please rectify highlighted system validation flags.", "error");
      return;
    }

    setLoginErrors({});
    setLoginLoading(true);

    setTimeout(() => {
      setLoginLoading(false);
      setFortressStep("verify");
      addToast("Security credentials verified. Requesting active MFA PIN sequence.", "success");
    }, 1000);
  };

  const handleFortressCodeVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fortressMfaCode.length !== 6 || !/^\d+$/.test(fortressMfaCode)) {
      setFortressMfaError("Pin must be a 6-digit cryptographic sequence.");
      addToast("Invalid code key entered.", "error");
      return;
    }

    setFortressMfaError("");
    setLoginLoading(true);

    setTimeout(() => {
      setLoginLoading(false);
      setActiveTab("success");
      setFortressStep("credentials");
      addToast("Clearance level verified. Secured session container established.", "success");
    }, 1200);
  };

  const handleMfaSetupVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!mfaDigit4 || !mfaDigit5 || !mfaDigit6) {
      setSetupError("Please specify all missing key validation sequences.");
      addToast("Setup failed: Verification code must be fully defined.", "error");
      return;
    }

    setSetupError("");
    setSetupLoading(true);

    // Dynamic logging of the MFA Configuration action
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(3830 + Math.random() * 200)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: "First-time TOTP Registered",
      severity: "Medium",
      status: "SUCCESS",
      module: "auth-engine",
      details: "Registered mobile authenticator app securely utilizing SHA-1 parameters."
    };

    setTimeout(() => {
      setSetupLoading(false);
      setLogs(prev => [newLog, ...prev]);
      setActiveTab("success");
      addToast("TOTP Authentic configuration confirmed. Role updated to SECURE_PRINCIPAL.", "success");
    }, 1500);
  };

  const handleManualSecretSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSetupLoading(true);

    const newLog: AuditLog = {
      id: `LOG-${Math.floor(3830 + Math.random() * 200)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: "Manual MFA configuration complete",
      severity: "Medium",
      status: "SUCCESS",
      module: "auth-engine",
      details: "Bypass scanned pattern and entered alphanumeric key K5XG43DPO5XXE3TP manually."
    };

    setTimeout(() => {
      setSetupLoading(false);
      setLogs(prev => [newLog, ...prev]);
      setActiveTab("success");
      addToast("Secret setup finalized via cryptographic compliance handshake.", "success");
    }, 1200);
  };

  const runSsoHandshake = (provider: "Okta" | "Azure AD") => {
    setSsoRedirecting(provider);
    addToast(`Establishing authenticated handshakes with SSO Gateway: ${provider}...`, "info");
    
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(3830 + Math.random() * 200)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: `SSO Synchronization Passed (${provider})`,
      severity: "Low",
      status: "SUCCESS",
      module: "session-manager",
      details: `Inbound credentials mapped successfully against institutional directory ${provider}.`
    };

    setTimeout(() => {
      setSsoRedirecting(null);
      setLogs(prev => [newLog, ...prev]);
      setActiveTab("success");
      addToast(`${provider} credential token synchronized. Live clearance authorized.`, "success");
    }, 1800);
  };

  const handleAddAuditLog = (logData: { action: string; severity: RiskLevel; status: "SUCCESS" | "FAILED" | "BYPASSED"; module: string; details: string }) => {
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(4000 + Math.random() * 5000)}`,
      timestamp: "Today, Just Now",
      actor: currentProfile.id,
      ...logData
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleResetSimulator = () => {
    setLoginEmail("");
    setLoginPassword("");
    setFortressMfaCode("");
    setMfaDigit4("");
    setMfaDigit5("");
    setMfaDigit6("");
    setFortressStep("credentials");
    setActiveTab("login");
    setActiveDashboardTab("dashboard");
    addToast("Simulation credentials purged. Returned to login portal.", "info");
  };

  // Actions on interactive tasks in Dashboard Actions Queue
  const handleCompleteTask = (
    taskId: string, 
    scoreDelta: number, 
    fineDelta: number, 
    logMessage: string
  ) => {
    // 1. Mark target task as Completed
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: "Completed" } : t));

    // 2. Map Task IDs to toggle matching framework controls to Compliant
    let mappedFwId = "";
    let mappedControlId = "";

    if (taskId === "#TSK-8921") {
      mappedFwId = "iso";
      mappedControlId = "ISO-04"; // ISO Disaster recovery guidelines
    } else if (taskId === "#TSK-8922") {
      mappedFwId = "cbn";
      mappedControlId = "CBN-02"; // CBN Automated STR Reporting
    } else if (taskId === "#TSK-8925") {
      mappedFwId = "ndpr";
      mappedControlId = "NDPR-02"; // NDPR Dynamic asset mapping
    }

    if (mappedFwId && mappedControlId) {
      updateControlStatus(mappedFwId, mappedControlId, "Compliant");
    }

    // 3. Add an audit log
    const newAuditLog: AuditLog = {
      id: `LOG-${Math.floor(3840 + Math.random() * 100)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: `Resolved critical flag ${taskId}`,
      severity: "Low",
      status: "SUCCESS",
      module: taskId === "#TSK-8921" ? "iso-security" : taskId === "#TSK-8922" ? "cbn-aml" : "ndpr-privacy",
      details: logMessage
    };

    setLogs(prev => [newAuditLog, ...prev]);
    setSelectedTask(null);
    addToast(`Task ${taskId} cleared! Corporate posture score has increased!`, "success");
  };

  // Toggling a framework control status dynamically recalculates scores!
  const updateControlStatus = (
    fwId: string, 
    controlId: string, 
    targetStatus?: "Compliant" | "Non-Compliant"
  ) => {
    setFrameworks(prev => prev.map(fw => {
      if (fw.id !== fwId) return fw;

      const updatedControls = fw.controls.map(ctrl => {
        if (ctrl.id !== controlId) return ctrl;

        const updatedStatus = targetStatus 
          ? targetStatus 
          : ctrl.status === "Compliant" ? "Non-Compliant" : "Compliant";

        return { ...ctrl, status: updatedStatus };
      });

      const compliantCount = updatedControls.filter(c => c.status === "Compliant").length;
      const calculatedScore = (compliantCount / fw.totalControls) * 100;

      return {
        ...fw,
        controls: updatedControls,
        compliantControls: compliantCount,
        score: calculatedScore
      };
    }));
  };

  const handleFrameworkControlToggle = (fwId: string, controlId: string) => {
    // Audit trace logging
    const fw = frameworks.find(f => f.id === fwId);
    const ctrl = fw?.controls.find(c => c.id === controlId);
    if (!fw || !ctrl) return;

    const nextStatus = ctrl.status === "Compliant" ? "Non-Compliant" : "Compliant";

    // Trace log the direct toggle
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(3850 + Math.random() * 100)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: `Manually altered control ${controlId}`,
      severity: nextStatus === "Compliant" ? "Low" : "High",
      status: nextStatus === "Compliant" ? "SUCCESS" : "BYPASSED",
      module: "policy-compliance",
      details: `Compliance officer Thompson verified state update. Control '${ctrl.name}' set manually to [${nextStatus}].`
    };

    updateControlStatus(fwId, controlId);
    setLogs(prev => [newLog, ...prev]);
    addToast(`Control ${controlId} toggle complete! Metric scoring recalibrated.`, "success");
  };

  // Adding a custom assessment
  const handleAddAssessment = (newTask: ComplianceTask) => {
    setTasks(prev => [newTask, ...prev]);
    setIsNewAssessmentOpen(false);

    // Add Audit Log
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(3860 + Math.random() * 100)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: `Created new control assessment task`,
      severity: newTask.riskLevel,
      status: "SUCCESS",
      module: "compliance-validator",
      details: `Initiated standard audit check for ${newTask.title}. Track ID is queued as Pending.`
    };

    setLogs(prev => [newLog, ...prev]);
    addToast(`Assessment task ${newTask.id} successfully queued inside Actions list.`, "success");
  };

  const handleTriggerCustomLog = (message: string) => {
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(3870 + Math.random() * 100)}`,
      timestamp: "Today, Just Now",
      actor: "a_thompson@compli.ng",
      action: "System Event Triggered",
      severity: "Low",
      status: "SUCCESS",
      module: "executive-sheets",
      details: message
    };
    setLogs(prev => [newLog, ...prev]);
    addToast(message, "success");
  };

  const handleExportCSVReport = () => {
    addToast("Exporting comprehensive audit trail database mapping controls in CSV format...", "info");
    setTimeout(() => {
      addToast("CSV Export complete! Cryptographic signatures verified for active principal Thompson.", "success");
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-on-surface relative overflow-visible bg-[#F4F8F5] glass-background transition-colors duration-300">
      
      {/* Background Atmosphere Orbs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10 select-none">
        <div className="absolute -top-32 -left-32 w-[550px] h-[550px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-[20%] -right-32 w-[550px] h-[550px] bg-focal-camel/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 left-[10%] w-[650px] h-[650px] bg-[#1B3022]/4 rounded-full blur-3xl" />
      </div>

      {/* Persistent Enterprise Header */}
      <header className="fixed top-0 w-full z-40 bg-white/95 backdrop-blur-md border-b border-outline-variant/40 shadow-sm h-16 flex items-center justify-between px-6 md:px-12 select-none">
        
        {/* Left Side Logo */}
        <div className="flex items-center gap-3">
          <div onClick={() => setActiveTab("login")} className="cursor-pointer group flex items-center gap-2">
            <span className="font-serif text-[24px] md:text-[28px] font-extrabold text-[#003d9b] tracking-tight transition-transform duration-200 group-hover:scale-102">
              CompliNG
            </span>
            <span className="bg-[#003d9b]/10 text-[#003d9b] px-2.5 py-0.5 rounded-full text-[9px] font-mono tracking-wider font-extrabold uppercase shrink-0">
              Institutional Gate
            </span>
          </div>
        </div>

        {/* Dynamic Route Switching Menu Tabs - For Prototyping Purposes */}
        <div className="flex flex-wrap items-center gap-1 md:gap-2 bg-slate-100 p-1 rounded-lg">
          <button 
            type="button"
            onClick={() => {
              setActiveTab("role-select");
              addToast("Switched preview context to Role Portal Gateway", "info");
            }}
            className={`px-2 md:px-3 py-1 text-[11px] font-mono font-bold rounded-md transition-all cursor-pointer ${
              activeTab === "role-select" 
                ? "bg-white text-[#003d9b] shadow-sm font-bold" 
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            0. Role Portal
          </button>

          <button 
            type="button"
            onClick={() => {
              setActiveTab("login");
              addToast("Switched preview context to Institutional Login", "info");
            }}
            className={`px-2 md:px-3 py-1 text-[11px] font-mono font-bold rounded-md transition-all cursor-pointer ${
              activeTab === "login" 
                ? "bg-white text-[#1B3022] shadow-sm font-bold" 
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            1. Login Gate
          </button>
          
          <button 
            type="button"
            onClick={() => {
              setActiveTab("mfa-setup");
              addToast("Switched preview context to First-Time MFA Registration Setup", "info");
            }}
            className={`px-2 md:px-3 py-1 text-[11px] font-mono font-bold rounded-md transition-all flex items-center gap-1 cursor-pointer ${
              activeTab === "mfa-setup" 
                ? "bg-white text-primary font-bold shadow-sm" 
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#BB8A52] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#BB8A52]"></span>
            </span>
            <span>2. MFA Setup</span>
          </button>
          
          <button 
            type="button"
            onClick={() => {
              setActiveTab("success");
              addToast(`Cleared session gateway. Welcome, ${currentProfile.name}.`, "success");
            }}
            className={`px-2 md:px-3 py-1 text-[11px] font-mono font-bold rounded-md transition-all cursor-pointer ${
              activeTab === "success" 
                ? "bg-white text-emerald-800 shadow-sm font-bold" 
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            3. Secured Portal
          </button>
        </div>

        {/* Right Header Navigation Icons */}
        <div className="flex items-center gap-1 md:gap-2.5">
          <button
            onClick={() => {
              setIsSystemStatsOpen(true);
              addToast("Inspecting institutional network parameters.", "info");
            }}
            className="p-2 text-on-surface-variant hover:text-[#003d9b] transition-colors hover:bg-slate-100 rounded-full cursor-pointer"
            title="System Cluster Status Dashboard"
          >
            <Server className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => {
              setIsHelpOpen(true);
              addToast("Accessing institutional help manuals.", "info");
            }}
            className="p-2 text-on-surface-variant hover:text-[#003d9b] transition-colors hover:bg-slate-100 rounded-full cursor-pointer"
            title="Interactive Support Framework"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Framework Container */}
      <main className={`flex-grow pt-24 pb-28 px-4 md:px-12 flex items-center justify-center relative z-10 w-full ${
        activeTab === "success" ? "max-w-7xl" : "max-w-4xl"
      } mx-auto`}>
        
        {/* Dynamic SSO Redirect Screen Animation Overlay */}
        <AnimatePresence>
          {ssoRedirecting && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#F4F8F5]/90 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            >
              <div className="bg-white p-8 rounded-2xl shadow-xl border border-outline-variant/30 max-w-sm w-full flex flex-col items-center text-center">
                <Loader2 className="w-12 h-12 text-[#BB8A52] animate-spin mb-4" />
                <h3 className="font-display text-xl font-semibold text-[#1B3022]">SSO Access Synced</h3>
                <p className="text-sm text-on-surface-variant mt-2 leading-relaxed font-sans">
                  Establishing secure cryptographic handshakes with external identity provider servers for <span className="font-bold text-primary">{ssoRedirecting}</span>...
                </p>
                <div className="mt-6 text-[10px] font-mono tracking-wider text-[#737685] uppercase bg-stone-100 px-3 py-1 rounded select-none">
                  handshake interface v3.4 (tls 1.3)
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* State Routed View Components Container */}
        <AnimatePresence mode="wait">

          {/* TAB 0: Gateway Role Selection Menu Portal */}
          {activeTab === "role-select" && (
            <motion.div
              key="role-select-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-5xl bg-white rounded-2xl shadow-[0_4px_30px_rgba(27,48,34,0.03)] border border-outline-variant/50 p-6 md:p-10 flex flex-col gap-8 relative min-h-[550px]"
            >
              {/* Directory Header Banner */}
              <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
                <span className="text-primary text-[11px] font-mono font-black bg-indigo-50 px-3.5 py-1 rounded-full uppercase tracking-wider select-none inline-block mx-auto">
                  ⚡ CompliNG Directory Gateway
                </span>
                <h2 className="font-serif text-[32px] md:text-[38px] font-extrabold text-[#1B3022] tracking-tight leading-tight select-none border-none">
                  Authorized Identity Access Node
                </h2>
                <p className="font-sans text-xs md:text-sm text-slate-500 font-medium leading-relaxed max-w-md mx-auto">
                  Select your assigned institutional role credentials below to initiate cryptographic Handshake and Authenticator sequences.
                </p>
              </div>

              {/* Grid of 3 High-Fidelity Role Profiles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full select-none">
                
                {/* Profile 1: Compliance Analyst */}
                <div className="border border-slate-200 hover:border-[#003d9b] hover:shadow-[0_8px_30px_rgba(0,61,155,0.06)] bg-slate-50/30 hover:bg-white rounded-2xl p-6 transition-all flex flex-col justify-between gap-5 group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-[#003d9b]/10 transition-colors" />
                  
                  <div className="flex flex-col gap-3.5 relative z-10">
                    <div className="flex gap-3.5 items-center">
                      <div className="relative">
                        <img 
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop" 
                          alt="Alex Thompson" 
                          className="w-12 h-12 rounded-full border border-slate-200 object-cover"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                      </div>
                      <div>
                        <h4 className="font-serif text-[17px] font-bold text-[#1B3022] border-none">Alex Thompson</h4>
                        <span className="font-mono text-[9px] text-[#003d9b] font-black tracking-wider uppercase bg-indigo-50 px-2 py-0.5 rounded-md">Analyst Level I</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      Responsible for live transaction velocity control, KYC queue investigations, warning triggers, and initiating emergency account halts.
                    </p>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col gap-1.5 text-[11px] text-slate-600 font-mono">
                      <div><strong className="text-slate-800">Email:</strong> a_thompson@compli.ng</div>
                      <div><strong className="text-slate-800">Clearance:</strong> ANALYST_PROD_1</div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 relative z-10">
                    <button
                      onClick={() => {
                        setLoginEmail("a_thompson@compli.ng");
                        setLoginPassword("analyst123");
                        setActiveRole("Compliance Analyst");
                        setActiveTab("login");
                        addToast("Assigned Analyst parameters to Secure Gateway. Enter password to finalize.", "info");
                      }}
                      className="w-full h-10 border border-slate-300 hover:bg-slate-50 text-[#1b3022] font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Review Forms Gate</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveRole("Compliance Analyst");
                        setActiveTab("success");
                        addToast("Direct Secure Bypass Authorized. Welcome back, Alex Thompson.", "success");
                        handleAddAuditLog({
                          action: "Direct Role Access Handshake",
                          severity: "Low",
                          status: "SUCCESS",
                          module: "gateway-auth",
                          details: "Direct bypass login established for Alex Thompson (Role: Compliance Analyst)."
                        });
                      }}
                      className="w-full h-10 bg-[#BB8A52] hover:bg-[#a5743f] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                    >
                      <span>Direct Secure Enter</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Profile 2: Compliance Auditor */}
                <div className="border border-indigo-200 hover:border-indigo-650 hover:shadow-[0_8px_30px_rgba(79,70,229,0.06)] bg-indigo-50/10 hover:bg-white rounded-2xl p-6 transition-all flex flex-col justify-between gap-5 group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-indigo-600/10 transition-colors" />
                  
                  <div className="flex flex-col gap-3.5 relative z-10">
                    <div className="flex gap-3.5 items-center">
                      <div className="relative">
                        <img 
                          src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop" 
                          alt="Sarah Jenkins" 
                          className="w-12 h-12 rounded-full border border-slate-200 object-cover"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-indigo-600 rounded-full border-2 border-white" />
                      </div>
                      <div>
                        <h4 className="font-serif text-[17px] font-bold text-[#1B3022] border-none">Sarah Jenkins</h4>
                        <span className="font-mono text-[9px] text-[#312e81] font-black tracking-wider uppercase bg-indigo-100 px-2 py-0.5 rounded-md">Assurance Audit</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      Provides independent certified verifications, audits control registries, signs cryptographic hashes, and attests compliance logs.
                    </p>

                    <div className="bg-indigo-50/30 rounded-xl p-3 border border-indigo-100/50 flex flex-col gap-1.5 text-[11px] text-indigo-700 font-mono">
                      <div><strong className="text-indigo-900">Email:</strong> s_jenkins@compli.ng</div>
                      <div><strong className="text-indigo-900">Clearance:</strong> AUDIT_OFFICER_3</div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 relative z-10">
                    <button
                      onClick={() => {
                        setLoginEmail("s_jenkins@compli.ng");
                        setLoginPassword("auditor123");
                        setActiveRole("Compliance Auditor");
                        setActiveTab("login");
                        addToast("Assigned Auditor parameters to Secure Gateway. Enter password to finalize.", "info");
                      }}
                      className="w-full h-10 border border-indigo-200 hover:bg-slate-50 text-[#1b3022] font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Review Forms Gate</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveRole("Compliance Auditor");
                        setActiveTab("success");
                        addToast("Direct Secure Bypass Authorized. Welcome back, Sarah Jenkins.", "success");
                        handleAddAuditLog({
                          action: "Direct Role Access Handshake",
                          severity: "Low",
                          status: "SUCCESS",
                          module: "gateway-auth",
                          details: "Direct bypass login established for Sarah Jenkins (Role: Compliance Auditor)."
                        });
                      }}
                      className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                    >
                      <span>Direct Secure Enter</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Profile 3: Compliance Manager */}
                <div className="border border-slate-200 hover:border-emerald-600 hover:shadow-[0_8px_30px_rgba(16,185,129,0.06)] bg-slate-50/30 hover:bg-white rounded-2xl p-6 transition-all flex flex-col justify-between gap-5 group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-emerald-600/10 transition-colors" />
                  
                  <div className="flex flex-col gap-3.5 relative z-10">
                    <div className="flex gap-3.5 items-center">
                      <div className="relative">
                        <img 
                          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&auto=format&fit=crop" 
                          alt="Marcus Vance" 
                          className="w-12 h-12 rounded-full border border-slate-200 object-cover"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                      </div>
                      <div>
                        <h4 className="font-serif text-[17px] font-bold text-[#1B3022] border-none">Marcus Vance</h4>
                        <span className="font-mono text-[9px] text-emerald-800 font-black tracking-wider uppercase bg-emerald-50 px-2 py-0.5 rounded-md">Manager Level II</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      Reviews framework checklist states, registers security assessments, authorizes policy updates and registers fine threat mitigations.
                    </p>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col gap-1.5 text-[11px] text-slate-600 font-mono">
                      <div><strong className="text-slate-800">Email:</strong> m_vance@compli.ng</div>
                      <div><strong className="text-slate-800">Clearance:</strong> COMP_DIR_POST</div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 relative z-10">
                    <button
                      onClick={() => {
                        setLoginEmail("m_vance@compli.ng");
                        setLoginPassword("manager123");
                        setActiveRole("Compliance Manager");
                        setActiveTab("login");
                        addToast("Assigned Manager parameters to Secure Gateway. Enter password to finalize.", "info");
                      }}
                      className="w-full h-10 border border-slate-300 hover:bg-slate-50 text-[#1b3022] font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Review Forms Gate</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveRole("Compliance Manager");
                        setActiveTab("success");
                        addToast("Direct Secure Bypass Authorized. Welcome back, Marcus Vance.", "success");
                        handleAddAuditLog({
                          action: "Direct Role Access Handshake",
                          severity: "Low",
                          status: "SUCCESS",
                          module: "gateway-auth",
                          details: "Direct bypass login established for Marcus Vance (Role: Compliance Manager)."
                        });
                      }}
                      className="w-full h-10 bg-[#1B3022] hover:bg-[#111e15] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                    >
                      <span>Direct Secure Enter</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

              {/* Gateway Footer Badges */}
              <div className="flex flex-wrap justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100/80 gap-3 mt-4 text-[11px] text-[#434654] leading-relaxed">
                <span className="flex items-center gap-1.5 font-semibold text-[#1b3022]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-ping" />
                  GATEWAY OPERATIONAL
                </span>
                <span className="font-mono text-slate-400">Node IP: 10.231.42.115 • Crypto TLS v1.3 Standard</span>
              </div>

            </motion.div>
          )}

          {/* TAB 1: Secure Credentials Login Panel */}
          {activeTab === "login" && (
            <motion.div
              key="login-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-[440px] bg-white rounded-2xl shadow-[0_4px_30px_rgba(27,48,34,0.03)] border border-outline-variant/50 p-8 flex flex-col gap-6 relative min-h-[520px]"
            >
              <AnimatePresence mode="wait">
                {fortressStep === "credentials" ? (
                  <motion.div
                    key="creds"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-5"
                  >
                    {/* Brand Header */}
                    <div className="text-center">
                      <h2 className="font-serif text-[38px] font-extrabold text-[#1B3022] tracking-tight leading-tight select-none">
                        CompliNG
                      </h2>
                      <p className="font-sans text-[11px] text-on-surface-variant font-bold tracking-wider mt-1 uppercase select-none">
                        Institutional Security Portal
                      </p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4 font-sans text-xs">
                      {/* Email Address Input */}
                      <div className="flex flex-col gap-1.5">
                        <label 
                          htmlFor="email" 
                          className="font-sans text-xs font-bold text-on-surface pl-1"
                        >
                          Institutional Email
                        </label>
                        <div className="relative">
                          <button type="button" className="absolute left-4 top-1/2 -translate-y-1/2 outline-none">
                            <Mail className={`w-4 h-4 ${focusedField === "email" ? "text-primary" : "text-outline"}`} />
                          </button>
                          <input
                            id="email"
                            type="text"
                            value={loginEmail}
                            onChange={(e) => {
                              setLoginEmail(e.target.value);
                              if (loginErrors.email) setLoginErrors({ ...loginErrors, email: undefined });
                            }}
                            onFocus={() => setFocusedField("email")}
                            onBlur={() => setFocusedField(null)}
                            placeholder="a_thompson@compli.ng"
                            className={`w-full pl-11 pr-4 py-2.5 rounded-xl border bg-[#faf8ff] text-on-surface font-sans text-xs outline-none transition-all ${
                              loginErrors.email 
                                ? "border-red-500 focus:ring-1 focus:ring-red-500" 
                                : "border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10"
                            }`}
                          />
                        </div>
                        {loginErrors.email && (
                          <p className="text-[11px] text-red-600 pl-1 font-medium">{loginErrors.email}</p>
                        )}
                      </div>

                      {/* Password Input */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center pl-1">
                          <label 
                            htmlFor="password" 
                            className="font-sans text-xs font-bold text-on-surface"
                          >
                            Secured Password
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              addToast("Demo Recovery triggers: use login password 'admin123' to bypass.", "info");
                            }}
                            className="text-[9px] font-mono tracking-wider font-extrabold text-primary hover:underline uppercase"
                          >
                            Forgot?
                          </button>
                        </div>
                        
                        <div className="relative">
                          <button type="button" className="absolute left-4 top-1/2 -translate-y-1/2 outline-none">
                            <Lock className={`w-4 h-4 ${focusedField === "password" ? "text-primary" : "text-outline"}`} />
                          </button>
                          <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={loginPassword}
                            onChange={(e) => {
                              setLoginPassword(e.target.value);
                              if (loginErrors.password) setLoginErrors({ ...loginErrors, password: undefined });
                            }}
                            onFocus={() => setFocusedField("password")}
                            onBlur={() => setFocusedField(null)}
                            placeholder="••••••••"
                            className={`w-full pl-11 pr-11 py-2.5 rounded-xl border bg-[#faf8ff] text-on-surface font-sans text-xs outline-none transition-all ${
                              loginErrors.password 
                                ? "border-red-500 focus:ring-1 focus:ring-red-500" 
                                : "border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {loginErrors.password && (
                          <p className="text-[11px] text-red-600 pl-1 font-medium">{loginErrors.password}</p>
                        )}
                      </div>

                      {/* Remember Me */}
                      <div className="flex items-center gap-2 pl-1 select-none">
                        <input
                          id="remember-device"
                          type="checkbox"
                          checked={rememberDevice}
                          onChange={(e) => setRememberDevice(e.target.checked)}
                          className="w-4 h-4 rounded border-outline-variant text-[#BB8A52] focus:ring-[#BB8A52] cursor-pointer"
                        />
                        <label 
                          htmlFor="remember-device" 
                          className="text-[11px] text-on-surface-variant font-medium cursor-pointer hover:text-on-surface transition-colors"
                        >
                          Remember device for 30 days
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={loginLoading}
                        className="w-full h-11 bg-[#BB8A52] hover:bg-[#a5743f] text-white font-bold text-xs rounded-full transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] disabled:opacity-75 shadow-md mt-1 cursor-pointer"
                      >
                        {loginLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Validating Credentials...</span>
                          </>
                        ) : (
                          <>
                            <span>Authorize Portal Entrance</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>

                    {/* Security Badge */}
                    <div className="bg-[#1B3022] p-4 rounded-xl flex items-center gap-4 border border-white/10 select-none shadow">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-mono text-[10px] font-black text-white uppercase tracking-wider">
                          NIST-800-53 Compliant
                        </span>
                        <p className="font-mono text-[9px] text-white/70 mt-0.5">
                          AES-256 Transport • RSA-4096 Signatures
                        </p>
                      </div>
                    </div>

                    {/* SSO Selector */}
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <div className="h-[1px] flex-grow bg-slate-200" />
                        <span className="font-mono text-[9px] text-outline font-extrabold uppercase tracking-wider select-none">Or SSO Integrations</span>
                        <div className="h-[1px] flex-grow bg-slate-200" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => runSsoHandshake("Okta")}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 border border-outline-variant/60 rounded-xl hover:bg-slate-50 transition-colors text-xs font-bold text-on-surface cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5 text-primary" />
                          <span>Okta Integration</span>
                        </button>
                        <button
                          onClick={() => runSsoHandshake("Azure AD")}
                          className="flex items-center justify-center gap-1.5 py-2 px-3 border border-outline-variant/60 rounded-xl hover:bg-slate-50 transition-colors text-xs font-bold text-on-surface cursor-pointer"
                        >
                          <Compass className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Microsoft Entra</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  // Fortress Unified Single Column MFA PIN Entry code validation
                  <motion.div
                    key="mfa-login"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="flex flex-col gap-5 justify-center py-4 text-center"
                  >
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-1 border border-primary/20">
                      <ShieldCheck className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-extrabold text-[#1B3022]">Secure Pin Clearance</h3>
                      <p className="font-sans text-xs text-on-surface-variant mt-2 max-w-xs mx-auto leading-relaxed">
                        Security configurations mandate verification. Enter the 6-digit dynamic TOTP token generated by your device app.
                      </p>
                    </div>

                    <form onSubmit={handleFortressCodeVerifySubmit} className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5 text-left font-sans">
                        <label className="text-xs font-bold text-on-surface">6-Digit Pin Code</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={fortressMfaCode}
                          onChange={(e) => {
                            setFortressMfaCode(e.target.value.replace(/\D/g, ""));
                            if (fortressMfaError) setFortressMfaError("");
                          }}
                          placeholder="000 000"
                          className="w-full text-center tracking-[0.6em] font-mono py-2.5 rounded-xl border border-outline-variant/60 bg-[#faf8ff] text-base font-extrabold text-[#1b3022] outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        />
                        {fortressMfaError && (
                          <p className="text-xs text-red-600 font-semibold">{fortressMfaError}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={loginLoading}
                        className="w-full h-11 bg-[#1B3022] hover:bg-[#2c4e37] text-white font-bold text-xs rounded-full transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] disabled:opacity-75 cursor-pointer shadow-md"
                      >
                        {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Security Token"}
                      </button>
                    </form>

                    <button
                      onClick={() => setFortressStep("credentials")}
                      className="text-xs font-bold text-[#BB8A52] hover:underline cursor-pointer"
                    >
                      Use alternative credentials / Back
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* TAB 2: FIRST-TIME MFA REGISTRATION SETUP SCREEN */}
          {activeTab === "mfa-setup" && (
            <motion.div
              key="mfa-setup-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="max-w-[850px] w-full bg-white rounded-2xl shadow-[0_4px_30px_rgba(0,0,0,0.03)] overflow-hidden border border-outline-variant/60 flex flex-col md:flex-row min-h-[580px]"
            >
              
              {/* Left Side: Instructions Block Guidelines */}
              <div className="w-full md:w-[42%] bg-slate-50 p-6 md:p-8 border-r border-outline-variant/60 flex flex-col justify-between">
                <div className="flex flex-col gap-6">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-primary text-[11px] font-mono font-black bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider select-none">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      Gateway Defense
                    </span>
                  </div>

                  <div>
                    <h1 className="font-serif text-[28px] font-extrabold text-[#1B3022] leading-tight select-none">
                      Authy / Google MFA Setup
                    </h1>
                    <p className="text-xs text-[#434654] mt-2.5 leading-relaxed font-sans font-medium">
                      Mandatory configuration protocol for all authorized <span className="font-mono text-[10px] bg-slate-200/80 px-1 py-0.5 rounded font-bold text-slate-800">COMPLIANCE_MANAGER</span> and <span className="font-mono text-[10px] bg-slate-200/80 px-1 py-0.5 rounded font-bold text-slate-800">CRO</span> systems. Enforces standard AES security vectors.
                    </p>
                  </div>

                  {/* Circular numbered steps guidelines */}
                  <div className="space-y-6 mt-4 select-none">
                    
                    {/* Step 1 */}
                    <div className="flex gap-4 group">
                      <button type="button" className="shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-mono font-extrabold text-[12px] ring-4 ring-indigo-50 hover:scale-105 transition-transform cursor-default">
                        1
                      </button>
                      <div>
                        <h3 className="font-sans text-[13px] font-bold text-[#1b3022]">
                          Install Mobile Authenticator
                        </h3>
                        <p className="text-[11px] text-[#434654] leading-relaxed mt-0.5">
                          Download Google Authenticator or Microsoft Authenticator from your secure mobile store.
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex gap-4 group">
                      <button type="button" className="shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-mono font-extrabold text-[12px] ring-4 ring-indigo-50 hover:scale-105 transition-transform cursor-default">
                        2
                      </button>
                      <div>
                        <h3 className="font-sans text-[13px] font-bold text-[#1b3022]">
                          Scan Cryptographic QR Code
                        </h3>
                        <p className="text-[11px] text-[#434654] leading-relaxed mt-0.5">
                          Encircle and scan the certified QR secure profile model generated on the right quadrant.
                        </p>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex gap-4 group">
                      <button type="button" className="shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-mono font-extrabold text-[12px] ring-4 ring-indigo-50 hover:scale-105 transition-transform cursor-default">
                        3
                      </button>
                      <div>
                        <h3 className="font-sans text-[13px] font-bold text-[#1b3022]">
                          Enter Handshake Codes
                        </h3>
                        <p className="text-[11px] text-[#434654] leading-relaxed mt-0.5">
                          Incorporate the dynamic, rotating 6-digit TOTP key code to authenticate registration parameters.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 mt-6 select-none font-mono text-[10px] text-on-surface-variant flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  <span>ALGORITHM: SHA-1 TOTP (30S INTERVAL)</span>
                </div>
              </div>

              {/* Right Side: Interactive Setup Block */}
              <div className="w-full md:w-[58%] p-6 md:p-10 flex flex-col items-center justify-center bg-white relative">
                
                {manualEntryMode ? (
                  // Manual Setup State
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-sm flex flex-col gap-5 text-center"
                  >
                    <div className="mx-auto w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-[#BB8A52] border border-amber-200 shadow-sm">
                      <Server className="w-6 h-6 animate-pulse" />
                    </div>

                    <div>
                      <h3 className="font-serif text-2xl font-extrabold text-[#1B3022]">Secret Key Configuration</h3>
                      <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed font-sans">
                        If mobile cameras are restricted or impaired, manually type this database registration seed sequence to finalize binding.
                      </p>
                    </div>

                    {/* Secret Key Display Box */}
                    <div className="bg-[#f3f3fd] border border-outline-variant/60 rounded-xl p-3.5 font-mono text-[13px] font-extrabold text-[#1b3022] uppercase tracking-widest relative group flex items-center justify-between select-all">
                      <span>K5XG 43DP O5XX E3TP</span>
                      <button 
                        type="button"
                        onClick={copyManualSecretKey}
                        className="p-1.5 px-3 bg-white border border-outline-variant/60 text-[10px] rounded-lg hover:border-primary hover:text-primary transition-all font-sans tracking-normal select-none uppercase flex items-center gap-1 cursor-pointer"
                      >
                        {isCopiedSecret ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>Copy</span>
                      </button>
                    </div>

                    <div className="text-left text-[11px] text-on-surface-variant bg-stone-50 border border-slate-100 p-3.5 rounded-xl flex flex-col gap-1.5 font-mono select-none">
                      <div><strong className="text-[#1b3022] uppercase">Email ID:</strong> a_thompson@compli.ng</div>
                      <div><strong className="text-[#1b3022] uppercase">Private key:</strong> K5XG43DPO5XXE3TP</div>
                      <div><strong className="text-[#1b3022] uppercase">Code digits:</strong> 6 numericals</div>
                    </div>

                    <form onSubmit={handleManualSecretSubmit} className="flex flex-col gap-3 font-sans">
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-[10px] font-bold text-[#1b3022] pl-0.5 uppercase tracking-wide">Confirm Handshake PIN</label>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="000 000"
                          className="w-full py-2.5 px-4 outline-none border border-outline-variant bg-[#faf8ff] rounded-xl font-mono tracking-widest font-extrabold text-center text-[#1b3022] text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-1.5">
                        <button
                          type="button"
                          onClick={() => setManualEntryMode(false)}
                          className="h-10 border border-outline-variant hover:bg-slate-50 rounded-full text-xs font-semibold cursor-pointer text-on-surface-variant"
                        >
                          Scan QR pattern
                        </button>
                        <button
                          type="submit"
                          disabled={setupLoading}
                          className="h-10 bg-[#BB8A52] hover:bg-[#a5743f] text-white font-bold text-xs rounded-full transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-75 shadow"
                        >
                          {setupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Handshake"}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                ) : (
                  // Default scan QR mode (matches mockup perfectly)
                  <div className="w-full max-w-md flex flex-col items-center">
                    
                    <div className="relative group mb-8">
                      <div className="absolute -inset-4 bg-primary/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Black border qr frame wrapper */}
                      <div className="relative bg-black p-4 md:p-5 rounded-2xl border-[5px] border-white shadow-[0_10px_40px_rgba(27,48,34,0.06)] overflow-hidden">
                        <img 
                          alt="Encrypted portal QR profile setup code pattern" 
                          className="w-44 h-44 md:w-52 md:h-52 object-cover select-none pointer-events-none rounded" 
                          referrerPolicy="no-referrer"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwzgJMolQqHxxBhjfRB5N2a11Ym_w6WX7KLW4L8X0-SMRC8rfzY3ltqPF_5ok9UOP11MIL1wkZVDaLOYoAe0VhYjx4gXUYfoUewlsmxSY_DjAMgQ4NjiGYNo3VZhiJ74wNS6Gvrro-ECvTNncoqpYaRviMrw84ZmFF6pJcwso_HlYf_Bzy8YVhSo2_CVsI-9zh-K_9DRkjDUvsPnyNTuYT5xvHqrgRZl2OueDLGAg9ag9LxtYYwYyohTdVtCzjnddoB6t4wg1oP9M" 
                        />
                      </div>

                      <div className="mt-4 text-center select-none font-mono text-[10px] text-on-surface-variant font-bold flex items-center justify-center gap-1.5 uppercase tracking-wide">
                        <Lock className="w-3.5 h-3.5 text-[#003d9b] shrink-0" />
                        Authentication Secured: AES-256
                      </div>
                    </div>

                    {/* Interactive Code Entry Section */}
                    <form onSubmit={handleMfaSetupVerifySubmit} className="w-full max-w-sm flex flex-col gap-5 font-sans">
                      
                      <div className="text-center">
                        <label className="font-mono text-[10px] uppercase text-outline tracking-wider block mb-3.5 select-none font-bold">
                          Verify 6-digit credential pincode
                        </label>
                        
                        <div className="flex items-center justify-center gap-2 select-none">
                          {/* Box 1 (Readonly - '1') */}
                          <div className="w-10 h-12 flex items-center justify-center text-sm md:text-base font-bold font-mono border border-outline-variant bg-[#ededf8] text-forest-green rounded-lg shadow-sm">
                            1
                          </div>

                          {/* Box 2 (Readonly - '0') */}
                          <div className="w-10 h-12 flex items-center justify-center text-sm md:text-base font-bold font-mono border border-outline-variant bg-[#ededf8] text-forest-green rounded-lg shadow-sm">
                            0
                          </div>

                          {/* Box 3 (Readonly - '4') */}
                          <div className="w-10 h-12 flex items-center justify-center text-sm md:text-base font-bold font-mono border border-outline-variant bg-[#ededf8] text-forest-green rounded-lg shadow-sm">
                            4
                          </div>

                          {/* Center Separator Dash */}
                          <div className="text-outline-variant/80 px-0.5 font-bold">-</div>

                          {/* Box 4 (Input - Editable) */}
                          <input
                            ref={codeDigit4Ref}
                            type="text"
                            maxLength={1}
                            placeholder="•"
                            value={mfaDigit4}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setMfaDigit4(val);
                              if (val && codeDigit5Ref.current) {
                                codeDigit5Ref.current.focus();
                              }
                            }}
                            className="w-10 h-12 text-center text-sm md:text-base font-bold font-mono border border-outline-variant bg-[#faf8ff] text-[#003d9b] rounded-lg transition-all outline-none focus:border-[#BB8A52] focus:ring-2 focus:ring-[#BB8A52]/20"
                          />

                          {/* Box 5 (Input - Editable) */}
                          <input
                            ref={codeDigit5Ref}
                            type="text"
                            maxLength={1}
                            placeholder="•"
                            value={mfaDigit5}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setMfaDigit5(val);
                              if (val && codeDigit6Ref.current) {
                                codeDigit6Ref.current.focus();
                              } else if (!val && codeDigit4Ref.current) {
                                codeDigit4Ref.current.focus();
                              }
                            }}
                            className="w-10 h-12 text-center text-sm md:text-base font-bold font-mono border border-outline-variant bg-[#faf8ff] text-[#003d9b] rounded-lg transition-all outline-none focus:border-[#BB8A52] focus:ring-2 focus:ring-[#BB8A52]/20"
                          />

                          {/* Box 6 (Input - Editable) */}
                          <input
                            ref={codeDigit6Ref}
                            type="text"
                            maxLength={1}
                            placeholder="•"
                            value={mfaDigit6}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, "");
                              setMfaDigit6(val);
                              if (!val && codeDigit5Ref.current) {
                                codeDigit5Ref.current.focus();
                              }
                            }}
                            className="w-10 h-12 text-center text-sm md:text-base font-bold font-mono border border-outline-variant bg-[#faf8ff] text-[#003d9b] rounded-lg transition-all outline-none focus:border-[#BB8A52] focus:ring-2 focus:ring-[#BB8A52]/20"
                          />
                        </div>

                        {setupError && (
                          <p className="text-xs text-red-600 mt-3.5 font-semibold">{setupError}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={setupLoading}
                        className="w-full h-11 bg-[#BB8A52] hover:bg-[#a5743f] text-white rounded-full font-bold text-xs transition-colors shadow flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {setupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Complete Setup"}
                      </button>

                      <div className="text-center mt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setManualEntryMode(true);
                            addToast("Entering alphanumeric configuration manual setup.", "info");
                          }}
                          className="text-primary font-mono text-[10px] font-extrabold hover:underline cursor-pointer bg-slate-100 py-1.5 px-3.5 rounded-full"
                        >
                          Manual Secret Key Entry
                        </button>
                      </div>

                    </form>
                  </div>
                )}

              </div>

            </motion.div>
          )}

          {/* TAB 3: SUCCESSFUL SECURED STATE - FULL INSTITUTIONAL COMPLIANCE PORTAL */}
          {activeTab === "success" && (
            <motion.div
              key="success-tab"
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              transition={{ type: "spring", stiffness: 150, damping: 20 }}
              className="w-full max-w-7xl min-h-[75vh] flex flex-col md:flex-row rounded-2xl border border-outline-variant/60 bg-white shadow-xl overflow-hidden"
            >
              
              {/* Left Sidebar Layout component (Identical to mockup screenshot) */}
              <aside className="w-full md:w-64 bg-slate-50 border-r border-[#c3c6d6]/60 flex flex-col justify-between p-4 md:p-5 shrink-0 select-none">
                
                {/* Account details profiles section */}
                <div className="flex flex-col gap-6">
                  {/* Sample Institution Brand */}
                  <div className="border-b border-slate-200/50 pb-4">
                    <h4 className="font-serif text-[#003d9b] text-[18px] font-black tracking-tight leading-snug">
                      Sample Institution
                    </h4>
                    
                    {/* User profile with Avatar details (Pictured on left sidebar) */}
                    <div className="flex items-center gap-2.5 mt-3.5 bg-slate-100/40 p-2 rounded-xl border border-slate-100/90">
                      <div className="relative">
                        <img
                          alt={`${currentProfile.name} profile headshot`}
                          className="w-10 h-10 rounded-full border border-[#c3c6d6] object-cover"
                          src={currentProfile.avatar}
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-sans text-xs font-bold text-[#1b3022] truncate">{currentProfile.name}</span>
                        <span className="font-sans text-[10px] text-on-surface-variant font-medium">{currentProfile.role}</span>
                        <span className="font-mono text-[9px] text-primary font-bold mt-0.5 tracking-wider">V2.4.0-Stable</span>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar Navigation Items list */}
                  <nav className="flex flex-col gap-1.5 font-sans">
                    
                    {/* Item 1: Dashboard (Compliance Overview) */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDashboardTab("dashboard");
                        addToast("Switched active view to: Compliance Overview.", "info");
                      }}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl font-sans text-xs font-bold transition-all text-left outline-none cursor-pointer ${
                        activeDashboardTab === "dashboard"
                          ? "bg-indigo-50/70 text-[#003d9b] border-l-4 border-[#003d9b]"
                          : "text-on-surface-variant hover:bg-slate-100 hover:text-on-surface"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Dashboard</span>
                      </div>
                      {pendingAuditsCount > 0 && (
                        <span className="bg-[#003d9b]/10 text-[#003d9b] px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">
                          {pendingAuditsCount}
                        </span>
                      )}
                    </button>

                    {/* Item 2: Audit logs (Interactive logs) */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDashboardTab("audit-logs");
                        addToast("Switched active view to: Audit Logs.", "info");
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-sans text-xs font-bold transition-all text-left outline-none cursor-pointer ${
                        activeDashboardTab === "audit-logs"
                          ? "bg-indigo-50/70 text-[#003d9b] border-l-4 border-[#003d9b]"
                          : "text-on-surface-variant hover:bg-slate-100 hover:text-on-surface"
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                      <span>Audit Logs</span>
                    </button>

                    {/* Item 3: Frameworks (The interactive regulation list) */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDashboardTab("frameworks");
                        addToast("Switched active view to: Compliance Frameworks.", "info");
                      }}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl font-sans text-xs font-bold transition-all text-left outline-none cursor-pointer ${
                        activeDashboardTab === "frameworks"
                          ? "bg-indigo-50/70 text-[#003d9b] border-l-4 border-[#003d9b]"
                          : "text-on-surface-variant hover:bg-slate-100 hover:text-on-surface"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Layers className="w-4 h-4" />
                        <span>Frameworks</span>
                      </div>
                      <span className="bg-emerald-50 text-emerald-800 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                        {globalComplianceScore.toFixed(0)}%
                      </span>
                    </button>

                    {/* Item 4: Risk modeling calculator dashboard */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDashboardTab("risk-assessment");
                        addToast("Switched active view to: Risk Assessment.", "info");
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-sans text-xs font-bold transition-all text-left outline-none cursor-pointer ${
                        activeDashboardTab === "risk-assessment"
                          ? "bg-indigo-50/70 text-[#003d9b] border-l-4 border-[#003d9b]"
                          : "text-on-surface-variant hover:bg-slate-100 hover:text-on-surface"
                      }`}
                    >
                      <Activity className="w-4 h-4" />
                      <span>Risk Assessment</span>
                    </button>

                    {/* Item 5: Reporting progressions */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDashboardTab("reporting");
                        addToast("Switched active view to: Executive Reporting.", "info");
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-sans text-xs font-bold transition-all text-left outline-none cursor-pointer ${
                        activeDashboardTab === "reporting"
                          ? "bg-indigo-50/70 text-[#003d9b] border-l-4 border-[#003d9b]"
                          : "text-on-surface-variant hover:bg-slate-100 hover:text-on-surface"
                      }`}
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>Reporting</span>
                    </button>

                  </nav>
                </div>

                {/* Help center & Log out options at bottom */}
                <div className="flex flex-col gap-2 mt-6 pt-4 border-t border-slate-200/50">
                  <button
                    type="button"
                    onClick={() => {
                      setIsHelpOpen(true);
                      addToast("Opening user help center documentation files.", "info");
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 text-on-surface-variant hover:text-[#003d9b] hover:bg-slate-100 rounded-xl transition-all text-left text-xs font-bold outline-none cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Help Center</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetSimulator}
                    className="flex items-center gap-2.5 px-3 py-2 text-red-700 hover:bg-red-50/60 rounded-xl transition-all text-left text-xs font-bold outline-none cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>

              </aside>

              {/* Right Side Content Quadrant */}
              <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-50/20">
                <AnimatePresence mode="wait">
                  {/* Dashboard View */}
                  {activeDashboardTab === "dashboard" && (
                    <div key="overview" className="w-full">
                      <DashboardView
                        tasks={tasks}
                        complianceScore={globalComplianceScore}
                        fineRisk={estimatedFineRisk}
                        pendingAuditsCount={pendingAuditsCount}
                        violationsCount={totalViolations}
                        activeRole={activeRole}
                        setActiveRole={setActiveRole}
                        onOpenNewAssessment={() => setIsNewAssessmentOpen(true)}
                        onSelectTask={(task) => setSelectedTask(task)}
                        onExportReport={handleExportCSVReport}
                        onAddAuditLog={handleAddAuditLog}
                      />
                    </div>
                  )}

                  {/* Audit Logs View */}
                  {activeDashboardTab === "audit-logs" && (
                    <div key="audits" className="w-full">
                      <AuditLogsView
                        logs={logs}
                        onExport={handleExportCSVReport}
                      />
                    </div>
                  )}

                  {/* Frameworks View */}
                  {activeDashboardTab === "frameworks" && (
                    <div key="frameworks-list" className="w-full">
                      <FrameworksView
                        frameworks={frameworks}
                        onToggleControl={handleFrameworkControlToggle}
                      />
                    </div>
                  )}

                  {/* Risk Assessment View */}
                  {activeDashboardTab === "risk-assessment" && (
                    <div key="risks" className="w-full">
                      <RiskAssessmentView
                        onAddCustomTask={handleAddAssessment}
                      />
                    </div>
                  )}

                  {/* Reporting View */}
                  {activeDashboardTab === "reporting" && (
                    <div key="reporting" className="w-full">
                      <ReportingView
                        currentScore={globalComplianceScore}
                        fineRisk={estimatedFineRisk}
                        onTriggerLog={handleTriggerCustomLog}
                      />
                    </div>
                  )}
                </AnimatePresence>
              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Persistent Footer */}
      <footer className="w-full py-5 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4 bg-[#F4F8F5]/90 border-t border-outline-variant/30 backdrop-blur-sm relative z-20 text-center select-none shrink-0 text-xs">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 font-sans text-on-surface-variant">
          <span className="font-mono text-[10px] font-bold text-forest-green tracking-wider uppercase">
            CompliNG Security
          </span>
          <span className="text-outline-variant/60 hidden md:block">|</span>
          <span className="font-mono text-[9px] text-on-surface-variant font-semibold">
            &copy; 2026 CompliNG Security Engine. All rights reserved. JWT, RSA-Key &amp; SHA-1 TOTP enforced.
          </span>
        </div>

        <div className="flex gap-6 font-mono text-[10px] text-on-surface-variant font-bold">
          <button
            onClick={() => addToast("Compliance standards audited under NIST-SP-800 guidelines.", "info")}
            className="hover:text-primary transition-colors cursor-pointer uppercase"
          >
            Policy Standards
          </button>
          <button
            onClick={() => addToast("Simulation environment provides high fidelity functional capabilities for compliance demonstration.", "info")}
            className="hover:text-primary transition-colors cursor-pointer uppercase"
          >
            Terms of Use
          </button>
          <button
            onClick={() => {
              setIsSystemStatsOpen(true);
            }}
            className="hover:text-primary transition-colors cursor-pointer flex items-center gap-1.5 uppercase"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>System Status</span>
          </button>
        </div>
      </footer>

      {/* Interactive Support Modal Dialog */}
      <AnimatePresence>
        {isHelpOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1B3022]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white max-w-md w-full rounded-2xl p-6 shadow-xl border border-outline-variant/40 flex flex-col gap-4 text-left select-none text-xs"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2 text-[#003d9b]">
                  <HelpCircle className="w-5 h-5 animate-pulse" />
                  <h3 className="font-serif text-[16px] font-bold">CompliNG Help Center</h3>
                </div>
                <button 
                  onClick={() => setIsHelpOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-on-surface-variant cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs text-[#434654] leading-relaxed space-y-3 font-sans">
                <p>
                  Welcome to the CompliNG functional sandbox prototype. This dashboard showcases a fully dynamic environment mimicking real regulatory compliance procedures.
                </p>
                
                <div className="bg-[#f3f3fd] p-3.5 rounded-xl border border-primary/10 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span className="text-[11px] leading-relaxed">
                    <strong>Sandbox Guide:</strong> Solve any active flags under the &quot;Urgent Actions Queue&quot; table on the dashboard using direct review, analysis, and transmittal processes.
                  </span>
                </div>

                <div className="space-y-1.5 pt-2">
                  <h5 className="font-bold text-[#1b3022] font-mono uppercase text-[10px]">How does dynamic scoring work?</h5>
                  <div className="bg-stone-50 p-3 rounded-lg border border-slate-100 space-y-2 leading-relaxed">
                    <div>
                      <strong className="text-[#BB8A52] block">Compliance score math:</strong>
                      <span>The global score is the average of individual criteria metrics in the Frameworks lists. Solving actions shifts non-compliant nodes to compliant.</span>
                    </div>
                    <div>
                      <strong className="text-[#BB8A52] block font-semibold text-xs">Monetary risk modeling:</strong>
                      <span>Assessed liabilities are directly computed at a baseline of ₦15,000,000 per active policy violation.</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsHelpOpen(false)}
                className="w-full h-10 bg-[#003d9b] hover:bg-[#002e75] text-white rounded-full text-xs font-bold mt-2 cursor-pointer transition-colors"
              >
                Close Compliance Help Manual
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live System Telemetry stats */}
      <AnimatePresence>
        {isSystemStatsOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1B3022]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-slate-950 text-slate-100 max-w-lg w-full rounded-2xl p-6 shadow-2xl border border-slate-800 flex flex-col gap-4 text-left font-mono select-none"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Terminal className="w-5 h-5 animate-pulse" />
                  <h3 className="font-bold text-xs uppercase tracking-wider font-mono">CompliNG Telementry Stats</h3>
                </div>
                <button 
                  onClick={() => setIsSystemStatsOpen(false)}
                  className="p-1 rounded-full hover:bg-slate-800 text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs space-y-3 leading-relaxed font-mono">
                <div className="grid grid-cols-2 gap-2 bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-[10px]">
                  <div>GATEWAY CLUSTER: <span className="text-emerald-400">ONLINE</span></div>
                  <div>SYMMETRIC CRYPTO: <span className="text-indigo-400">AES-256-GCM</span></div>
                  <div>API METRIC LATENCY: <span className="text-emerald-400">11ms</span></div>
                  <div>FAILSAFE SECURITY: <span className="text-emerald-400">SECURED</span></div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block">Active cluster nodes</span>
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 max-h-[140px] overflow-y-auto space-y-1 text-[10px]">
                    <div className="flex justify-between text-neutral-300">
                      <span>✓ auth-engine-srv:v2.1</span> <span className="text-emerald-500 font-bold">RUNNING</span>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>✓ compliance-validator:v4.0</span> <span className="text-emerald-500 font-bold">ACTIVE</span>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>✓ secure-router-tunnel</span> <span className="text-emerald-500 font-bold">SECURED</span>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>✓ audit-custody-ledger</span> <span className="text-emerald-500 font-bold">HEALTHY</span>
                    </div>
                  </div>
                </div>

                <p className="text-[9px] text-[#737685] italic font-mono leading-relaxed">
                  * Session clearances are cryptographically rotated dynamically across cluster endpoints. Tamper proof log pipelines bind regulatory actions instantly to permanent logs.
                </p>
              </div>

              <button
                onClick={() => setIsSystemStatsOpen(false)}
                className="w-full h-10 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold mt-2 cursor-pointer transition-colors"
              >
                Close System Terminal
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Specific Interaction Modals */}
      {selectedTask && (
        <TaskInteractionsModals
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onComplete={handleCompleteTask}
        />
      )}

      {/* New Inbound Assessment Modal */}
      {isNewAssessmentOpen && (
        <NewAssessmentModal
          onClose={() => setIsNewAssessmentOpen(false)}
          onAdd={handleAddAssessment}
        />
      )}

      {/* Slide-in Notifications Toast stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none select-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 rounded-xl border flex items-start gap-2.5 font-sans pointer-events-auto shadow-md ${
                toast.type === "success" 
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950" 
                  : toast.type === "error"
                  ? "bg-red-50 border-red-300 text-red-950"
                  : "bg-indigo-50 border-indigo-200 text-indigo-950"
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {toast.type === "success" ? <Check className="w-4 h-4 text-emerald-600" /> :
                 toast.type === "error" ? <X className="w-4 h-4 text-red-600" /> :
                 <Info className="w-4 h-4 text-[#003d9b]" />}
              </div>
              <div className="flex-1 text-xs font-semibold leading-relaxed">
                {toast.message}
              </div>
              <button 
                type="button" 
                onClick={() => removeToast(toast.id)}
                className="shrink-0 text-slate-400 hover:text-slate-600 outline-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
