// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

function escapeHtml(value: string): string {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Accessible, semantic HTML shell for the DeftlyAccess workspace (high contrast, skip link, keyboard focus). */
export function renderDashboardHtml(agencyName = 'Deftly Solutions'): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DeftlyAccess — Accessibility Workspace (${escapeHtml(agencyName)})</title>
<style>
  :root { --bg: #0f172a; --surface: #1e293b; --text: #f8fafc; --muted: #cbd5e1; --accent: #38bdf8; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
  a.skip { position: absolute; left: -9999px; top: 0; background: var(--accent); color: #0f172a; padding: 0.75rem 1rem; font-weight: 700; }
  a.skip:focus { left: 0.5rem; top: 0.5rem; outline: 3px solid #facc15; }
  header, main, footer { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
  nav a { color: var(--accent); margin-right: 1rem; }
  nav a:focus, button:focus { outline: 3px solid #facc15; outline-offset: 2px; }
  .card { background: var(--surface); border: 1px solid #334155; border-radius: 0.5rem; padding: 1.25rem; margin-bottom: 1rem; }
  .grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); }
</style>
</head>
<body>
<a class="skip" href="#main-content">Skip to main content</a>
<header>
  <h1>DeftlyAccess</h1>
  <p>Agency accessibility auditing &amp; remediation workspace by <strong>${escapeHtml(agencyName)}</strong> (powered by Pa11y, LGPL-3.0-only).</p>
  <nav aria-label="Primary navigation">
    <a href="#projects">Projects</a>
    <a href="#audits">Audits</a>
    <a href="#remediation">Remediation</a>
    <a href="/health">Health</a>
  </nav>
</header>
<main id="main-content">
  <section id="projects" class="card" aria-labelledby="projects-heading">
    <h2 id="projects-heading">Authorized Projects &amp; Tenant Isolation</h2>
    <p>Create client projects via <code>POST /api/projects</code> with strict domain allowlists and reproducible WCAG 2.0/2.1 audit configurations.</p>
  </section>
  <div class="grid">
    <section id="audits" class="card" aria-labelledby="audits-heading">
      <h2 id="audits-heading">Controlled Audits</h2>
      <p>Supports <code>axe</code> and <code>htmlcs</code> runners with SSRF protection, DNS checks, redirect validation, and page/duration limits.</p>
    </section>
    <section id="remediation" class="card" aria-labelledby="remediation-heading">
      <h2 id="remediation-heading">Remediation &amp; Reports</h2>
      <p>Track finding status, baseline diffs, regressions, and export XSS-safe HTML/CSV reports with mandatory manual-review disclaimers.</p>
    </section>
  </div>
</main>
<footer>
  <p>Automated checks never establish complete WCAG compliance. Manual keyboard and screen-reader testing are required.</p>
</footer>
</body>
</html>`;
}
