// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

const SECRET_KEY_RE = /(password|secret|token|cookie|authorization|api[_-]?key|session)/i;

export function redactValue(data: unknown): unknown {
  if (Array.isArray(data)) return data.map(redactValue);
  if (data && typeof data === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
      out[k] = SECRET_KEY_RE.test(k) ? '[REDACTED]' : redactValue(v);
    }
    return out;
  }
  return data;
}

export interface SafeLogEntry {
  level: 'info' | 'warn' | 'error';
  message: string;
  timestamp: string;
  meta?: unknown;
}

export function createSafeLogEntry(level: SafeLogEntry['level'], message: string, meta?: unknown, now = new Date()): SafeLogEntry {
  return {
    level,
    message,
    timestamp: now.toISOString(),
    meta: meta === undefined ? undefined : redactValue(meta),
  };
}
