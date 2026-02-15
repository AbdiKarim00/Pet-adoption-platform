import { Request, Response, NextFunction } from 'express';
import { JWTUtils, JWTPayload } from '../utils/jwt';
import { UserRole } from '../types/user';
import config from '../config';

// Extend Express Request to include user
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Middleware to authenticate requests using JWT
 * Checks for valid access token and verifies it's not blacklisted
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Missing or invalid authorization header',
        },
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify token is valid and is an access token
    const payload = JWTUtils.verifyToken(token, 'access');

    if (!payload) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired token',
        },
      });
      return;
    }

    // Check if token is blacklisted
    const isBlacklisted = await JWTUtils.isTokenBlacklisted(token);
    if (isBlacklisted) {
      res.status(401).json({
        error: {
          code: 'TOKEN_REVOKED',
          message: 'Token has been revoked',
        },
      });
      return;
    }

    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication failed',
      },
    });
  }
};

/**
 * Middleware to authorize requests based on user roles
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
          details: {
            required: allowedRoles,
            current: req.user.role,
          },
        },
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to require specific roles (alias for authorize)
 */
export const requireRole = (allowedRoles: UserRole[]) => {
  return authorize(...allowedRoles);
};

/**
 * Middleware to optionally authenticate requests
 * If a valid token is provided, sets req.user
 * If no token or invalid token, continues without setting req.user
 */
export const optionalAuthenticate = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No auth header, continue without user
      next();
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const payload = JWTUtils.verifyToken(token, 'access');

    if (payload) {
      // Check if token is blacklisted
      const isBlacklisted = await JWTUtils.isTokenBlacklisted(token);
      if (!isBlacklisted) {
        req.user = payload;
      }
    }

    next();
  } catch (error) {
    // Invalid token, continue without user
    next();
  }
};

/**
 * Middleware to require Admin API Key for system-to-system calls
 */
export const requireAdminApiKey = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = req.headers['x-admin-api-key'];

  if (!apiKey || apiKey !== config.security.adminApiKey) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid or missing API key',
      },
    });
    return;
  }

  next();
};
