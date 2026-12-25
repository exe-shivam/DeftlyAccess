// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import dns from 'node:dns/promises';
import { isBlockedIp } from './url-security.ts';

export type DnsResolver = (hostname: string) => Promise<string[]>;

export interface DnsGuardResult {
  safe: boolean;
  resolvedIps: string[];
  reason?: string;
}

export async function defaultDnsResolver(hostname: string): Promise<string[]> {
  const results = await dns.lookup(hostname, { all: true, verbatim: true });
  return results.map((r) => r.address);
}

/**
 * Validates all resolved IPs for a hostname to defend against SSRF and DNS rebinding.
 * Re-run immediately before navigation at the worker boundary.
 */
export async function validateResolvedHost(
  hostname: string,
  resolver: DnsResolver = defaultDnsResolver
): Promise<DnsGuardResult> {
  let ips: string[];
  try {
    ips = await resolver(hostname);
  } catch (err) {
    return { safe: false, resolvedIps: [], reason: `DNS lookup failed: ${(err as Error).message}` };
  }
  if (ips.length === 0) {
    return { safe: false, resolvedIps: [], reason: 'DNS returned no IP addresses' };
  }
  for (const ip of ips) {
    if (isBlockedIp(ip)) {
      return { safe: false, resolvedIps: ips, reason: `resolved IP ${ip} is in blocked internal/metadata range` };
    }
  }
  return { safe: true, resolvedIps: ips };
}
