// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { NormalizedFinding } from '../shared/types.ts';

function csvCell(value: string): string {
  const s = String(value);
  // Neutralize CSV/Excel formula injection
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportFindingsCsv(findings: NormalizedFinding[]): string {
  const header = ['severity', 'runner', 'ruleCode', 'pageUrl', 'selector', 'message', 'needsManualReview'].join(',');
  const rows = findings.map((f) =>
    [f.severity, f.runner, f.ruleCode, f.pageUrl, f.selector, f.message, String(f.needsManualReview)].map(csvCell).join(',')
  );
  return [header, ...rows].join('\n');
}
