// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { AuditConfig, RawPa11yIssue, SkippedPage } from '../shared/types.ts';
import { validateTargetUrl } from '../shared/url-security.ts';
import { validateResolvedHost, type DnsResolver } from '../shared/dns-guard.ts';
import type { Pa11yExecutor } from './pa11y-adapter.ts';
import { runPa11yAudit } from './pa11y-adapter.ts';

export interface CrawlResult {
  scannedPages: string[];
  skippedPages: SkippedPage[];
  pageIssues: Array<{ pageUrl: string; issues: RawPa11yIssue[] }>;
  errors: string[];
}

export async function crawlAuthorizedSite(params: {
  startUrl: string;
  allowedDomains: string[];
  config: AuditConfig;
  executor?: Pa11yExecutor;
  dnsResolver?: DnsResolver;
  nowMs?: () => number;
}): Promise<CrawlResult> {
  const now = params.nowMs ?? Date.now;
  const deadline = now() + params.config.maxDurationMs;
  const visited = new Set<string>();
  const queue: string[] = [params.startUrl];
  const scannedPages: string[] = [];
  const skippedPages: SkippedPage[] = [];
  const pageIssues: Array<{ pageUrl: string; issues: RawPa11yIssue[] }> = [];
  const errors: string[] = [];

  while (queue.length > 0 && scannedPages.length < params.config.maxPages) {
    if (now() >= deadline) {
      skippedPages.push({ url: queue[0], reason: 'scan duration limit reached' });
      break;
    }

    const batch = queue.splice(0, Math.min(params.config.maxConcurrency, params.config.maxPages - scannedPages.length));
    const validatedBatch: string[] = [];

    for (const candidate of batch) {
      const check = validateTargetUrl(candidate, params.allowedDomains, { allowHttp: params.config.allowHttp });
      if (!check.allowed || !check.normalizedUrl || !check.hostname) {
        skippedPages.push({ url: candidate, reason: check.reason ?? 'blocked URL' });
        continue;
      }
      if (visited.has(check.normalizedUrl)) continue;
      visited.add(check.normalizedUrl);

      if (params.dnsResolver) {
        const dnsCheck = await validateResolvedHost(check.hostname, params.dnsResolver);
        if (!dnsCheck.safe) {
          skippedPages.push({ url: check.normalizedUrl, reason: dnsCheck.reason ?? 'DNS check failed' });
          continue;
        }
      }
      validatedBatch.push(check.normalizedUrl);
    }

    const outcomes = await Promise.all(
      validatedBatch.map(async (url) => {
        try {
          const out = await runPa11yAudit(url, params.config, params.executor);
          if (out.redirectedTo) {
            const redir = validateTargetUrl(out.redirectedTo, params.allowedDomains, { allowHttp: params.config.allowHttp });
            if (!redir.allowed) {
              skippedPages.push({ url: out.redirectedTo, reason: `redirect blocked: ${redir.reason}` });
              return null;
            }
          }
          return { url, out };
        } catch (err) {
          errors.push(`${url}: ${(err as Error).message}`);
          skippedPages.push({ url, reason: `scan error: ${(err as Error).message}` });
          return null;
        }
      })
    );

    for (const entry of outcomes) {
      if (!entry) continue;
      scannedPages.push(entry.url);
      pageIssues.push({ pageUrl: entry.out.pageUrl || entry.url, issues: entry.out.issues });
      for (const link of entry.out.discoveredLinks ?? []) {
        const check = validateTargetUrl(link, params.allowedDomains, { allowHttp: params.config.allowHttp });
        if (!check.allowed || !check.normalizedUrl) {
          skippedPages.push({ url: link, reason: check.reason ?? 'unauthorized link' });
        } else if (!visited.has(check.normalizedUrl) && !queue.includes(check.normalizedUrl)) {
          queue.push(check.normalizedUrl);
        }
      }
    }
  }

  return { scannedPages, skippedPages, pageIssues, errors };
}
