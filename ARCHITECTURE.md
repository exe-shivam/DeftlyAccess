# Architecture — DeftlyAccess

DeftlyAccess preserves the upstream **Pa11y** (`lib/pa11y.js`, `bin/pa11y.js`, `lib/runners/axe.js`, `lib/runners/htmlcs.js`) engine unchanged and layers a modular TypeScript workspace around it:

- **`packages/shared/`:** Types, URL/SSRF validator, DNS rebinding guard, tenant isolation & RBAC, secret-redacting logger, project store & configuration snapshots.
- **`packages/audit-engine/`:** Pa11y runner adapter (supporting `axe` and `htmlcs` runners, WCAG 2.0/2.1 levels, timeouts, reproducibility metadata) and controlled domain-scoped multi-page crawler.
- **`packages/result-normalizer/`:** Normalizes raw Pa11y findings, groups repeated instances vs unique defects, classifies severity, detects manual-review indicators, and computes compatible baseline diffs/regressions.
- **`packages/remediation/`:** Remediation task store (status, assignee, notes, verification, re-scan linkage) and evidence-bounded guidance generator (never invents fixes when evidence is insufficient).
- **`packages/reporting/`:** Agency-branded HTML report generator (strictly XSS-escaped) with executive summary, severity breakdown, remediation progress, and manual-review disclaimer, plus PDF-ready print layout metadata.
- **`apps/api/`:** Node HTTP API server exposing project management, audit triggers, finding queries, remediation updates, baseline comparisons, and HTML report downloads with strict server-side tenant authorization and security headers.
- **`apps/worker/`:** Bounded asynchronous audit job queue with concurrency limits, timeouts, retries, and clean error reporting.

## Compilation & Verification

All new TypeScript modules are type-checked cleanly via `tsc -p tsconfig.deftlyaccess.json` and executed/tested using Node's native TypeScript execution / `node:test` runner alongside the upstream Mocha/c8 unit test suite.
