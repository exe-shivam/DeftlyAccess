// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import crypto from 'node:crypto';
import type { AuditConfig, Project } from './types.ts';
import { normalizeHostname } from './url-security.ts';

export class ProjectStore {
  private readonly projects = new Map<string, Project>();

  create(params: {
    tenantId: string;
    name: string;
    clientName?: string;
    allowedDomains: string[];
    config: AuditConfig;
  }): Project {
    if (!params.tenantId.trim() || !params.name.trim()) {
      throw new Error('tenantId and project name are required');
    }
    const domains = Array.from(new Set(params.allowedDomains.map(normalizeHostname).filter(Boolean)));
    if (domains.length === 0) {
      throw new Error('at least one authorized domain is required');
    }
    const now = new Date().toISOString();
    const project: Project = {
      id: crypto.randomUUID(),
      tenantId: params.tenantId.trim(),
      name: params.name.trim(),
      clientName: params.clientName?.trim(),
      allowedDomains: domains,
      config: { ...params.config, runners: [...params.config.runners] },
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(project.id, project);
    return project;
  }

  get(tenantId: string, projectId: string): Project | undefined {
    const p = this.projects.get(projectId);
    if (!p || p.tenantId !== tenantId) return undefined;
    return p;
  }

  list(tenantId: string, includeArchived = false): Project[] {
    return Array.from(this.projects.values()).filter(
      (p) => p.tenantId === tenantId && (includeArchived || !p.archived)
    );
  }

  update(tenantId: string, projectId: string, patch: Partial<Pick<Project, 'name' | 'clientName' | 'allowedDomains' | 'config'>>): Project {
    const existing = this.get(tenantId, projectId);
    if (!existing) throw new Error('project not found');
    const updated: Project = {
      ...existing,
      name: patch.name?.trim() || existing.name,
      clientName: patch.clientName !== undefined ? patch.clientName.trim() : existing.clientName,
      allowedDomains: patch.allowedDomains
        ? Array.from(new Set(patch.allowedDomains.map(normalizeHostname).filter(Boolean)))
        : existing.allowedDomains,
      config: patch.config ? { ...patch.config, runners: [...patch.config.runners] } : existing.config,
      updatedAt: new Date().toISOString(),
    };
    this.projects.set(projectId, updated);
    return updated;
  }

  archive(tenantId: string, projectId: string): Project {
    const existing = this.get(tenantId, projectId);
    if (!existing) throw new Error('project not found');
    const updated: Project = { ...existing, archived: true, updatedAt: new Date().toISOString() };
    this.projects.set(projectId, updated);
    return updated;
  }
}
