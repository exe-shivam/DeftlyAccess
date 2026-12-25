// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { AuditConfig, RawPa11yIssue } from '../shared/types.ts';

export interface Pa11yScanOutput {
  documentTitle: string;
  pageUrl: string;
  issues: RawPa11yIssue[];
  discoveredLinks?: string[];
  redirectedTo?: string;
}

export type Pa11yExecutor = (url: string, options: Record<string, unknown>) => Promise<Pa11yScanOutput>;

/** Maps DeftlyAccess AuditConfig directly onto upstream Pa11y v10 options without altering runner semantics. */
export function buildPa11yOptions(config: AuditConfig): Record<string, unknown> {
  return {
    standard: config.standard,
    runners: [...config.runners],
    includeWarnings: config.includeWarnings,
    includeNotices: config.includeNotices,
    timeout: config.timeoutMs,
  };
}

export async function runPa11yAudit(
  url: string,
  config: AuditConfig,
  executor?: Pa11yExecutor
): Promise<Pa11yScanOutput> {
  const options = buildPa11yOptions(config);
  if (executor) {
    return executor(url, options);
  }
  const pa11yModule = await import('../../lib/pa11y.js');
  const pa11y = (pa11yModule.default ?? pa11yModule) as Pa11yExecutor;
  return pa11y(url, options);
}
