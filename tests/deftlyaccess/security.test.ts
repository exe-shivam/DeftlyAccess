// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import test from 'node:test';
import assert from 'node:assert/strict';
import { isBlockedIp, validateTargetUrl } from '../../packages/shared/url-security.ts';
import { validateResolvedHost } from '../../packages/shared/dns-guard.ts';

test('blocks loopback, private, link-local, metadata, and IPv6 internal IPs', () => {
  for (const ip of ['127.0.0.1', '10.0.0.5', '172.16.0.1', '192.168.1.10', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1']) {
    assert.equal(isBlockedIp(ip), true, `expected ${ip} to be blocked`);
  }
  for (const ip of ['93.184.216.34', '8.8.8.8', '2606:2800:220:1:248:1893:25c8:1946']) {
    assert.equal(isBlockedIp(ip), false, `expected ${ip} to be allowed`);
  }
});

test('enforces HTTPS, domain allowlist, no credentials, and blocks SSRF hosts', () => {
  assert.equal(validateTargetUrl('https://example.com/about#top', ['example.com']).allowed, true);
  assert.equal(validateTargetUrl('https://sub.example.com/', ['example.com']).allowed, true);
  assert.equal(validateTargetUrl('https://evil.org/', ['example.com']).allowed, false);
  assert.equal(validateTargetUrl('http://example.com/', ['example.com']).allowed, false);
  assert.equal(validateTargetUrl('https://user:pass@example.com/', ['example.com']).allowed, false);
  assert.equal(validateTargetUrl('https://localhost/', []).allowed, false);
  assert.equal(validateTargetUrl('https://metadata.google.internal/', []).allowed, false);
  assert.equal(validateTargetUrl('file:///etc/passwd', []).allowed, false);
});

test('DNS guard rejects private resolved IPs and accepts public IPs', async () => {
  const bad = await validateResolvedHost('rebind.example.com', async () => ['169.254.169.254']);
  assert.equal(bad.safe, false);
  const good = await validateResolvedHost('example.com', async () => ['93.184.216.34']);
  assert.equal(good.safe, true);
});
