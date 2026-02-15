import {
  AppError,
  ApiError,
  AuthError,
  AuthorizationError,
  ValidationError,
  NetworkError,
  NotFoundError,
  RateLimitError,
  ServerError,
  isAppError,
  isApiError,
  isValidationError,
  getUserFriendlyMessage,
  getErrorMessage,
  ERROR_MESSAGES,
} from '../errors';

describe('Error Classes', () => {
  describe('AppError', () => {
    it('should create an error with default values', () => {
      const error = new AppError('Test error');
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('APP_ERROR');
      expect(error.statusCode).toBe(500);
      expect(error.isOperational).toBe(true);
      expect(error.name).toBe('AppError');
    });

    it('should create an error with custom values', () => {
      const error = new AppError('Custom error', 'CUSTOM_ERROR', 400, false);
      expect(error.message).toBe('Custom error');
      expect(error.code).toBe('CUSTOM_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.isOperational).toBe(false);
    });
  });

  describe('ApiError', () => {
    it('should create an API error', () => {
      const error = new ApiError('API error', '/api/test', 'API_ERROR', 500);
      expect(error.message).toBe('API error');
      expect(error.endpoint).toBe('/api/test');
      expect(error.code).toBe('API_ERROR');
      expect(error.statusCode).toBe(500);
    });
  });

  describe('AuthError', () => {
    it('should create an auth error', () => {
      const error = new AuthError('Auth failed');
      expect(error.message).toBe('Auth failed');
      expect(error.code).toBe('AUTH_ERROR');
      expect(error.statusCode).toBe(401);
    });

    it('should use default message', () => {
      const error = new AuthError();
      expect(error.message).toBe('Authentication failed');
    });
  });

  describe('AuthorizationError', () => {
    it('should create an authorization error', () => {
      const error = new AuthorizationError();
      expect(error.message).toBe('You do not have permission to perform this action');
      expect(error.code).toBe('AUTHORIZATION_ERROR');
      expect(error.statusCode).toBe(403);
    });
  });

  describe('ValidationError', () => {
    it('should create a validation error', () => {
      const error = new ValidationError('Validation failed', { email: 'Invalid email' });
      expect(error.message).toBe('Validation failed');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.fields).toEqual({ email: 'Invalid email' });
    });

    it('should create a validation error with empty fields', () => {
      const error = new ValidationError('Validation failed');
      expect(error.fields).toEqual({});
    });
  });

  describe('NetworkError', () => {
    it('should create a network error', () => {
      const error = new NetworkError('Network failed');
      expect(error.message).toBe('Network failed');
      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.statusCode).toBe(0);
    });

    it('should use default message', () => {
      const error = new NetworkError();
      expect(error.message).toBe('Network request failed');
    });
  });

  describe('NotFoundError', () => {
    it('should create a not found error', () => {
      const error = new NotFoundError('User', 'User not found');
      expect(error.message).toBe('User not found');
      expect(error.code).toBe('NOT_FOUND');
      expect(error.statusCode).toBe(404);
      expect(error.resource).toBe('User');
    });

    it('should use default message', () => {
      const error = new NotFoundError('User');
      expect(error.message).toBe('User not found');
    });
  });

  describe('RateLimitError', () => {
    it('should create a rate limit error', () => {
      const error = new RateLimitError('Too many requests', 60);
      expect(error.message).toBe('Too many requests');
      expect(error.code).toBe('RATE_LIMIT_ERROR');
      expect(error.statusCode).toBe(429);
      expect(error.retryAfter).toBe(60);
    });

    it('should use default message', () => {
      const error = new RateLimitError();
      expect(error.message).toBe('Too many requests');
    });
  });

  describe('ServerError', () => {
    it('should create a server error', () => {
      const error = new ServerError('Server error');
      expect(error.message).toBe('Server error');
      expect(error.code).toBe('SERVER_ERROR');
      expect(error.statusCode).toBe(500);
    });

    it('should use default message', () => {
      const error = new ServerError();
      expect(error.message).toBe('Internal server error');
    });
  });
});

describe('Type Guards', () => {
  describe('isAppError', () => {
    it('should return true for AppError', () => {
      const error = new AppError('Test');
      expect(isAppError(error)).toBe(true);
    });

    it('should return false for regular Error', () => {
      const error = new Error('Test');
      expect(isAppError(error)).toBe(false);
    });

    it('should return false for unknown', () => {
      expect(isAppError('not an error')).toBe(false);
    });
  });

  describe('isApiError', () => {
    it('should return true for ApiError', () => {
      const error = new ApiError('API error', '/api/test');
      expect(isApiError(error)).toBe(true);
    });

    it('should return false for AppError', () => {
      const error = new AppError('Test');
      expect(isApiError(error)).toBe(false);
    });
  });

  describe('isValidationError', () => {
    it('should return true for ValidationError', () => {
      const error = new ValidationError('Validation failed');
      expect(isValidationError(error)).toBe(true);
    });

    it('should return false for AppError', () => {
      const error = new AppError('Test');
      expect(isValidationError(error)).toBe(false);
    });
  });
});

describe('Error Utilities', () => {
  describe('getUserFriendlyMessage', () => {
    it('should return message for AppError', () => {
      const error = new AppError('Custom error');
      expect(getUserFriendlyMessage(error)).toBe('Custom error');
    });

    it('should return generic message in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      const error = new Error('Internal error');
      expect(getUserFriendlyMessage(error)).toBe('An unexpected error occurred. Please try again.');
      process.env.NODE_ENV = originalEnv;
    });

    it('should return message in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      const error = new Error('Internal error');
      expect(getUserFriendlyMessage(error)).toBe('Internal error');
      process.env.NODE_ENV = originalEnv;
    });

    it('should return generic message for unknown', () => {
      expect(getUserFriendlyMessage('not an error')).toBe('An unexpected error occurred. Please try again.');
    });
  });

  describe('getErrorMessage', () => {
    it('should return message for known error code', () => {
      expect(getErrorMessage('AUTH_ERROR')).toBe(ERROR_MESSAGES.AUTH_ERROR);
    });

    it('should return default message for unknown error code', () => {
      expect(getErrorMessage('UNKNOWN_CODE')).toBe(ERROR_MESSAGES.SERVER_ERROR);
    });
  });
});
