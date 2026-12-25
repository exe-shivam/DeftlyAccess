// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { AuditConfig } from '../shared/types.ts';

const VALID_STANDARDS = new Set(['WCAG2A', 'WCAG2AA', 'WCAG2AAA', 'WCAG21A', 'WCAG21AA', 'WCAG21AAA']);
const VALID_RUNNERS = new Set(['axe', 'htmlcs']);

export function validateAuditConfig(cfg: AuditConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!VALID_STANDARDS.has(cfg.standard)) errors.push(`unsupported standard: ${cfg.standard}`);
  if (!Array.isArray(cfg.runners) || cfg.runners.length === 0 || cfg.runners.some((r) => !VALID_RUNNERS.has(r))) {
    errors.push('runners must contain at least one of: axe, htmlcs');
  }
  if (cfg.timeoutMs < 1000 || cfg.timeoutMs > 120_000) errors.push('timeoutMs must be between 1000 and 120000');
  if (cfg.maxPages < 1 || cfg.maxPages > 200) errors.push('maxPages must be between 1 and 200');
  if (cfg.maxConcurrency < 1 || cfg.maxConcurrency > 10) errors.push('maxConcurrency must be between 1 and 10');
  if (cfg.maxDurationMs < 1000 || cfg.maxDurationMs > 3_600_000) errors.push('maxDurationMs must be between 1000 and 3600000');
  return { valid: errors.length === 0, errors };
}
