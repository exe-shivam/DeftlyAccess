// SPDX-License-Identifier: LGPL-3.0-only
// Copyright 2026 Deftly Solutions

export type JobState = 'queued' | 'running' | 'completed' | 'failed' | 'timed_out';

export interface JobRecord<T = unknown> {
  id: string;
  state: JobState;
  attempts: number;
  maxAttempts: number;
  result?: T;
  error?: string;
}

export class BoundedJobQueue {
  private readonly jobs = new Map<string, JobRecord>();
  private readonly concurrency: number;
  private active = 0;
  private readonly pending: Array<() => void> = [];

  constructor(concurrency = 2) {
    this.concurrency = Math.max(1, concurrency);
  }

  get(id: string): JobRecord | undefined {
    return this.jobs.get(id);
  }

  async enqueue<T>(id: string, fn: () => Promise<T>, opts: { timeoutMs?: number; maxAttempts?: number } = {}): Promise<JobRecord<T>> {
    const maxAttempts = opts.maxAttempts ?? 1;
    const timeoutMs = opts.timeoutMs ?? 30_000;
    const record: JobRecord<T> = { id, state: 'queued', attempts: 0, maxAttempts };
    this.jobs.set(id, record);

    const run = async (): Promise<JobRecord<T>> => {
      if (this.active >= this.concurrency) {
        await new Promise<void>((resolve) => this.pending.push(resolve));
      }
      this.active += 1;
      record.state = 'running';

      try {
        while (record.attempts < maxAttempts) {
          record.attempts += 1;
          try {
            const res = await withTimeout(fn(), timeoutMs);
            record.state = 'completed';
            record.result = res;
            return record;
          } catch (err) {
            const msg = (err as Error).message;
            record.error = msg;
            if (msg === 'job timed out') {
              record.state = 'timed_out';
              if (record.attempts >= maxAttempts) return record;
            } else if (record.attempts >= maxAttempts) {
              record.state = 'failed';
              return record;
            }
          }
        }
        return record;
      } finally {
        this.active -= 1;
        const next = this.pending.shift();
        if (next) next();
      }
    };

    return run();
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('job timed out')), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}
