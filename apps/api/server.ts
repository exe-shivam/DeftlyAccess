// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import http from 'node:http';
import crypto from 'node:crypto';
import type { AuditConfig, TenantMember } from '../../packages/shared/types.ts';
import { ProjectStore } from '../../packages/shared/project-store.ts';
import { AuditStore } from '../../packages/shared/audit-store.ts';
import { canPerform } from '../../packages/shared/tenant-auth.ts';
import { validateTargetUrl } from '../../packages/shared/url-security.ts';
import { validateAuditConfig } from '../../packages/audit-engine/config-validator.ts';
import { crawlAuthorizedSite } from '../../packages/audit-engine/crawler.ts';
import type { Pa11yExecutor } from '../../packages/audit-engine/pa11y-adapter.ts';
import { normalizeFindings } from '../../packages/result-normalizer/normalizer.ts';
import { diffAuditRuns } from '../../packages/result-normalizer/diff-engine.ts';
import { RemediationStore } from '../../packages/remediation/task-store.ts';
import { renderHtmlReport } from '../../packages/reporting/html-report.ts';
import { renderDashboardHtml } from '../web/dashboard-html.ts';
import { verifySessionToken } from '../../packages/shared/crypto-auth.ts';

export interface ApiDependencies {
  sessionSecret: string;
  projects?: ProjectStore;
  audits?: AuditStore;
  remediations?: RemediationStore;
  executor?: Pa11yExecutor;
  agencyName?: string;
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
  });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.from(chunk);
    total += buf.length;
    if (total > 1024 * 1024) throw new Error('request body too large');
    chunks.push(buf);
  }
  if (total === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function authenticate(req: http.IncomingMessage, secret: string): TenantMember | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  const res = verifySessionToken(auth.slice(7), secret);
  if (!res.valid || !res.payload) return null;
  return {
    userId: res.payload.userId,
    tenantId: res.payload.tenantId,
    role: res.payload.role as TenantMember['role'],
    email: '',
  };
}

export function createDeftlyAccessServer(deps: ApiDependencies): http.Server {
  const projects = deps.projects ?? new ProjectStore();
  const audits = deps.audits ?? new AuditStore();
  const remediations = deps.remediations ?? new RemediationStore();
  const agencyName = deps.agencyName ?? 'Deftly Solutions';

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const method = req.method ?? 'GET';

      if (method === 'GET' && url.pathname === '/health') {
        sendJson(res, 200, { status: 'ok', product: 'DeftlyAccess' });
        return;
      }

      if (method === 'GET' && url.pathname === '/') {
        const html = renderDashboardHtml(agencyName);
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'x-content-type-options': 'nosniff',
          'x-frame-options': 'DENY',
          'content-security-policy': "default-src 'self'; style-src 'unsafe-inline'; script-src 'none'",
        });
        res.end(html);
        return;
      }

      const member = authenticate(req, deps.sessionSecret);
      if (!member) {
        sendJson(res, 401, { error: 'authentication required' });
        return;
      }

      if (method === 'GET' && url.pathname === '/api/projects') {
        sendJson(res, 200, { projects: projects.list(member.tenantId) });
        return;
      }

      if (method === 'POST' && url.pathname === '/api/projects') {
        const authz = canPerform(member, member.tenantId, 'project:write');
        if (!authz.allowed) {
          sendJson(res, 403, { error: authz.reason });
          return;
        }
        const body = await readJsonBody(req);
        const config = body.config as AuditConfig;
        const cfgCheck = validateAuditConfig(config);
        if (!cfgCheck.valid) {
          sendJson(res, 400, { error: cfgCheck.errors.join('; ') });
          return;
        }
        const project = projects.create({
          tenantId: member.tenantId,
          name: String(body.name ?? ''),
          clientName: body.clientName ? String(body.clientName) : undefined,
          allowedDomains: Array.isArray(body.allowedDomains) ? body.allowedDomains.map(String) : [],
          config,
        });
        sendJson(res, 201, { project });
        return;
      }

      const auditMatch = url.pathname.match(/^\/api\/projects\/([^/]+)\/audits$/);
      if (method === 'POST' && auditMatch) {
        const projectId = auditMatch[1];
        const project = projects.get(member.tenantId, projectId);
        if (!project) {
          sendJson(res, 404, { error: 'project not found' });
          return;
        }
        const authz = canPerform(member, project.tenantId, 'audit:run');
        if (!authz.allowed) {
          sendJson(res, 403, { error: authz.reason });
          return;
        }
        const body = await readJsonBody(req);
        const targetUrl = String(body.targetUrl ?? '');
        const check = validateTargetUrl(targetUrl, project.allowedDomains, { allowHttp: project.config.allowHttp });
        if (!check.allowed || !check.normalizedUrl) {
          sendJson(res, 400, { error: check.reason ?? 'invalid target URL' });
          return;
        }

        const startedAt = new Date().toISOString();
        const crawl = await crawlAuthorizedSite({
          startUrl: check.normalizedUrl,
          allowedDomains: project.allowedDomains,
          config: project.config,
          executor: deps.executor,
        });
        const findings = crawl.pageIssues.flatMap((p) => normalizeFindings(p.pageUrl, p.issues));
        const run = {
          id: crypto.randomUUID(),
          projectId: project.id,
          tenantId: project.tenantId,
          targetUrl: check.normalizedUrl,
          configSnapshot: project.config,
          startedAt,
          completedAt: new Date().toISOString(),
          scannedPages: crawl.scannedPages,
          skippedPages: crawl.skippedPages,
          findings,
          errors: crawl.errors,
        };
        audits.save(run);
        sendJson(res, 201, { audit: run });
        return;
      }

      const diffMatch = url.pathname.match(/^\/api\/audits\/([^/]+)\/diff\/([^/]+)$/);
      if (method === 'GET' && diffMatch) {
        const base = audits.get(member.tenantId, diffMatch[1]);
        const curr = audits.get(member.tenantId, diffMatch[2]);
        if (!base || !curr) {
          sendJson(res, 404, { error: 'audit run not found' });
          return;
        }
        sendJson(res, 200, diffAuditRuns(base, curr));
        return;
      }

      const reportMatch = url.pathname.match(/^\/api\/audits\/([^/]+)\/report\.html$/);
      if (method === 'GET' && reportMatch) {
        const run = audits.get(member.tenantId, reportMatch[1]);
        if (!run) {
          sendJson(res, 404, { error: 'audit run not found' });
          return;
        }
        const project = projects.get(member.tenantId, run.projectId);
        const tasks = remediations.listByProject(member.tenantId, run.projectId);
        const html = renderHtmlReport({
          projectName: project?.name ?? 'Audit Project',
          audit: run,
          tasks,
          branding: { agencyName },
        });
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'x-content-type-options': 'nosniff',
        });
        res.end(html);
        return;
      }

      sendJson(res, 404, { error: 'not found' });
    } catch (err) {
      sendJson(res, 500, { error: (err as Error).message });
    }
  });
}
