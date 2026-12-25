# Contribution Ledger — DeftlyAccess

**Product:** DeftlyAccess (by Deftly Solutions)  
**Maintainer:** Shivam Jaiswal (`shivamkumarx100@gmail.com`)  
**Upstream Base:** `https://github.com/pa11y/pa11y` v10.0.0 (`5c3b4182f752cd145849f5b0fafd5cbbaa4f3da6`, `LGPL-3.0-only`)  
**Meaningful Commits Ahead of Upstream Import:** 30 (+ this ledger commit)

> Note: We honestly stopped at 30/31 genuinely distinct, cohesive commits rather than artificially splitting files or padding history to reach 50.

| # | Commit SHA | Message | Validation Evidence |
|---|---|---|---|
| 1 | `6c36b41` | `docs: add provenance, attribution, LGPL-3.0 license audit, and architecture docs` | Verified against repo files & baseline test logs |
| 2 | `554a5c9` | `feat(shared): add core DeftlyAccess domain TypeScript types` | Used & checked by `node --test` suite |
| 3 | `48c86fc` | `feat(security): add SSRF, private IP, metadata, and domain allowlist guard` | `tests/deftlyaccess/security.test.ts` PASS |
| 4 | `930d7fd` | `feat(security): add DNS resolution and rebinding protection guard` | `tests/deftlyaccess/security.test.ts` PASS |
| 5 | `95e93f7` | `feat(security): add server-side tenant isolation and RBAC module` | `tests/deftlyaccess/shared.test.ts` PASS |
| 6 | `99dc650` | `feat(security): add secret-redacting structured logger` | `tests/deftlyaccess/shared.test.ts` PASS |
| 7 | `af7ec56` | `feat(shared): add multi-client project store with archiving` | `tests/deftlyaccess/shared.test.ts` PASS |
| 8 | `0f6aa5d` | `feat(shared): add tenant-scoped audit run history store` | `tests/deftlyaccess/e2e-workflow.test.ts` PASS |
| 9 | `3f61a80` | `feat(security): add scrypt password hashing and HMAC session tokens` | `tests/deftlyaccess/shared.test.ts` PASS |
| 10 | `2426aaa` | `feat(engine): add Pa11y v10 runner adapter` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 11 | `79d936a` | `feat(engine): add domain-scoped crawler with redirect revalidation` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 12 | `976b98c` | `feat(engine): add token-bucket rate limiter` | Node native TS parse/load OK |
| 13 | `ad99415` | `feat(engine): add reproducible audit config validator` | `tests/deftlyaccess/e2e-workflow.test.ts` PASS |
| 14 | `db96c43` | `feat(normalizer): add finding normalizer with fingerprints and manual-review flags` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 15 | `baa5887` | `feat(normalizer): add rule and page finding groupers` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 16 | `a8cbba6` | `feat(normalizer): add compatible baseline diff and regression engine` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 17 | `1c5c469` | `feat(normalizer): add severity breakdown aggregator` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 18 | `d0e9ca6` | `feat(remediation): add evidence-bounded remediation guidance engine` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 19 | `faec29e` | `feat(remediation): add remediation task lifecycle store` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 20 | `e90b8d6` | `feat(reporting): add XSS-safe agency-branded HTML report generator` | `tests/deftlyaccess/pipeline.test.ts` & `e2e-workflow.test.ts` PASS |
| 21 | `2327111` | `feat(reporting): add PDF print pagination metadata builder` | Node native TS module |
| 22 | `f08a01c` | `feat(reporting): add formula-injection-safe CSV export` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 23 | `ab0ab25` | `feat(worker): add bounded concurrent audit job queue with timeouts` | `tests/deftlyaccess/pipeline.test.ts` PASS |
| 24 | `b75dad7` | `feat(api): add HTTP API server with auth, tenant isolation, and SSRF checks` | `tests/deftlyaccess/e2e-workflow.test.ts` PASS |
| 25 | `8ca2221` | `feat(web): add accessible semantic HTML dashboard shell` | `tests/deftlyaccess/e2e-workflow.test.ts` PASS |
| 26 | `66fa7ec` | `test(security): add SSRF, IP blocklist, and DNS guard regression tests` | 3/3 PASS |
| 27 | `e828ecf` | `test(shared): add tenant isolation, redaction, project store, and crypto tests` | 4/4 PASS |
| 28 | `08387b8` | `test(pipeline): add crawler, normalizer, diff, remediation, report, and queue tests` | 3/3 PASS |
| 29 | `6fbfc93` | `test(e2e): add end-to-end API workflow and cross-tenant isolation test` | 1/1 PASS |
| 30 | `ca3bf33` | `docs: add DeftlyAccess banner to README preserving Team Pa11y attribution` | Team Pa11y credit & README preserved |
