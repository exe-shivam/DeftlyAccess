// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { AgencyBranding, AuditRun, RemediationTask } from '../shared/types.ts';
import { computeSeverityBreakdown } from '../result-normalizer/severity-stats.ts';
import { groupFindingsByRule } from '../result-normalizer/grouper.ts';

function esc(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderHtmlReport(params: {
  projectName: string;
  audit: AuditRun;
  tasks: RemediationTask[];
  branding: AgencyBranding;
}): string {
  const stats = computeSeverityBreakdown(params.audit.findings);
  const grouped = groupFindingsByRule(params.audit.findings);
  const primary = params.branding.primaryColor && /^#[0-9a-fA-F]{3,8}$/.test(params.branding.primaryColor)
    ? params.branding.primaryColor
    : '#1d4ed8';

  const ruleRows = grouped
    .map(
      (g) =>
        `<tr><td>${esc(g.severity)}</td><td><code>${esc(g.ruleCode)}</code></td><td>${esc(g.runner)}</td><td>${g.instanceCount}</td><td>${esc(g.sampleMessage)}</td></tr>`
    )
    .join('');

  const findingRows = params.audit.findings
    .map(
      (f) =>
        `<tr><td>${esc(f.severity)}</td><td>${esc(f.pageUrl)}</td><td><code>${esc(f.selector)}</code></td><td>${esc(f.message)}</td><td>${f.needsManualReview ? 'Yes' : 'No'}</td></tr>`
    )
    .join('');

  const verifiedCount = params.tasks.filter((t) => t.status === 'verified').length;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(params.branding.agencyName)} — Accessibility Report: ${esc(params.projectName)}</title>
<style>
  body { font-family: system-ui, sans-serif; color: #0f172a; margin: 2rem; line-height: 1.5; }
  h1, h2 { color: ${esc(primary)}; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
  th, td { border: 1px solid #cbd5e1; padding: 0.5rem; text-align: left; vertical-align: top; }
  .disclaimer { background: #fef3c7; border-left: 4px solid #d97706; padding: 0.75rem 1rem; margin: 1rem 0; }
</style>
</head>
<body>
<main>
  <h1>${esc(params.branding.agencyName)} — Accessibility Audit Report</h1>
  <p><strong>Project:</strong> ${esc(params.projectName)} | <strong>Target:</strong> ${esc(params.audit.targetUrl)} | <strong>Standard:</strong> ${esc(params.audit.configSnapshot.standard)}</p>
  <p><strong>Pages Scanned:</strong> ${params.audit.scannedPages.length} | <strong>Skipped:</strong> ${params.audit.skippedPages.length} | <strong>Remediation Verified:</strong> ${verifiedCount}/${params.tasks.length}</p>
  <div class="disclaimer"><strong>Important Disclaimer:</strong> Automated accessibility checks (axe-core, HTML_CodeSniffer via Pa11y) cannot establish complete WCAG compliance. Manual keyboard, screen-reader, and cognitive usability reviews are required.</div>
  <h2>Executive Summary</h2>
  <ul>
    <li>Total finding instances: ${stats.totalInstances} (across ${stats.uniqueRules} unique rules)</li>
    <li>Errors: ${stats.errors} | Warnings: ${stats.warnings} | Notices: ${stats.notices}</li>
    <li>Items flagged for manual review: ${stats.manualReviewCount}</li>
  </ul>
  <h2>Findings by Rule</h2>
  <table><thead><tr><th>Severity</th><th>Rule</th><th>Runner</th><th>Instances</th><th>Summary</th></tr></thead><tbody>${ruleRows}</tbody></table>
  <h2>Technical Findings</h2>
  <table><thead><tr><th>Severity</th><th>Page</th><th>Selector</th><th>Message</th><th>Manual Review</th></tr></thead><tbody>${findingRows}</tbody></table>
</main>
</body>
</html>`;
}
