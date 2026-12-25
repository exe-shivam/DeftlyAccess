// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { crawlAuthorizedSite } from '../../packages/audit-engine/crawler.ts';
import { normalizeFindings } from '../../packages/result-normalizer/normalizer.ts';
import { groupFindingsByRule } from '../../packages/result-normalizer/grouper.ts';
import { diffAuditRuns } from '../../packages/result-normalizer/diff-engine.ts';
import { computeSeverityBreakdown } from '../../packages/result-normalizer/severity-stats.ts';
import { RemediationStore } from '../../packages/remediation/task-store.ts';
import { renderHtmlReport } from '../../packages/reporting/html-report.ts';
import { exportFindingsCsv } from '../../packages/reporting/csv-export.ts';
import { BoundedJobQueue } from '../../apps/worker/job-queue.ts';

const cfg = {
  standard: 'WCAG21AA' as const,
  runners: ['axe' as const],
  includeWarnings: true,
  includeNotices: false,
  timeoutMs: 5000,
  maxPages: 3,
  maxConcurrency: 2,
  maxDurationMs: 10000,
};

test('crawler stays inside authorized domains, deduplicates, and blocks cross-domain links/redirects', async () => {
  const result = await crawlAuthorizedSite({
    startUrl: 'https://example.com/',
    allowedDomains: ['example.com'],
    config: cfg,
    dnsResolver: async () => ['93.184.216.34'],
    executor: async (url) => ({
      documentTitle: 'Page',
      pageUrl: url,
      issues: [{ code: 'image-alt', type: 'error', typeCode: 1, message: 'Images must have alternate text', context: '<img src="a.png">', selector: 'img', runner: 'axe' }],
      discoveredLinks: url === 'https://example.com/' ? ['https://example.com/about', 'https://example.com/about#dup', 'https://thirdparty.org/'] : [],
      redirectedTo: url.includes('/about') ? 'https://evil.org/phish' : undefined,
    }),
  });
  assert.deepEqual(result.scannedPages, ['https://example.com/']);
  assert.ok(result.skippedPages.some((s) => s.url.includes('thirdparty.org')));
  assert.ok(result.skippedPages.some((s) => s.url.includes('evil.org')));
});

test('normalizer, grouper, severity stats, diff engine, remediation, and XSS-safe reporting', () => {
  const f1 = normalizeFindings('https://example.com/', [
    { code: 'image-alt', type: 'error', typeCode: 1, message: 'Missing alt', context: '<img src="x">', selector: '#hero', runner: 'axe' },
    { code: 'image-alt', type: 'error', typeCode: 1, message: 'Missing alt', context: '<img src="y">', selector: '#logo', runner: 'axe' },
    { code: 'custom-ambiguous', type: 'warning', typeCode: 2, message: 'Review custom widget', context: '<div></div>', selector: '.w', runner: 'htmlcs' },
  ]);
  const stats = computeSeverityBreakdown(f1);
  assert.equal(stats.totalInstances, 3);
  assert.equal(stats.uniqueRules, 2);
  assert.equal(groupFindingsByRule(f1)[0].instanceCount, 2);

  const run1 = {
    id: 'r1',
    projectId: 'p1',
    tenantId: 't1',
    targetUrl: 'https://example.com/',
    configSnapshot: cfg,
    startedAt: 't1',
    completedAt: 't2',
    scannedPages: ['https://example.com/'],
    skippedPages: [],
    findings: f1,
    errors: [],
  };
  const run2 = { ...run1, id: 'r2', findings: [f1[0]] };
  const diff = diffAuditRuns(run1, run2);
  assert.equal(diff.compatible, true);
  assert.equal(diff.resolved.length, 2);
  assert.equal(diff.persisting.length, 1);

  const incompat = diffAuditRuns(run1, { ...run2, configSnapshot: { ...cfg, standard: 'WCAG2A' } });
  assert.equal(incompat.compatible, false);

  const rem = new RemediationStore();
  const t1 = rem.createFromFinding('t1', 'p1', f1[0], 'dev-1');
  const t2 = rem.createFromFinding('t1', 'p1', f1[2], 'dev-1');
  assert.equal(t1.evidenceSufficient, true);
  assert.equal(t2.evidenceSufficient, false);

  const html = renderHtmlReport({
    projectName: '<script>alert(1)</script>',
    audit: run1,
    tasks: [t1, t2],
    branding: { agencyName: 'Deftly Solutions' },
  });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('cannot establish complete WCAG compliance'));

  const csv = exportFindingsCsv([{ ...f1[0], message: '=SUM(A1:A2)' }]);
  assert.ok(csv.includes("'=SUM(A1:A2)"));
});

test('worker bounded job queue handles completion and timeouts', async () => {
  const q = new BoundedJobQueue(1);
  const ok = await q.enqueue('j1', async () => 42, { timeoutMs: 200 });
  assert.equal(ok.state, 'completed');
  assert.equal(ok.result, 42);

  const timed = await q.enqueue('j2', async () => new Promise((r) => setTimeout(r, 200)), { timeoutMs: 20 });
  assert.equal(timed.state, 'timed_out');
});
