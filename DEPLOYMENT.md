# Deployment Guide — DeftlyAccess

## Runtime Requirements

- Node.js `>=24` (local verification ran on `v26.13.1`)
- Chromium/Puppeteer binary for live browser audits (`PUPPETEER_EXECUTABLE_PATH` supported)
- Note: Do **not** assume standard serverless functions can run Puppeteer reliably without verifying binary size, sandbox flags, and execution timeouts.

## Local Verification & API Startup

```bash
npm ci
npm run test-unit
node --test tests/deftlyaccess/*.test.ts
```

## Production Hardening Checklist

- Set a strong random `sessionSecret` (minimum 16 characters; prefer 32+ bytes).
- Keep `DEFTLYACCESS_ALLOW_HTTP=false` in production.
- Run Puppeteer workers in isolated containers with strict egress firewalling (defense-in-depth alongside `url-security.ts` and `dns-guard.ts`).
- Terminate TLS at a reverse proxy.
- Monitor `/health` and configure automated backups for project/audit persistence.
