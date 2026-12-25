// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

export interface PdfPrintMetadata {
  format: 'A4' | 'Letter';
  printBackground: boolean;
  marginMm: { top: number; right: number; bottom: number; left: number };
  requiresChromiumRuntime: true;
}

export function buildPdfPrintMetadata(format: 'A4' | 'Letter' = 'A4'): PdfPrintMetadata {
  return {
    format,
    printBackground: true,
    marginMm: { top: 16, right: 14, bottom: 16, left: 14 },
    requiresChromiumRuntime: true,
  };
}
