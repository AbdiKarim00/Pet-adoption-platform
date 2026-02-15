/**
 * Error Types
 * Defines all error types used throughout the application
 */

/**
 * Base error interface
 */
export interface AppError extends Error {
  code: string;
  statusCode: number;
  details?: Record<string, unknown>;
}

/**
 * Database error
 */
export interface DatabaseError extends AppError {
  code: 'DATABASE_ERROR';
  statusCode: 500;
  originalError?: Error;
}

/**
 * Validation error
 */
export interface ValidationErrorType extends AppError {
  code: 'VALIDATION_ERROR';
  statusCode: 400;
  fields?: Record<string, string>;
}

/**
 * Authentication error
 */
export interface AuthenticationError extends AppError {
  code: 'AUTHENTICATION_ERROR';
  statusCode: 401;
}

/**
 * Authorization error
 */
export interface AuthorizationError extends AppError {
  code: 'AUTHORIZATION_ERROR';
  statusCode: 403;
}

/**
 * Not found error
 */
export interface NotFoundError extends AppError {
  code: 'NOT_FOUND';
  statusCode: 404;
}

/**
 * Conflict error
 */
export interface ConflictError extends AppError {
  code: 'CONFLICT';
  statusCode: 409;
}

/**
 * Rate limit error
 */
export interface RateLimitError extends AppError {
  code: 'RATE_LIMIT_EXCEEDED';
  statusCode: 429;
  retryAfter?: number;
}

/**
 * Type guard for AppError
 */
export function isAppError(error: unknown): error is AppError {
  return (
    error instanceof Error &&
    'code' in error &&
    'statusCode' in error &&
    typeof (error as AppError).code === 'string' &&
    typeof (error as AppError).statusCode === 'number'
  );
}

/**
 * Type guard for database errors
 */
export function isDatabaseError(error: unknown): error is DatabaseError {
  return isAppError(error) && error.code === 'DATABASE_ERROR';
}

/**
 * Type guard for validation errors
 */
export function isValidationError(error: unknown): error is ValidationErrorType {
  return isAppError(error) && error.code === 'VALIDATION_ERROR';
}

/**
 * Type guard for authentication errors
 */
export function isAuthenticationError(error: unknown): error is AuthenticationError {
  return isAppError(error) && error.code === 'AUTHENTICATION_ERROR';
}

/**
 * Type guard for authorization errors
 */
export function isAuthorizationError(error: unknown): error is AuthorizationError {
  return isAppError(error) && error.code === 'AUTHORIZATION_ERROR';
}

/**
 * Type guard for not found errors
 */
export function isNotFoundError(error: unknown): error is NotFoundError {
  return isAppError(error) && error.code === 'NOT_FOUND';
}

/**
 * Type guard for conflict errors
 */
export function isConflictError(error: unknown): error is ConflictError {
  return isAppError(error) && error.code === 'CONFLICT';
}

/**
 * Type guard for rate limit errors
 */
export function isRateLimitError(error: unknown): error is RateLimitError {
  return isAppError(error) && error.code === 'RATE_LIMIT_EXCEEDED';
}

/**
 * Create a database error
 */
export function createDatabaseError(message: string, originalError?: Error): DatabaseError {
  const error = new Error(message) as DatabaseError;
  error.code = 'DATABASE_ERROR';
  error.statusCode = 500;
  error.originalError = originalError;
  return error;
}

/**
 * Create a validation error
 */
export function createValidationError(
  message: string,
  fields?: Record<string, string>
): ValidationErrorType {
  const error = new Error(message) as ValidationErrorType;
  error.code = 'VALIDATION_ERROR';
  error.statusCode = 400;
  error.fields = fields;
  return error;
}

/**
 * Create an authentication error
 */
export function createAuthenticationError(message: string): AuthenticationError {
  const error = new Error(message) as AuthenticationError;
  error.code = 'AUTHENTICATION_ERROR';
  error.statusCode = 401;
  return error;
}

/**
 * Create an authorization error
 */
export function createAuthorizationError(message: string): AuthorizationError {
  const error = new Error(message) as AuthorizationError;
  error.code = 'AUTHORIZATION_ERROR';
  error.statusCode = 403;
  return error;
}

/**
 * Create a not found error
 */
export function createNotFoundError(message: string): NotFoundError {
  const error = new Error(message) as NotFoundError;
  error.code = 'NOT_FOUND';
  error.statusCode = 404;
  return error;
}

/**
 * Create a conflict error
 */
export function createConflictError(message: string): ConflictError {
  const error = new Error(message) as ConflictError;
  error.code = 'CONFLICT';
  error.statusCode = 409;
  return error;
}

/**
 * Create a rate limit error
 */
export function createRateLimitError(message: string, retryAfter?: number): RateLimitError {
  const error = new Error(message) as RateLimitError;
  error.code = 'RATE_LIMIT_EXCEEDED';
  error.statusCode = 429;
  error.retryAfter = retryAfter;
  return error;
}

/**
 * Extract error message from unknown error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unknown error occurred';
}

/**
 * Extract error code from unknown error
 */
export function getErrorCode(error: unknown): string {
  if (isAppError(error)) {
    return error.code;
  }
  if (error instanceof Error) {
    return error.name;
  }
  return 'UNKNOWN_ERROR';
}

/**
 * Extract status code from unknown error
 */
export function getStatusCode(error: unknown): number {
  if (isAppError(error)) {
    return error.statusCode;
  }
  if (error instanceof Error) {
    return 500;
  }
  return 500;
}
