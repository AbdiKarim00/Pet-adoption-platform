import { Request, Response, NextFunction } from 'express';
import Logger from '../utils/logger';
import {
  ValidationError,
  DatabaseError,
} from '../utils/errors';

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    requestId?: string;
  };
}

/**
 * Centralized error handling middleware
 * Must be the last middleware in the chain
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log error with full context
  Logger.error('Request error', {
    requestId: req.requestId,
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.userId,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  // Build error response
  const errorResponse: ErrorResponse = {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      requestId: req.requestId,
    },
  };

  let statusCode = 500;

  // Handle known error types
  if (err instanceof ValidationError) {
    statusCode = 400;
    errorResponse.error.code = 'VALIDATION_ERROR';
    errorResponse.error.message = err.message;
  } else if (err instanceof DatabaseError) {
    statusCode = 500;
    errorResponse.error.code = 'DATABASE_ERROR';
    errorResponse.error.message = 'A database error occurred';
    // Don't expose database details to client in production
    if (process.env.NODE_ENV === 'development') {
      errorResponse.error.details = { originalError: err.message };
    }
  } else if (err.name === 'MulterError') {
    // Handle file upload errors
    statusCode = 400;
    errorResponse.error.code = 'FILE_UPLOAD_ERROR';
    errorResponse.error.message = 'File upload failed';
    errorResponse.error.details = { reason: err.message };
  } else if (err.name === 'UnauthorizedError') {
    // JWT authentication errors
    statusCode = 401;
    errorResponse.error.code = 'UNAUTHORIZED';
    errorResponse.error.message = 'Authentication failed';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorResponse.error.code = 'INVALID_TOKEN';
    errorResponse.error.message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    errorResponse.error.code = 'TOKEN_EXPIRED';
    errorResponse.error.message = 'Authentication token has expired';
  } else if (err.name === 'SyntaxError' && 'body' in err) {
    // JSON parsing errors
    statusCode = 400;
    errorResponse.error.code = 'INVALID_JSON';
    errorResponse.error.message = 'Invalid JSON in request body';
  }

  // In development, include stack trace and more details
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.details = {
      ...errorResponse.error.details,
      stack: err.stack,
      name: err.name,
    };
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};

/**
 * Handle 404 errors for routes that don't exist
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  Logger.warn('Route not found', {
    requestId: req.requestId,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
      path: req.path,
      requestId: req.requestId,
    },
  });
};

/**
 * Async error wrapper for route handlers
 * Catches async errors and passes them to error handler
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
