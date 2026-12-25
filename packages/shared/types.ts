// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

export type Severity = 'error' | 'warning' | 'notice';
export type RunnerName = 'axe' | 'htmlcs';
export type WcagStandard = 'WCAG2A' | 'WCAG2AA' | 'WCAG2AAA' | 'WCAG21A' | 'WCAG21AA' | 'WCAG21AAA';
export type UserRole = 'owner' | 'admin' | 'auditor' | 'developer' | 'viewer';
export type RemediationStatus = 'open' | 'in_progress' | 'fixed_pending_verify' | 'verified' | 'wont_fix';

export interface AuditConfig {
  standard: WcagStandard;
  runners: RunnerName[];
  includeWarnings: boolean;
  includeNotices: boolean;
  timeoutMs: number;
  maxPages: number;
  maxConcurrency: number;
  maxDurationMs: number;
  allowHttp?: boolean;
}

export interface Project {
  id: string;
  tenantId: string;
  name: string;
  clientName?: string;
  allowedDomains: string[];
  config: AuditConfig;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RawPa11yIssue {
  code: string;
  type: Severity;
  typeCode: number;
  message: string;
  context: string;
  selector: string;
  runner: string;
  runnerExtras?: Record<string, unknown>;
}

export interface NormalizedFinding {
  id: string;
  fingerprint: string;
  pageUrl: string;
  ruleCode: string;
  runner: string;
  severity: Severity;
  message: string;
  selector: string;
  contextHtml: string;
  needsManualReview: boolean;
  wcagCriteria: string[];
}

export interface SkippedPage {
  url: string;
  reason: string;
}

export interface AuditRun {
  id: string;
  projectId: string;
  tenantId: string;
  targetUrl: string;
  configSnapshot: AuditConfig;
  startedAt: string;
  completedAt: string;
  scannedPages: string[];
  skippedPages: SkippedPage[];
  findings: NormalizedFinding[];
  errors: string[];
}

export interface RemediationTask {
  id: string;
  projectId: string;
  tenantId: string;
  findingFingerprint: string;
  ruleCode: string;
  status: RemediationStatus;
  assigneeId?: string;
  notes: string[];
  suggestedFix: string;
  evidenceSufficient: boolean;
  linkedAuditRunId?: string;
  updatedAt: string;
}

export interface TenantMember {
  userId: string;
  tenantId: string;
  role: UserRole;
  email: string;
}

export interface AgencyBranding {
  agencyName: string;
  primaryColor?: string;
  contactEmail?: string;
}
