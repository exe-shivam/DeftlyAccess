# Security Model — DeftlyAccess

## Threat Boundary: Browser Automation

Headless Chromium / Puppeteer is treated as an untrusted execution boundary. Every scan target must be validated on the server and at the worker network boundary — never rely solely on frontend validation.

## Implemented Security Controls

- **URL & protocol restriction (`packages/shared/url-security.ts`):** Permits only `http:` and `https:`; strips credentials (`user:pass@`); rejects malformed URLs.
- **SSRF, private IP & cloud metadata blocking (`packages/shared/url-security.ts`):** Blocks `localhost`, loopback (`127.0.0.0/8`, `::1`), RFC 1918 private IPv4 (`10/8`, `172.16/12`, `192.168/16`), link-local/cloud metadata (`169.254.0.0/16`, `metadata.google.internal`), CGNAT (`100.64.0.0/10`), IPv6 ULA/link-local (`fc00::/7`, `fe80::/10`), and unspecified addresses (`0.0.0.0`, `::`).
- **Domain allowlist enforcement (`packages/shared/url-security.ts`):** Blocks crawling or scanning third-party domains unless explicitly authorized for the project.
- **DNS resolution & rebinding check (`packages/shared/dns-guard.ts`):** Verifies resolved IPs against the SSRF blocklist and pins validated targets before navigation.
- **Redirect validation (`packages/audit-engine/crawler.ts`):** Revalidates every HTTP redirect destination against the project domain allowlist and SSRF guard.
- **Crawl & worker resource bounds (`packages/audit-engine/crawler.ts`, `apps/worker/job-queue.ts`):** Enforces max page count, concurrency limit, max scan duration, and per-page timeout.
- **Tenant isolation & RBAC (`packages/shared/tenant-auth.ts`):** Enforces workspace/project membership checks server-side for every read/write operation.
- **Report injection / XSS protection (`packages/reporting/html-report.ts`):** Escapes all untrusted URLs, selectors, HTML snippets, and notes before rendering HTML reports.
- **Safe logging (`packages/shared/safe-log.ts`):** Redacts secrets, cookies, authorization headers, and tokens from structured logs.

## Upstream Dependency Vulnerabilities

Baseline `PUPPETEER_SKIP_DOWNLOAD=true npm ci` reported **18 vulnerabilities (2 low, 7 moderate, 8 high, 1 critical)** in transitive dependencies. Triage before production exposure.

## Accessibility Disclaimer

Automated checks (axe-core, HTML_CodeSniffer) **never** establish complete WCAG compliance. Manual keyboard, screen-reader, and cognitive usability review are always required.
