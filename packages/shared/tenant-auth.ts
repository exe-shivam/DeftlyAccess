// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { TenantMember, UserRole } from './types.ts';

export type Permission =
  | 'project:read'
  | 'project:write'
  | 'project:archive'
  | 'audit:run'
  | 'audit:read'
  | 'remediation:write'
  | 'report:export'
  | 'tenant:manage';

const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<Permission>> = {
  owner: new Set(['project:read', 'project:write', 'project:archive', 'audit:run', 'audit:read', 'remediation:write', 'report:export', 'tenant:manage']),
  admin: new Set(['project:read', 'project:write', 'project:archive', 'audit:run', 'audit:read', 'remediation:write', 'report:export']),
  auditor: new Set(['project:read', 'audit:run', 'audit:read', 'remediation:write', 'report:export']),
  developer: new Set(['project:read', 'audit:read', 'remediation:write']),
  viewer: new Set(['project:read', 'audit:read', 'report:export']),
};

export function canPerform(member: TenantMember, targetTenantId: string, permission: Permission): { allowed: boolean; reason: string } {
  if (!member.tenantId || member.tenantId !== targetTenantId) {
    return { allowed: false, reason: 'cross-tenant access denied' };
  }
  const perms = ROLE_PERMISSIONS[member.role];
  if (!perms || !perms.has(permission)) {
    return { allowed: false, reason: `role "${member.role}" lacks permission "${permission}"` };
  }
  return { allowed: true, reason: 'authorized' };
}
