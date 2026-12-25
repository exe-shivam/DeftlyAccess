// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import crypto from 'node:crypto';
import type { NormalizedFinding, RawPa11yIssue } from '../shared/types.ts';

export function extractWcagCriteria(ruleCode: string): string[] {
  const matches = ruleCode.match(/\d+_\d+_\d+/g) ?? [];
  return Array.from(new Set(matches.map((m) => m.replace(/_/g, '.'))));
}

export function normalizeFindings(pageUrl: string, rawIssues: RawPa11yIssue[]): NormalizedFinding[] {
  return rawIssues.map((issue) => {
    const fingerprint = crypto
      .createHash('sha256')
      .update(`${pageUrl}|${issue.runner}|${issue.code}|${issue.selector}`)
      .digest('hex')
      .slice(0, 16);

    const needsManualReview =
      issue.type === 'notice' ||
      issue.type === 'warning' ||
      /check|review|ensure|verify/i.test(issue.message);

    return {
      id: `${fingerprint}-${issue.typeCode}`,
      fingerprint,
      pageUrl,
      ruleCode: issue.code,
      runner: issue.runner,
      severity: issue.type,
      message: issue.message,
      selector: issue.selector,
      contextHtml: issue.context,
      needsManualReview,
      wcagCriteria: extractWcagCriteria(issue.code),
    };
  });
}
