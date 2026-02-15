/**
 * User-Based Rate Limiter
 * 
 * Implements per-user rate limiting using in-memory storage
 * For production, use Redis for distributed rate limiting
 */

import Logger from './logger';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  message?: string;
}

interface UserRequest {
  count: number;
  resetTime: number;
}

/**
 * User-based rate limiter
 */
export class UserRateLimiter {
  private requests: Map<string, UserRequest> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = {
      message: 'Too many requests. Please try again later.',
      ...config,
    };

    // Cleanup expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Check if user is allowed to make request
   */
  isAllowed(userId: string): boolean {
    const now = Date.now();
    const record = this.requests.get(userId);

    // No previous requests or window expired
    if (!record || now > record.resetTime) {
      this.requests.set(userId, {
        count: 1,
        resetTime: now + this.config.windowMs,
      });
      return true;
    }

    // Within window, check count
    if (record.count < this.config.maxRequests) {
      record.count++;
      return true;
    }

    // Rate limit exceeded
    Logger.warn('User rate limit exceeded', {
      userId,
      count: record.count,
      maxRequests: this.config.maxRequests,
    });
    return false;
  }

  /**
   * Get remaining requests for user
   */
  getRemaining(userId: string): number {
    const now = Date.now();
    const record = this.requests.get(userId);

    if (!record || now > record.resetTime) {
      return this.config.maxRequests;
    }

    return Math.max(0, this.config.maxRequests - record.count);
  }

  /**
   * Get reset time in milliseconds
   */
  getResetTime(userId: string): number {
    const now = Date.now();
    const record = this.requests.get(userId);

    if (!record || now > record.resetTime) {
      return 0;
    }

    return record.resetTime - now;
  }

  /**
   * Reset rate limit for user
   */
  reset(userId: string): void {
    this.requests.delete(userId);
    Logger.info('User rate limit reset', { userId });
  }

  /**
   * Get error message
   */
  getMessage(userId: string): string {
    const resetTime = this.getResetTime(userId);
    const seconds = Math.ceil(resetTime / 1000);

    if (seconds > 0) {
      return `${this.config.message} Please wait ${seconds} seconds.`;
    }

    return this.config.message || 'Rate limit exceeded';
  }

  /**
   * Cleanup expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [userId, record] of this.requests.entries()) {
      if (now > record.resetTime) {
        this.requests.delete(userId);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      Logger.debug('Rate limiter cleanup', { cleaned, total: this.requests.size });
    }
  }

  /**
   * Get stats
   */
  getStats() {
    return {
      activeUsers: this.requests.size,
      maxRequests: this.config.maxRequests,
      windowMs: this.config.windowMs,
    };
  }
}

/**
 * Pre-configured rate limiters
 */

// Application creation: 5 per hour per user
export const applicationCreationLimiter = new UserRateLimiter({
  maxRequests: 5,
  windowMs: 60 * 60 * 1000,
  message: 'You have submitted too many applications.',
});

// Donation: 10 per hour per user
export const donationLimiter = new UserRateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60 * 1000,
  message: 'You have made too many donations.',
});

// File upload: 10 per hour per user
export const fileUploadLimiter = new UserRateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60 * 1000,
  message: 'You have uploaded too many files.',
});

// Search: 60 per minute per user
export const searchLimiter = new UserRateLimiter({
  maxRequests: 60,
  windowMs: 60 * 1000,
  message: 'You are searching too frequently.',
});

// API requests: 100 per minute per user
export const apiRequestLimiter = new UserRateLimiter({
  maxRequests: 100,
  windowMs: 60 * 1000,
  message: 'You are making too many requests.',
});
