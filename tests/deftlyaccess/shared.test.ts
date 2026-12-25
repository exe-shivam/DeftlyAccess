// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { canPerform } from '../../packages/shared/tenant-auth.ts';
import { redactValue } from '../../packages/shared/safe-log.ts';
import { ProjectStore } from '../../packages/shared/project-store.ts';
import { hashPassword, verifyPassword, signSessionToken, verifySessionToken } from '../../packages/shared/crypto-auth.ts';

const baseCfg = {
  standard: 'WCAG21AA' as const,
  runners: ['axe' as const, 'htmlcs' as const],
  includeWarnings: true,
  includeNotices: false,
  timeoutMs: 15000,
  maxPages: 10,
  maxConcurrency: 2,
  maxDurationMs: 60000,
};

test('tenant isolation blocks cross-tenant access and enforces RBAC', () => {
  const viewer = { userId: 'u1', tenantId: 't1', role: 'viewer' as const, email: 'v@example.com' };
  assert.equal(canPerform(viewer, 't1', 'audit:read').allowed, true);
  assert.equal(canPerform(viewer, 't1', 'audit:run').allowed, false);
  assert.equal(canPerform(viewer, 't2', 'audit:read').allowed, false);
});

test('redacts sensitive fields from logs', () => {
  const out = redactValue({ url: 'https://example.com', headers: { authorization: 'Bearer secret', cookie: 'sid=1' }, apiKey: 'abc' }) as Record<string, Record<string, string> | string>;
  assert.equal((out.headers as Record<string, string>).authorization, '[REDACTED]');
  assert.equal((out.headers as Record<string, string>).cookie, '[REDACTED]');
  assert.equal(out.apiKey, '[REDACTED]');
});

test('project store enforces tenant scoping and archiving', () => {
  const store = new ProjectStore();
  const p = store.create({ tenantId: 't1', name: 'Acme', allowedDomains: ['example.com'], config: baseCfg });
  assert.equal(store.get('t2', p.id), undefined);
  assert.equal(store.list('t1').length, 1);
  store.archive('t1', p.id);
  assert.equal(store.list('t1').length, 0);
  assert.equal(store.list('t1', true).length, 1);
});

test('scrypt password hashing and HMAC session tokens', () => {
  const h = hashPassword('strong-pass-123');
  assert.equal(verifyPassword('strong-pass-123', h), true);
  assert.equal(verifyPassword('wrong-pass', h), false);

  const secret = 'test-secret-with-plenty-of-length';
  const tok = signSessionToken({ userId: 'u1', tenantId: 't1', role: 'admin', exp: 2000 }, secret);
  assert.equal(verifySessionToken(tok, secret, 1000).valid, true);
  assert.equal(verifySessionToken(tok, secret, 3000).valid, false);
  assert.equal(verifySessionToken(`${tok}x`, secret, 1000).valid, false);
});
