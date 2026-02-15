/**
 * CSRF Protection Middleware
 * 
 * Implements Double Submit Cookie pattern for CSRF protection
 * Tokens are stored in httpOnly cookies and validated from headers
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import Logger from '../utils/logger';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Generate a new CSRF token
 */
function generateToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * Hash token for storage
 */
function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Middleware to generate and set CSRF token
 * Should be called on GET requests to provide token to client
 */
export const csrfTokenGenerator = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Check if token already exists in cookie
    let token = req.cookies[CSRF_COOKIE_NAME];

    if (!token) {
      // Generate new token
      token = generateToken();

      // Set httpOnly cookie (cannot be accessed by JavaScript)
      res.cookie(CSRF_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: CSRF_TOKEN_EXPIRY,
        path: '/',
      });

      Logger.debug('CSRF token generated', {
        requestId: req.requestId,
        userId: req.user?.userId,
      });
    }

    // Return token in response body for client to use in headers
    res.locals.csrfToken = token;
    next();
  } catch (error) {
    Logger.error('CSRF token generation failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      requestId: req.requestId,
    });
    next();
  }
};

/**
 * Middleware to validate CSRF token on state-changing requests
 * Validates that token in header matches token in cookie
 */
export const csrfProtection = (req: Request, res: Response, next: NextFunction): void => {
  // Skip CSRF validation for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  try {
    // Get token from cookie
    const cookieToken = req.cookies[CSRF_COOKIE_NAME];

    if (!cookieToken) {
      Logger.warn('CSRF token missing from cookie', {
        method: req.method,
        path: req.path,
        ip: req.ip,
        requestId: req.requestId,
      });

      res.status(403).json({
        error: {
          code: 'CSRF_TOKEN_MISSING',
          message: 'CSRF token is missing. Please refresh the page and try again.',
        },
      });
      return;
    }

    // Get token from header
    const headerToken = req.headers[CSRF_HEADER_NAME] as string;

    if (!headerToken) {
      Logger.warn('CSRF token missing from header', {
        method: req.method,
        path: req.path,
        ip: req.ip,
        requestId: req.requestId,
      });

      res.status(403).json({
        error: {
          code: 'CSRF_TOKEN_MISSING',
          message: 'CSRF token is missing from request header.',
        },
      });
      return;
    }

    // Validate tokens match (constant-time comparison to prevent timing attacks)
    const cookieHash = hashToken(cookieToken);
    const headerHash = hashToken(headerToken);

    if (!constantTimeCompare(cookieHash, headerHash)) {
      Logger.warn('CSRF token validation failed', {
        method: req.method,
        path: req.path,
        ip: req.ip,
        userId: req.user?.userId,
        requestId: req.requestId,
      });

      res.status(403).json({
        error: {
          code: 'CSRF_TOKEN_INVALID',
          message: 'CSRF token validation failed. Please refresh the page and try again.',
        },
      });
      return;
    }

    Logger.debug('CSRF token validated', {
      method: req.method,
      path: req.path,
      userId: req.user?.userId,
      requestId: req.requestId,
    });

    next();
  } catch (error) {
    Logger.error('CSRF validation error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      method: req.method,
      path: req.path,
      requestId: req.requestId,
    });

    res.status(500).json({
      error: {
        code: 'CSRF_VALIDATION_ERROR',
        message: 'An error occurred during CSRF validation.',
      },
    });
  }
};

/**
 * Constant-time string comparison to prevent timing attacks
 */
function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

/**
 * Endpoint to get CSRF token
 * GET /api/csrf-token
 */
export async function getCsrfToken(req: Request, res: Response): Promise<void> {
  try {
    // Generate token if not exists
    let token = req.cookies[CSRF_COOKIE_NAME];

    if (!token) {
      token = generateToken();

      res.cookie(CSRF_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: CSRF_TOKEN_EXPIRY,
        path: '/',
      });
    }

    Logger.info('CSRF token requested', {
      userId: req.user?.userId,
      ip: req.ip,
      requestId: req.requestId,
    });

    res.json({
      csrfToken: token,
      expiresIn: CSRF_TOKEN_EXPIRY,
    });
  } catch (error) {
    Logger.error('Failed to get CSRF token', {
      error: error instanceof Error ? error.message : 'Unknown error',
      requestId: req.requestId,
    });

    res.status(500).json({
      error: {
        code: 'CSRF_TOKEN_ERROR',
        message: 'Failed to generate CSRF token.',
      },
    });
  }
}
