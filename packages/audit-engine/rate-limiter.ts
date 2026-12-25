// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

export class TokenBucketLimiter {
  private readonly buckets = new Map<string, { tokens: number; updatedAt: number }>();
  private readonly capacity: number;
  private readonly refillPerSec: number;

  constructor(capacity: number, refillPerSec: number) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
  }

  allow(key: string, nowMs = Date.now()): boolean {
    const existing = this.buckets.get(key) ?? { tokens: this.capacity, updatedAt: nowMs };
    const elapsedSec = Math.max(0, (nowMs - existing.updatedAt) / 1000);
    const refilled = Math.min(this.capacity, existing.tokens + elapsedSec * this.refillPerSec);
    if (refilled < 1) {
      this.buckets.set(key, { tokens: refilled, updatedAt: nowMs });
      return false;
    }
    this.buckets.set(key, { tokens: refilled - 1, updatedAt: nowMs });
    return true;
  }
}
