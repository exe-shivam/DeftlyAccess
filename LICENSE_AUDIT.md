# License Audit — DeftlyAccess

- **Upstream License:** `LGPL-3.0-only` (preserved verbatim in `LICENSE`).
- **DeftlyAccess New Modules (`packages/`, `apps/`, `tests/deftlyaccess/`):** Marked `// SPDX-License-Identifier: LGPL-3.0-only` and `// Copyright 2026 Deftly Solutions` so linking and redistribution remain fully compatible with LGPL-3.0-only obligations.
- **Modified Upstream Files:** `README.md` only (DeftlyAccess header prepended; original Pa11y README preserved verbatim below). Zero upstream `lib/` or `bin/` source files were modified or stripped of copyright notices.
- **Core Upstream Dependency Families (`package.json`):**
  - `@pa11y/html_codesniffer` (BSD-3-Clause)
  - `axe-core` (MPL-2.0)
  - `puppeteer` (Apache-2.0)
  - `bfj`, `commander`, `envinfo`, `mustache`, `node.extend`, `semver` (MIT / ISC)
- **Distribution Note:** Because `pa11y` is licensed `LGPL-3.0-only`, obtain formal legal review before distributing any proprietary/closed-source derivative or bundled binary.
