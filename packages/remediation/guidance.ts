// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

import type { NormalizedFinding } from '../shared/types.ts';

export interface RemediationGuidance {
  suggestedFix: string;
  evidenceSufficient: boolean;
}

export function suggestRemediation(finding: NormalizedFinding): RemediationGuidance {
  const code = finding.ruleCode.toLowerCase();
  const msg = finding.message.toLowerCase();

  if (code.includes('image-alt') || (msg.includes('img') && msg.includes('alt'))) {
    return {
      suggestedFix: 'Add a concise, descriptive alt attribute for informative images, or alt="" for decorative images.',
      evidenceSufficient: true,
    };
  }
  if (code.includes('color-contrast') || msg.includes('contrast')) {
    return {
      suggestedFix: 'Adjust foreground/background colors to meet at least 4.5:1 contrast for normal text (3:1 for large text). Verify visually against computed styles.',
      evidenceSufficient: true,
    };
  }
  if (code.includes('label') || msg.includes('form') && msg.includes('label')) {
    return {
      suggestedFix: 'Associate an explicit <label for="..."> element or appropriate aria-label/aria-labelledby with the form control.',
      evidenceSufficient: true,
    };
  }
  if (code.includes('html-has-lang') || code.includes('3_1_1')) {
    return {
      suggestedFix: 'Add a valid BCP 47 lang attribute (e.g., lang="en") to the root <html> element.',
      evidenceSufficient: true,
    };
  }
  return {
    suggestedFix: 'Automated finding evidence is insufficient to prescribe a safe code fix. Inspect the DOM selector, surrounding context, and WCAG criterion manually.',
    evidenceSufficient: false,
  };
}
