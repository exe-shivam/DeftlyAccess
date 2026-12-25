// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { AuditRun } from './types.ts';

export class AuditStore {
  private readonly runs = new Map<string, AuditRun>();

  save(run: AuditRun): void {
    this.runs.set(run.id, {
      ...run,
      configSnapshot: { ...run.configSnapshot, runners: [...run.configSnapshot.runners] },
      scannedPages: [...run.scannedPages],
      skippedPages: [...run.skippedPages],
      findings: [...run.findings],
      errors: [...run.errors],
    });
  }

  get(tenantId: string, runId: string): AuditRun | undefined {
    const r = this.runs.get(runId);
    if (!r || r.tenantId !== tenantId) return undefined;
    return r;
  }

  listByProject(tenantId: string, projectId: string): AuditRun[] {
    return Array.from(this.runs.values())
      .filter((r) => r.tenantId === tenantId && r.projectId === projectId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }
}
