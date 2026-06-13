/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RiskLevel = "Critical" | "High" | "Medium" | "Low";
export type TaskStatus = "Pending" | "Completed" | "In_Progress";

export interface ComplianceTask {
  id: string;
  title: string;
  subtitle: string;
  riskLevel: RiskLevel;
  deadline: string;
  actionLabel: string;
  status: TaskStatus;
  description: string;
  framework: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  severity: RiskLevel;
  status: "SUCCESS" | "FAILED" | "BYPASSED";
  module: string;
  details: string;
}

export interface FrameworkControl {
  id: string;
  name: string;
  description: string;
  status: "Compliant" | "Non-Compliant" | "Not-Applicable";
}

export interface Framework {
  id: string;
  name: string;
  description: string;
  score: number;
  totalControls: number;
  compliantControls: number;
  controls: FrameworkControl[];
}

export type ActiveDashboardTab = 
  | "dashboard"
  | "audit-logs"
  | "frameworks"
  | "risk-assessment"
  | "reporting";
