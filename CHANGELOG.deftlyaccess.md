# DeftlyAccess Enhancements (2026-12-25)

All new DeftlyAccess modules are licensed under **LGPL-3.0-only** and authored by **Shivam Jaiswal / Deftly Solutions**. Upstream `pa11y/pa11y` v10.0.0 (`5c3b4182f752cd145849f5b0fafd5cbbaa4f3da6`, Team Pa11y) is preserved intact.

### Added
- Provenance, attribution, license audit, third-party notices, security model, architecture, implementation plan, deployment guide, contributing guide, and `.env.example`.
- `packages/shared/`: types, URL/SSRF guard, DNS rebinding guard, tenant isolation/RBAC, secret-redacting logger, project store, audit store, scrypt/HMAC crypto auth.
- `packages/audit-engine/`: Pa11y adapter, domain-scoped crawler with redirect revalidation, rate limiter, config validator.
- `packages/result-normalizer/`: normalizer, rule/page grouper, compatible diff/regression engine, severity breakdown.
- `packages/remediation/`: task store and evidence-bounded remediation guidance.
- `packages/reporting/`: XSS-safe agency-branded HTML report, PDF print layout metadata, formula-safe CSV export.
- `apps/worker/`: bounded job queue with concurrency, timeouts, and retries.
- `apps/api/`: HTTP API server with security headers, auth, tenant isolation, SSRF checks, diffs, and reports.
- `apps/web/`: accessible semantic HTML dashboard shell.
- `tests/deftlyaccess/`: unit, security regression, and end-to-end API workflow tests.
