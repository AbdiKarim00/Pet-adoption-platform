/**
 * Error Handler Utility
 * Provides safe error handling and type-safe error extraction
 */

import Logger from './logger';
import {
  AppError,
  isAppError,
  getErrorMessage,
  getErrorCode,
  getStatusCode,
} from '../types/errors';

// Re-export isAppError for convenience
export { isAppError };

/**
 * Safe error handler for try-catch blocks
 * Replaces: catch (error: any)
 */
export function handleError(error: unknown): {
  message: string;
  code: string;
  statusCode: number;
  isAppError: boolean;
} {
  const message = getErrorMessage(error);
  const code = getErrorCode(error);
  const statusCode = getStatusCode(error);
  const isError = isAppError(error);

  // Log the error
  if (isError) {
    Logger.error(message, {
      code,
      statusCode,
      details: (error as AppError).details,
    });
  } else {
    Logger.error('Unexpected error', {
      message,
      type: typeof error,
    });
  }

  return {
    message,
    code,
    statusCode,
    isAppError: isError,
  };
}

/**
 * Safe error handler for async operations
 */
export async function tryCatch<T>(
  fn: () => Promise<T>,
  fallback?: T
): Promise<T | undefined> {
  try {
    return await fn();
  } catch (error: unknown) {
    handleError(error);
    return fallback;
  }
}

/**
 * Safe error handler for sync operations
 */
export function tryCatchSync<T>(
  fn: () => T,
  fallback?: T
): T | undefined {
  try {
    return fn();
  } catch (error: unknown) {
    handleError(error);
    return fallback;
  }
}

/**
 * Extract error details for response
 */
export function getErrorResponse(error: unknown): {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
} {
  const message = getErrorMessage(error);
  const code = getErrorCode(error);
  const details = isAppError(error) ? (error as AppError).details : undefined;

  return {
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
}

/**
 * Type-safe error assertion
 */
export function assertError(error: unknown): asserts error is Error {
  if (!(error instanceof Error)) {
    throw new TypeError('Expected an Error instance');
  }
}

/**
 * Type-safe app error assertion
 */
export function assertAppError(error: unknown): asserts error is AppError {
  if (!isAppError(error)) {
    throw new TypeError('Expected an AppError instance');
  }
}
