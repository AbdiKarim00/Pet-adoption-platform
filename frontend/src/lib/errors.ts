/**
 * Custom Error Classes
 * 
 * Provides structured error types for better error handling
 * and user-friendly error messages.
 */

/**
 * Base Application Error
 */
export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    code: string = 'APP_ERROR',
    statusCode: number = 500,
    isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * API Error - for backend API failures
 */
export class ApiError extends AppError {
  public readonly endpoint: string;

  constructor(
    message: string,
    endpoint: string,
    code: string = 'API_ERROR',
    statusCode: number = 500
  ) {
    super(message, code, statusCode);
    this.endpoint = endpoint;
  }
}

/**
 * Authentication Error
 */
export class AuthError extends AppError {
  constructor(message: string = 'Authentication failed', code: string = 'AUTH_ERROR') {
    super(message, code, 401);
  }
}

/**
 * Authorization Error
 */
export class AuthorizationError extends AppError {
  constructor(message: string = 'You do not have permission to perform this action') {
    super(message, 'AUTHORIZATION_ERROR', 403);
  }
}

/**
 * Validation Error
 */
export class ValidationError extends AppError {
  public readonly fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message, 'VALIDATION_ERROR', 400);
    this.fields = fields;
  }
}

/**
 * Network Error
 */
export class NetworkError extends AppError {
  constructor(message: string = 'Network request failed') {
    super(message, 'NETWORK_ERROR', 0);
  }
}

/**
 * Not Found Error
 */
export class NotFoundError extends AppError {
  public readonly resource: string;

  constructor(resource: string, message?: string) {
    super(message || `${resource} not found`, 'NOT_FOUND', 404);
    this.resource = resource;
  }
}

/**
 * Rate Limit Error
 */
export class RateLimitError extends AppError {
  public readonly retryAfter?: number;

  constructor(message: string = 'Too many requests', retryAfter?: number) {
    super(message, 'RATE_LIMIT_ERROR', 429);
    this.retryAfter = retryAfter;
  }
}

/**
 * Server Error
 */
export class ServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(message, 'SERVER_ERROR', 500);
  }
}

/**
 * Type guard to check if error is an AppError
 */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/**
 * Type guard to check if error is an ApiError
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Type guard to check if error is a ValidationError
 */
export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error: unknown): string {
  if (isAppError(error)) {
    return error.message;
  }

  if (error instanceof Error) {
    // Don't expose internal error messages in production
    if (process.env.NODE_ENV === 'production') {
      return 'An unexpected error occurred. Please try again.';
    }
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}

/**
 * Error code to user message mapping
 */
export const ERROR_MESSAGES: Record<string, string> = {
  // Authentication
  AUTH_ERROR: 'Please sign in to continue',
  INVALID_CREDENTIALS: 'Invalid email or password',
  SESSION_EXPIRED: 'Your session has expired. Please sign in again',
  
  // Authorization
  AUTHORIZATION_ERROR: 'You do not have permission to perform this action',
  INSUFFICIENT_PERMISSIONS: 'You do not have sufficient permissions',
  
  // Validation
  VALIDATION_ERROR: 'Please check your input and try again',
  INVALID_INPUT: 'The information provided is invalid',
  REQUIRED_FIELD: 'This field is required',
  
  // Network
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection',
  TIMEOUT_ERROR: 'Request timed out. Please try again',
  
  // Resources
  NOT_FOUND: 'The requested resource was not found',
  ALREADY_EXISTS: 'This resource already exists',
  
  // Rate Limiting
  RATE_LIMIT_ERROR: 'Too many requests. Please try again later',
  
  // Server
  SERVER_ERROR: 'Something went wrong on our end. Please try again later',
  SERVICE_UNAVAILABLE: 'Service temporarily unavailable. Please try again later',
  
  // Application Specific
  APPLICATION_ALREADY_SUBMITTED: 'You have already submitted an application for this pet',
  LISTING_NOT_AVAILABLE: 'This pet is no longer available for adoption',
  PAYMENT_FAILED: 'Payment processing failed. Please try again',
  UPLOAD_FAILED: 'File upload failed. Please try again',
  SUBSCRIPTION_LIMIT_EXCEEDED: 'You have reached your subscription limit',
};

/**
 * Get error message by code
 */
export function getErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] || ERROR_MESSAGES.SERVER_ERROR;
}
