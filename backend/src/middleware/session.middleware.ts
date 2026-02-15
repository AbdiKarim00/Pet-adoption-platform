/**
 * Session Validation Middleware
 * 
 * Validates user sessions with:
 * - IP address validation
 * - Device fingerprint validation
 * - Suspicious activity detection
 * - Session activity tracking
 */

import { Request, Response, NextFunction } from 'express';
import { SessionManager } from '../utils/sessionManager';
import Logger from '../utils/logger';

// Extend Express Request to include session
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      sessionId?: string;
    }
  }
}

/**
 * Middleware to validate session
 * Should be used after authenticate middleware
 */
export const validateSession = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get session ID from header or cookie
    const sessionId = req.headers['x-session-id'] as string || req.cookies?.sessionId;

    if (!sessionId) {
      // No session ID provided, create new session
      if (req.user) {
        const session = await SessionManager.createSession(req.user.userId, req);
        req.sessionId = session.id;
        res.setHeader('x-session-id', session.id);
      }
      return next();
    }

    // Validate existing session
    const validation = await SessionManager.validateSession(sessionId, req, {
      allowIpChange: true, // Allow IP changes for mobile users
      allowDeviceChange: false, // Strict device validation
    });

    if (!validation.valid) {
      Logger.warn('Session validation failed', {
        sessionId,
        userId: req.user?.userId,
        reason: validation.reason,
      });

      // Check for suspicious activity
      if (req.user) {
        const suspicious = await SessionManager.detectSuspiciousActivity(req.user.userId, req);
        if (suspicious.suspicious) {
          Logger.warn('Suspicious activity detected', {
            userId: req.user.userId,
            reason: suspicious.reason,
          });

          // Optionally: Require re-authentication or MFA
          // For now, just log and allow (can be made stricter)
        }
      }

      // Continue anyway but mark session as invalid
      req.sessionId = undefined;
      return next();
    }

    // Session is valid, update activity
    req.sessionId = sessionId;
    await SessionManager.updateSessionActivity(sessionId);
    res.setHeader('x-session-id', sessionId);

    next();
  } catch (error: any) {
    Logger.error('Session validation error', {
      error: error.message,
      userId: req.user?.userId,
    });
    // Continue on error (don't block request)
    next();
  }
};

/**
 * Middleware to require valid session
 * Stricter than validateSession - will reject if session is invalid
 */
export const requireValidSession = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sessionId = req.headers['x-session-id'] as string || req.cookies?.sessionId;

    if (!sessionId) {
      res.status(401).json({
        error: {
          code: 'SESSION_REQUIRED',
          message: 'Valid session required',
        },
      });
      return;
    }

    // Validate session with strict settings
    const validation = await SessionManager.validateSession(sessionId, req, {
      allowIpChange: false, // No IP changes
      allowDeviceChange: false, // No device changes
    });

    if (!validation.valid) {
      Logger.warn('Session validation failed (strict)', {
        sessionId,
        userId: req.user?.userId,
        reason: validation.reason,
      });

      res.status(401).json({
        error: {
          code: 'SESSION_INVALID',
          message: validation.reason || 'Session is invalid',
        },
      });
      return;
    }

    // Session is valid
    req.sessionId = sessionId;
    await SessionManager.updateSessionActivity(sessionId);
    res.setHeader('x-session-id', sessionId);

    next();
  } catch (error: any) {
    Logger.error('Session validation error', {
      error: error.message,
      userId: req.user?.userId,
    });

    res.status(500).json({
      error: {
        code: 'SESSION_ERROR',
        message: 'Session validation error',
      },
    });
  }
};

/**
 * Middleware to detect and log suspicious activity
 */
export const detectSuspiciousActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next();
    }

    const suspicious = await SessionManager.detectSuspiciousActivity(req.user.userId, req);

    if (suspicious.suspicious) {
      Logger.warn('Suspicious activity detected', {
        userId: req.user.userId,
        reason: suspicious.reason,
        ip: SessionManager.getClientIp(req),
      });

      // Add header to indicate suspicious activity
      res.setHeader('x-suspicious-activity', 'true');
      res.setHeader('x-suspicious-reason', suspicious.reason || 'Unknown');

      // Optionally: Require additional verification
      // For now, just log and allow
    }

    next();
  } catch (error: any) {
    Logger.error('Suspicious activity detection error', {
      error: error.message,
      userId: req.user?.userId,
    });
    next();
  }
};
