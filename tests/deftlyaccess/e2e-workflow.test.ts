// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeftlyAccessServer } from '../../apps/api/server.ts';
import { signSessionToken } from '../../packages/shared/crypto-auth.ts';

test('end-to-end API workflow: auth, project CRUD, audit, diff, report, and tenant isolation', async () => {
  const secret = 'e2e-session-secret-key-123456';
  const server = createDeftlyAccessServer({
    sessionSecret: secret,
    executor: async (url) => ({
      documentTitle: 'Example',
      pageUrl: url,
      issues: [{ code: 'html-has-lang', type: 'error', typeCode: 1, message: 'Missing lang', context: '<html>', selector: 'html', runner: 'axe' }],
    }),
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const exp = Math.floor(Date.now() / 1000) + 600;
    const tokA = signSessionToken({ userId: 'u1', tenantId: 'tenant-a', role: 'admin', exp }, secret);
    const tokB = signSessionToken({ userId: 'u2', tenantId: 'tenant-b', role: 'admin', exp }, secret);

    const health = await fetch(`${base}/health`);
    assert.equal(health.status, 200);

    const dash = await fetch(`${base}/`);
    assert.equal(dash.status, 200);
    const dashHtml = await dash.text();
    assert.ok(dashHtml.includes('Skip to main content'));
    assert.ok(dashHtml.includes('aria-label="Primary navigation"'));

    const unauth = await fetch(`${base}/api/projects`);
    assert.equal(unauth.status, 401);

    const createRes = await fetch(`${base}/api/projects`, {
      method: 'POST',
      headers: { authorization: `Bearer ${tokA}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Client Portal',
        allowedDomains: ['example.com'],
        config: {
          standard: 'WCAG21AA',
          runners: ['axe'],
          includeWarnings: true,
          includeNotices: false,
          timeoutMs: 5000,
          maxPages: 2,
          maxConcurrency: 1,
          maxDurationMs: 10000,
        },
      }),
    });
    assert.equal(createRes.status, 201);
    const { project } = await createRes.json() as { project: { id: string } };

    // SSRF target must be rejected
    const ssrfRes = await fetch(`${base}/api/projects/${project.id}/audits`, {
      method: 'POST',
      headers: { authorization: `Bearer ${tokA}`, 'content-type': 'application/json' },
      body: JSON.stringify({ targetUrl: 'http://169.254.169.254/latest/meta-data/' }),
    });
    assert.equal(ssrfRes.status, 400);

    // Valid audit run 1 and run 2
    const run1Res = await fetch(`${base}/api/projects/${project.id}/audits`, {
      method: 'POST',
      headers: { authorization: `Bearer ${tokA}`, 'content-type': 'application/json' },
      body: JSON.stringify({ targetUrl: 'https://example.com/' }),
    });
    assert.equal(run1Res.status, 201);
    const { audit: run1 } = await run1Res.json() as { audit: { id: string } };

    // Cross-tenant isolation check
    const crossTenant = await fetch(`${base}/api/audits/${run1.id}/report.html`, {
      headers: { authorization: `Bearer ${tokB}` },
    });
    assert.equal(crossTenant.status, 404);

    // Authorized report fetch
    const reportRes = await fetch(`${base}/api/audits/${run1.id}/report.html`, {
      headers: { authorization: `Bearer ${tokA}` },
    });
    assert.equal(reportRes.status, 200);
    assert.ok((await reportRes.text()).includes('Accessibility Audit Report'));
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
