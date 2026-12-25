// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { NormalizedFinding } from '../shared/types.ts';

export interface RuleGroup {
  ruleCode: string;
  runner: string;
  severity: NormalizedFinding['severity'];
  instanceCount: number;
  affectedPages: string[];
  sampleMessage: string;
}

export function groupFindingsByRule(findings: NormalizedFinding[]): RuleGroup[] {
  const map = new Map<string, RuleGroup>();
  for (const f of findings) {
    const key = `${f.runner}::${f.ruleCode}`;
    const existing = map.get(key);
    if (existing) {
      existing.instanceCount += 1;
      if (!existing.affectedPages.includes(f.pageUrl)) existing.affectedPages.push(f.pageUrl);
    } else {
      map.set(key, {
        ruleCode: f.ruleCode,
        runner: f.runner,
        severity: f.severity,
        instanceCount: 1,
        affectedPages: [f.pageUrl],
        sampleMessage: f.message,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.instanceCount - a.instanceCount);
}

export function groupFindingsByPage(findings: NormalizedFinding[]): Record<string, NormalizedFinding[]> {
  const out: Record<string, NormalizedFinding[]> = {};
  for (const f of findings) {
    if (!out[f.pageUrl]) out[f.pageUrl] = [];
    out[f.pageUrl].push(f);
  }
  return out;
}
