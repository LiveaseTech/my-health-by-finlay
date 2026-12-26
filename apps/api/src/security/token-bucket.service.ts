import { Injectable } from '@nestjs/common';

export interface TokenBucketConsumeResult {
  allowed: boolean;
  remainingTokens: number;
  retryAfterSeconds: number;
  requiresChallenge: boolean;
  consecutiveFailures: number;
}

export interface TokenBucketState {
  tokens: number;
  lastRefillMs: number;
  consecutiveFailures: number;
}

/**
 * Storage abstraction so multi-instance production deployments can swap in
 * a shared Redis-backed store without changing rate-limiting callers.
 */
export interface TokenBucketStore {
  get(key: string): Promise<TokenBucketState | null>;
  set(key: string, state: TokenBucketState, ttlSeconds: number): Promise<void>;
  delete(key: string): Promise<void>;
}

/**
 * Single-process development store. Multi-instance production MUST provide a
 * shared distributed store (e.g. Redis) via TOKEN_BUCKET_STORE.
 */
export class InMemoryTokenBucketStore implements TokenBucketStore {
  private readonly buckets = new Map<string, TokenBucketState>();

  async get(key: string): Promise<TokenBucketState | null> {
    return this.buckets.get(key) ?? null;
  }

  async set(key: string, state: TokenBucketState): Promise<void> {
    this.buckets.set(key, state);
  }

  async delete(key: string): Promise<void> {
    this.buckets.delete(key);
  }
}

export const TOKEN_BUCKET_DEFAULTS = {
  capacity: 5,
  refillTokensPerMinute: 1,
  challengeAfterFailures: 3,
  maxBackoffSeconds: 60,
  ttlSeconds: 3600,
} as const;

@Injectable()
export class TokenBucketService {
  private readonly store: TokenBucketStore = new InMemoryTokenBucketStore();

  private normalizeKey(scope: string, accountKey: string): string {
    return `${scope}:${accountKey.trim().toLowerCase()}`;
  }

  /**
   * Accounts for distributed/rotating-IP attempts by keying on account/identity
   * rather than IP alone, and uses progressive backoff instead of hard-locking.
   */
  async consume(
    scope: string,
    accountKey: string,
    nowMs: number = Date.now(),
  ): Promise<TokenBucketConsumeResult> {
    const key = this.normalizeKey(scope, accountKey);
    const existing = await this.store.get(key);
    const cap = TOKEN_BUCKET_DEFAULTS.capacity;
    const refillPerMs = TOKEN_BUCKET_DEFAULTS.refillTokensPerMinute / 60_000;

    let tokens: number = cap;
    let lastRefillMs = nowMs;
    let consecutiveFailures = 0;

    if (existing) {
      const elapsed = Math.max(0, nowMs - existing.lastRefillMs);
      tokens = Math.min(cap, existing.tokens + elapsed * refillPerMs);
      lastRefillMs = nowMs;
      consecutiveFailures = existing.consecutiveFailures;
    }

    if (tokens >= 1) {
      const nextTokens = tokens - 1;
      await this.store.set(
        key,
        { tokens: nextTokens, lastRefillMs, consecutiveFailures },
        TOKEN_BUCKET_DEFAULTS.ttlSeconds,
      );
      return {
        allowed: true,
        remainingTokens: Math.floor(nextTokens),
        retryAfterSeconds: 0,
        requiresChallenge:
          consecutiveFailures >= TOKEN_BUCKET_DEFAULTS.challengeAfterFailures,
        consecutiveFailures,
      };
    }

    const msUntilOneToken = (1 - tokens) / refillPerMs;
    const backoffSeconds = Math.min(
      TOKEN_BUCKET_DEFAULTS.maxBackoffSeconds,
      Math.max(1, Math.pow(2, Math.min(consecutiveFailures, 6))),
    );
    const retryAfterSeconds = Math.max(
      backoffSeconds,
      Math.ceil(msUntilOneToken / 1000),
    );

    await this.store.set(
      key,
      { tokens, lastRefillMs, consecutiveFailures },
      TOKEN_BUCKET_DEFAULTS.ttlSeconds,
    );

    return {
      allowed: false,
      remainingTokens: 0,
      retryAfterSeconds,
      requiresChallenge:
        consecutiveFailures >= TOKEN_BUCKET_DEFAULTS.challengeAfterFailures,
      consecutiveFailures,
    };
  }

  async recordFailure(
    scope: string,
    accountKey: string,
    nowMs: number = Date.now(),
  ): Promise<number> {
    const key = this.normalizeKey(scope, accountKey);
    const existing = await this.store.get(key);
    const nextFailures = (existing?.consecutiveFailures ?? 0) + 1;
    await this.store.set(
      key,
      {
        tokens: existing?.tokens ?? TOKEN_BUCKET_DEFAULTS.capacity,
        lastRefillMs: existing?.lastRefillMs ?? nowMs,
        consecutiveFailures: nextFailures,
      },
      TOKEN_BUCKET_DEFAULTS.ttlSeconds,
    );
    return nextFailures;
  }

  async reset(scope: string, accountKey: string): Promise<void> {
    await this.store.delete(this.normalizeKey(scope, accountKey));
  }
}
