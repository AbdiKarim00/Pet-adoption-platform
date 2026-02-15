import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { SanitizationUtils } from '../utils/sanitization';
import logger from '../utils/logger';

/**
 * Middleware to check validation results from express-validator
 */
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logger.warn('Validation failed', {
      requestId: req.requestId,
      path: req.path,
      errors: errors.array(),
      userId: req.user?.userId,
    });

    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        details: errors.array().map(err => ({
          field: err.type === 'field' ? err.path : 'unknown',
          message: err.msg,
        })),
        requestId: req.requestId,
      },
    });
    return;
  }

  next();
};

/**
 * Middleware to sanitize request body
 * Applies sanitization rules based on field types
 */
export const sanitizeBody = (options: {
  allowHtml?: string[];
  emails?: string[];
  phones?: string[];
  urls?: string[];
  maxLengths?: Record<string, number>;
} = {}) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      // Sanitize all string fields
      req.body = SanitizationUtils.sanitizeObject(req.body, {
        allowHtml: options.allowHtml,
        emails: options.emails,
        phones: options.phones,
        urls: options.urls,
      });

      // Apply length limits
      if (options.maxLengths) {
        for (const [field, maxLength] of Object.entries(options.maxLengths)) {
          if (req.body[field] && typeof req.body[field] === 'string') {
            req.body[field] = SanitizationUtils.truncate(req.body[field], maxLength);
          }
        }
      }

      logger.debug('Request body sanitized', {
        requestId: req.requestId,
        fields: Object.keys(req.body),
        userId: req.user?.userId,
      });
    }

    next();
  };
};

/**
 * Middleware to sanitize query parameters
 */
export const sanitizeQuery = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.query && typeof req.query === 'object') {
    for (const key in req.query) {
      const value = req.query[key];
      if (typeof value === 'string') {
        req.query[key] = SanitizationUtils.sanitizePlainText(value);
      }
    }

    logger.debug('Query parameters sanitized', {
      requestId: req.requestId,
      params: Object.keys(req.query),
    });
  }

  next();
};

/**
 * Middleware to sanitize URL parameters
 */
export const sanitizeParams = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.params && typeof req.params === 'object') {
    for (const key in req.params) {
      const value = req.params[key];
      if (typeof value === 'string') {
        req.params[key] = SanitizationUtils.sanitizePlainText(value);
      }
    }

    logger.debug('URL parameters sanitized', {
      requestId: req.requestId,
      params: Object.keys(req.params),
    });
  }

  next();
};

/**
 * Combined sanitization middleware for all input sources
 */
export const sanitizeAll = (options: {
  allowHtml?: string[];
  emails?: string[];
  phones?: string[];
  urls?: string[];
  maxLengths?: Record<string, number>;
} = {}) => {
  return [
    sanitizeBody(options),
    sanitizeQuery,
    sanitizeParams,
  ];
};
