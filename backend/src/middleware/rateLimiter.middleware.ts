import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import Logger from '../utils/logger';
import {
  applicationCreationLimiter,
  donationLimiter,
  fileUploadLimiter,
  searchLimiter,
  apiRequestLimiter,
} from '../utils/userRateLimiter';

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this IP, please try again later',
    },
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    Logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later',
      },
    });
  },
});

/**
 * Strict rate limiter for authentication endpoints
 * 5 requests per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts, please try again later',
    },
  },
  skipSuccessfulRequests: true, // Don't count successful requests
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    Logger.warn('Auth rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many authentication attempts, please try again in 15 minutes',
      },
    });
  },
});

/**
 * Rate limiter for password reset endpoints
 * 3 requests per hour per IP
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 requests per hour
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many password reset attempts, please try again later',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    Logger.warn('Password reset rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many password reset requests, please try again in 1 hour',
      },
    });
  },
});

/**
 * Rate limiter for email verification endpoints
 * 10 requests per hour per IP
 */
export const emailVerificationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 requests per hour
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many verification attempts, please try again later',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    Logger.warn('Email verification rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many verification requests, please try again in 1 hour',
      },
    });
  },
});

/**
 * Rate limiter for file upload endpoints
 * 20 requests per hour per IP
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 uploads per hour
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many upload attempts, please try again later',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    Logger.warn('Upload rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many upload requests, please try again in 1 hour',
      },
    });
  },
});


/**
 * User-based rate limiter middleware factory
 * Creates middleware that checks per-user rate limits
 */
function createUserRateLimiterMiddleware(limiter: any) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userId = req.user?.userId;

    if (!userId) {
      Logger.warn('User rate limiter called without userId', {
        path: req.path,
        method: req.method,
        ip: req.ip,
      });
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    if (!limiter.isAllowed(userId)) {
      const resetTime = limiter.getResetTime(userId);
      Logger.warn('User rate limit exceeded', {
        userId,
        path: req.path,
        method: req.method,
        resetTime,
      });

      res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: limiter.getMessage(userId),
        },
      });
      return;
    }

    next();
  };
}

/**
 * User-based rate limiters
 */
export const userApplicationCreationLimiter = createUserRateLimiterMiddleware(
  applicationCreationLimiter
);

export const userDonationLimiter = createUserRateLimiterMiddleware(
  donationLimiter
);

export const userFileUploadLimiter = createUserRateLimiterMiddleware(
  fileUploadLimiter
);

export const userSearchLimiter = createUserRateLimiterMiddleware(
  searchLimiter
);

export const userApiRequestLimiter = createUserRateLimiterMiddleware(
  apiRequestLimiter
);
