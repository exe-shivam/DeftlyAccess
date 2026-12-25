# Implementation Plan — DeftlyAccess

1. **Forensic Audit & Compliance:** Clone `pa11y/pa11y`, record base SHA `5c3b4182f752cd145849f5b0fafd5cbbaa4f3da6`, run upstream baseline tests, author provenance/LGPL-3.0 docs.
2. **Shared Security & Domain Core (`packages/shared/`):** Types, URL/SSRF guard, DNS guard, tenant isolation/RBAC, safe logger, project manager.
3. **Audit Engine & Crawler (`packages/audit-engine/`):** Pa11y adapter and bounded domain-scoped crawler with redirect revalidation.
4. **Result Normalization & History (`packages/result-normalizer/`):** Finding normalization, rule grouping, severity breakdown, baseline diff/regression detection.
5. **Remediation Engine (`packages/remediation/`):** Task lifecycle store and evidence-bounded remediation suggestions.
6. **Reporting (`packages/reporting/`):** Agency-branded, XSS-safe HTML report and PDF-print metadata builder.
7. **API & Worker (`apps/api/`, `apps/worker/`):** Bounded job queue and HTTP API server enforcing tenant isolation and SSRF checks.
8. **Testing & Publication:** Unit, integration, security regression, and end-to-end API/workflow tests; document exact results; push cleanly to `exe-shivam/DeftlyAccess`.
