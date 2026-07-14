import { NextRequest } from 'next/server';

// Rate limit configurations for different endpoints
export const RATE_LIMITS = {
  TIME_SLOTS: {
    limit: 30,
    windowMs: 60000, // 1 minute
  },
  BOOKING: {
    limit: 5,
    windowMs: 60000, // 1 minute
  },
  GENERAL: {
    limit: 100,
    windowMs: 60000, // 1 minute
  },
} as const;

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

class RateLimiter {
  private store: Map<string, RateLimitEntry>;

  constructor() {
    this.store = new Map();
    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  check(key: string, limit: number, windowMs: number): RateLimitResult {
    const now = Date.now();
    const entry = this.store.get(key);

    // If no entry exists or the window has expired, create a new one
    if (!entry || now > entry.resetTime) {
      const resetTime = now + windowMs;
      this.store.set(key, { count: 1, resetTime });
      return {
        success: true,
        limit,
        remaining: limit - 1,
        reset: resetTime,
      };
    }

    // Check if limit is exceeded
    if (entry.count >= limit) {
      return {
        success: false,
        limit,
        remaining: 0,
        reset: entry.resetTime,
      };
    }

    // Increment count
    entry.count++;
    this.store.set(key, entry);

    return {
      success: true,
      limit,
      remaining: limit - entry.count,
      reset: entry.resetTime,
    };
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key);
      }
    }
  }

  reset(key: string) {
    this.store.delete(key);
  }

  resetAll() {
    this.store.clear();
  }
}

// Singleton instance
const rateLimiter = new RateLimiter();

export default rateLimiter;

// Helper to extract client identifier from request
export function getClientIdentifier(request: NextRequest): string {
  // Try to get IP from various headers (for proxy/load balancer scenarios)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const cfConnectingIp = request.headers.get('cf-connecting-ip');

  const ip = cfConnectingIp || forwarded?.split(',')[0] || realIp || 'unknown';

  // In development, include a timestamp component to avoid issues
  if (process.env.NODE_ENV === 'development' && ip === 'unknown') {
    return `dev-${Math.floor(Date.now() / 10000)}`;
  }

  return ip;
}
