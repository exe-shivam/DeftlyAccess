// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import crypto from 'node:crypto';

export function hashPassword(password: string): string {
  if (password.length < 8) throw new Error('password must be at least 8 characters');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

export function signSessionToken(payload: { userId: string; tenantId: string; role: string; exp: number }, secret: string): string {
  if (!secret || secret.length < 16) throw new Error('session secret must be at least 16 characters');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  nowEpochSec = Math.floor(Date.now() / 1000)
): { valid: boolean; payload?: { userId: string; tenantId: string; role: string; exp: number } } {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { valid: false };
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (typeof payload.exp !== 'number' || payload.exp <= nowEpochSec) return { valid: false };
    return { valid: true, payload };
  } catch {
    return { valid: false };
  }
}
