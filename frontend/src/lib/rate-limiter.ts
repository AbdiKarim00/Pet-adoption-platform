/**
 * Client-Side Rate Limiter
 * 
 * Prevents abuse by limiting the number of requests a user can make
 * within a specific time window. Provides protection against:
 * - Brute force attacks
 * - API abuse
 * - Accidental rapid submissions
 * - Resource exhaustion
 */

import { logger } from './logger';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  message?: string;
}

interface RequestRecord {
  count: number;
  resetTime: number;
}

/**
 * Rate Limiter Class
 * Implements token bucket algorithm for rate limiting
 */
export class RateLimiter {
  private requests: Map<string, RequestRecord> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = {
      message: 'Too many requests. Please try again later.',
      ...config,
    };
  }

  /**
   * Check if request is allowed
   * 
   * @param key - Unique identifier for the rate limit (e.g., endpoint, user ID)
   * @returns True if request is allowed, false if rate limited
   */
  public isAllowed(key: string): boolean {
    const now = Date.now();
    const record = this.requests.get(key);

    // No previous requests or window expired
    if (!record || now > record.resetTime) {
      this.requests.set(key, {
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
    logger.warn('Rate limit exceeded', {
      key,
      count: record.count,
      maxRequests: this.config.maxRequests,
      resetTime: new Date(record.resetTime).toISOString(),
    });
    return false;
  }

  /**
   * Get remaining requests in current window
   * 
   * @param key - Unique identifier for the rate limit
   * @returns Number of remaining requests
   */
  public getRemaining(key: string): number {
    const now = Date.now();
    const record = this.requests.get(key);

    if (!record || now > record.resetTime) {
      return this.config.maxRequests;
    }

    return Math.max(0, this.config.maxRequests - record.count);
  }

  /**
   * Get time until rate limit resets (in milliseconds)
   * 
   * @param key - Unique identifier for the rate limit
   * @returns Milliseconds until reset, or 0 if not rate limited
   */
  public getResetTime(key: string): number {
    const now = Date.now();
    const record = this.requests.get(key);

    if (!record || now > record.resetTime) {
      return 0;
    }

    return record.resetTime - now;
  }

  /**
   * Reset rate limit for a specific key
   * 
   * @param key - Unique identifier for the rate limit
   */
  public reset(key: string): void {
    this.requests.delete(key);
    logger.info('Rate limit reset', { key });
  }

  /**
   * Clear all rate limit records
   */
  public clearAll(): void {
    this.requests.clear();
    logger.info('All rate limits cleared');
  }

  /**
   * Get rate limit message
   * 
   * @param key - Unique identifier for the rate limit
   * @returns User-friendly error message
   */
  public getMessage(key: string): string {
    const resetTime = this.getResetTime(key);
    const seconds = Math.ceil(resetTime / 1000);
    
    if (seconds > 0) {
      return `${this.config.message} Please wait ${seconds} seconds.`;
    }
    
    return this.config.message || 'Rate limit exceeded';
  }
}

/**
 * Global rate limiters for common operations
 */

// Login attempts: 5 per 15 minutes
export const loginRateLimiter = new RateLimiter({
  maxRequests: 5,
  windowMs: 15 * 60 * 1000,
  message: 'Too many login attempts.',
});

// Registration: 3 per hour
export const registrationRateLimiter = new RateLimiter({
  maxRequests: 3,
  windowMs: 60 * 60 * 1000,
  message: 'Too many registration attempts.',
});

// Password reset: 3 per hour
export const passwordResetRateLimiter = new RateLimiter({
  maxRequests: 3,
  windowMs: 60 * 60 * 1000,
  message: 'Too many password reset requests.',
});

// Form submissions: 10 per minute
export const formSubmissionRateLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 60 * 1000,
  message: 'You are submitting forms too quickly.',
});

// API requests: 60 per minute
export const apiRequestRateLimiter = new RateLimiter({
  maxRequests: 60,
  windowMs: 60 * 1000,
  message: 'Too many API requests.',
});

// Search queries: 30 per minute
export const searchRateLimiter = new RateLimiter({
  maxRequests: 30,
  windowMs: 60 * 1000,
  message: 'Too many search requests.',
});

// File uploads: 5 per 5 minutes
export const fileUploadRateLimiter = new RateLimiter({
  maxRequests: 5,
  windowMs: 5 * 60 * 1000,
  message: 'Too many file uploads.',
});

/**
 * Debounce function for rate limiting user actions
 * 
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for rate limiting user actions
 * 
 * @param func - Function to throttle
 * @param limit - Minimum time between calls in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Rate limit decorator for async functions
 * 
 * @param rateLimiter - Rate limiter instance
 * @param getKey - Function to generate rate limit key
 * @returns Decorator function
 */
export function withRateLimit<T extends (...args: unknown[]) => Promise<unknown>>(
  rateLimiter: RateLimiter,
  getKey: (...args: Parameters<T>) => string
) {
  return function (
    _target: unknown,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: Parameters<T>) {
      const key = getKey(...args);

      if (!rateLimiter.isAllowed(key)) {
        const message = rateLimiter.getMessage(key);
        logger.warn('Rate limit blocked method call', {
          method: propertyKey,
          key,
        });
        throw new Error(message);
      }

      return originalMethod.apply(this, args);
    };

    return descriptor;
  };
}

/**
 * Check if user is rate limited for a specific action
 * 
 * @param rateLimiter - Rate limiter instance
 * @param key - Unique identifier
 * @returns Object with isAllowed, remaining, resetTime, and message
 */
export function checkRateLimit(rateLimiter: RateLimiter, key: string) {
  const isAllowed = rateLimiter.isAllowed(key);
  const remaining = rateLimiter.getRemaining(key);
  const resetTime = rateLimiter.getResetTime(key);
  const message = isAllowed ? null : rateLimiter.getMessage(key);

  return {
    isAllowed,
    remaining,
    resetTime,
    message,
  };
}
