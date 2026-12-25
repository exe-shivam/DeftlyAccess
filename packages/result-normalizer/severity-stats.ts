// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { NormalizedFinding } from '../shared/types.ts';

export interface SeverityBreakdown {
  totalInstances: number;
  uniqueRules: number;
  errors: number;
  warnings: number;
  notices: number;
  manualReviewCount: number;
}

export function computeSeverityBreakdown(findings: NormalizedFinding[]): SeverityBreakdown {
  const uniqueRules = new Set<string>();
  let errors = 0;
  let warnings = 0;
  let notices = 0;
  let manualReviewCount = 0;

  for (const f of findings) {
    uniqueRules.add(`${f.runner}::${f.ruleCode}`);
    if (f.severity === 'error') errors += 1;
    else if (f.severity === 'warning') warnings += 1;
    else notices += 1;
    if (f.needsManualReview) manualReviewCount += 1;
  }

  return {
    totalInstances: findings.length,
    uniqueRules: uniqueRules.size,
    errors,
    warnings,
    notices,
    manualReviewCount,
  };
}
