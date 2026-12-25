// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { AuditConfig, AuditRun, NormalizedFinding } from '../shared/types.ts';

export interface AuditDiffResult {
  compatible: boolean;
  reason?: string;
  added: NormalizedFinding[];
  resolved: NormalizedFinding[];
  persisting: NormalizedFinding[];
  regressions: NormalizedFinding[];
}

export function configsAreCompatible(a: AuditConfig, b: AuditConfig): boolean {
  const runnersA = [...a.runners].sort().join(',');
  const runnersB = [...b.runners].sort().join(',');
  return (
    a.standard === b.standard &&
    runnersA === runnersB &&
    a.includeWarnings === b.includeWarnings &&
    a.includeNotices === b.includeNotices
  );
}

export function diffAuditRuns(baseline: AuditRun, current: AuditRun): AuditDiffResult {
  if (!configsAreCompatible(baseline.configSnapshot, current.configSnapshot)) {
    return {
      compatible: false,
      reason: 'audit configurations differ (standard, runners, or severity toggles)',
      added: [],
      resolved: [],
      persisting: [],
      regressions: [],
    };
  }

  const baseMap = new Map(baseline.findings.map((f) => [f.fingerprint, f]));
  const currMap = new Map(current.findings.map((f) => [f.fingerprint, f]));

  const added: NormalizedFinding[] = [];
  const persisting: NormalizedFinding[] = [];
  const regressions: NormalizedFinding[] = [];
  const resolved: NormalizedFinding[] = [];

  for (const [fp, f] of currMap.entries()) {
    if (!baseMap.has(fp)) {
      added.push(f);
      if (f.severity === 'error') regressions.push(f);
    } else {
      persisting.push(f);
    }
  }
  for (const [fp, f] of baseMap.entries()) {
    if (!currMap.has(fp)) {
      resolved.push(f);
    }
  }

  return { compatible: true, added, resolved, persisting, regressions };
}
