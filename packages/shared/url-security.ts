// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import net from 'node:net';

export interface UrlValidationResult {
  allowed: boolean;
  normalizedUrl?: string;
  hostname?: string;
  reason?: string;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
]);

/** Returns true if an IPv4 or IPv6 literal belongs to loopback, private, link-local, metadata, or reserved space. */
export function isBlockedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!cleaned) return true;

  const v4Mapped = cleaned.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (v4Mapped) {
    return isBlockedIp(v4Mapped[1]);
  }

  const family = net.isIP(cleaned);
  if (family === 4) {
    const parts = cleaned.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC 1918
    if (a === 192 && b === 168) return true; // RFC 1918
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast/reserved
    return false;
  }

  if (family === 6) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd')) return true; // ULA
    if (cleaned.startsWith('fe8') || cleaned.startsWith('fe9') || cleaned.startsWith('fea') || cleaned.startsWith('feb')) return true; // link-local
    if (cleaned.startsWith('ff')) return true; // multicast
    return false;
  }

  return false;
}

export function normalizeHostname(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, '');
}

export function isDomainAuthorized(hostname: string, allowedDomains: string[]): boolean {
  const target = normalizeHostname(hostname);
  return allowedDomains.some((raw) => {
    const domain = normalizeHostname(raw);
    if (!domain) return false;
    return target === domain || target.endsWith(`.${domain}`);
  });
}

export function validateTargetUrl(
  rawUrl: string,
  allowedDomains: string[],
  options: { allowHttp?: boolean } = {}
): UrlValidationResult {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { allowed: false, reason: 'invalid URL syntax' };
  }

  const allowedProtocols = options.allowHttp ? new Set(['https:', 'http:']) : new Set(['https:']);
  if (!allowedProtocols.has(parsed.protocol)) {
    return { allowed: false, reason: `disallowed protocol: ${parsed.protocol}` };
  }

  if (parsed.username || parsed.password) {
    return { allowed: false, reason: 'embedded URL credentials are forbidden' };
  }

  const hostname = normalizeHostname(parsed.hostname);
  if (!hostname) {
    return { allowed: false, reason: 'missing hostname' };
  }

  if (BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
    return { allowed: false, reason: `blocked internal hostname: ${hostname}` };
  }

  const bareHost = hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(bareHost) !== 0 && isBlockedIp(bareHost)) {
    return { allowed: false, reason: `blocked IP address: ${bareHost}` };
  }

  if (allowedDomains.length > 0 && !isDomainAuthorized(hostname, allowedDomains)) {
    return { allowed: false, reason: `domain not authorized for project: ${hostname}` };
  }

  parsed.hash = '';
  return {
    allowed: true,
    normalizedUrl: parsed.toString(),
    hostname,
  };
}
