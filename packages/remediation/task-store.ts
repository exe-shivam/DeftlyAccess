// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import crypto from 'node:crypto';
import type { NormalizedFinding, RemediationStatus, RemediationTask } from '../shared/types.ts';
import { suggestRemediation } from './guidance.ts';

export class RemediationStore {
  private readonly tasks = new Map<string, RemediationTask>();

  createFromFinding(tenantId: string, projectId: string, finding: NormalizedFinding, assigneeId?: string): RemediationTask {
    const guidance = suggestRemediation(finding);
    const task: RemediationTask = {
      id: crypto.randomUUID(),
      projectId,
      tenantId,
      findingFingerprint: finding.fingerprint,
      ruleCode: finding.ruleCode,
      status: 'open',
      assigneeId,
      notes: [],
      suggestedFix: guidance.suggestedFix,
      evidenceSufficient: guidance.evidenceSufficient,
      updatedAt: new Date().toISOString(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  update(
    tenantId: string,
    taskId: string,
    patch: { status?: RemediationStatus; assigneeId?: string; note?: string; linkedAuditRunId?: string }
  ): RemediationTask {
    const existing = this.tasks.get(taskId);
    if (!existing || existing.tenantId !== tenantId) throw new Error('remediation task not found');
    const updated: RemediationTask = {
      ...existing,
      status: patch.status ?? existing.status,
      assigneeId: patch.assigneeId ?? existing.assigneeId,
      linkedAuditRunId: patch.linkedAuditRunId ?? existing.linkedAuditRunId,
      notes: patch.note ? [...existing.notes, patch.note] : [...existing.notes],
      updatedAt: new Date().toISOString(),
    };
    this.tasks.set(taskId, updated);
    return updated;
  }

  listByProject(tenantId: string, projectId: string): RemediationTask[] {
    return Array.from(this.tasks.values()).filter((t) => t.tenantId === tenantId && t.projectId === projectId);
  }
}
