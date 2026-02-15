import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { ENV } from './env';
import { logger } from './logger';
import { getCsrfToken, getCsrfHeaderName, needsCsrfProtection } from './csrf';
import {
  ApiError,
  AuthError,
  NetworkError,
  RateLimitError,
  ServerError,
  NotFoundError,
  ValidationError,
  getErrorMessage,
} from './errors';

class ApiClient {
  private client: AxiosInstance;
  private retryCount = 0;
  private maxRetries = 3;

  constructor() {
    this.client = axios.create({
      baseURL: ENV.apiBaseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // Important for httpOnly cookies
      timeout: 30000, // 30 second timeout
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add request ID for tracking
        config.headers['X-Request-ID'] = this.generateRequestId();
        
        // Add CSRF token for state-changing requests
        if (config.method && needsCsrfProtection(config.method)) {
          const csrfToken = getCsrfToken();
          if (csrfToken) {
            config.headers[getCsrfHeaderName()] = csrfToken;
          } else {
            logger.warn('CSRF token missing for protected request', {
              method: config.method,
              url: config.url,
            });
          }
        }
        
        return config;
      },
      (error) => {
        logger.error('Request interceptor error', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        // Reset retry count on success
        this.retryCount = 0;
        return response;
      },
      async (error: AxiosError) => {
        return this.handleError(error);
      }
    );
  }

  /**
   * Generate unique request ID for tracking
   */
  private generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Centralized error handling
   */
  private async handleError(error: AxiosError): Promise<never> {
    const endpoint = error.config?.url || 'unknown';
    const method = error.config?.method?.toUpperCase() || 'UNKNOWN';

    // Network errors (no response)
    if (!error.response) {
      logger.apiError(endpoint, new Error('Network error'), {
        method,
        message: error.message,
      });

      // Retry logic for network errors
      if (this.retryCount < this.maxRetries && this.shouldRetry(error)) {
        this.retryCount++;
        logger.info(`Retrying request (${this.retryCount}/${this.maxRetries})`, {
          endpoint,
          method,
        });
        
        await this.delay(this.getRetryDelay());
        return this.client.request(error.config!);
      }

      throw new NetworkError('Unable to connect to the server. Please check your internet connection.');
    }

    const status = error.response.status;
    const data = error.response.data as any;

    // Log the error
    logger.apiError(endpoint, error, {
      method,
      status,
      data,
    });

    // Handle specific status codes
    switch (status) {
      case 400:
        // Validation error
        if (data?.error?.code === 'VALIDATION_ERROR' && data?.error?.details) {
          throw new ValidationError(
            data.error.message || 'Validation failed',
            data.error.details
          );
        }
        throw new ApiError(
          data?.error?.message || 'Bad request',
          endpoint,
          data?.error?.code || 'BAD_REQUEST',
          400
        );

      case 401:
        // Authentication error - redirect to login
        if (typeof window !== 'undefined') {
          // Give user feedback before redirect
          logger.authError('Session expired or invalid');
          window.location.href = '/auth/login?expired=true';
        }
        throw new AuthError(data?.error?.message || 'Please sign in to continue');

      case 403:
        throw new ApiError(
          data?.error?.message || 'You do not have permission to perform this action',
          endpoint,
          'FORBIDDEN',
          403
        );

      case 404:
        throw new NotFoundError(
          endpoint,
          data?.error?.message || 'Resource not found'
        );

      case 429:
        const retryAfter = error.response.headers['retry-after'];
        throw new RateLimitError(
          data?.error?.message || 'Too many requests. Please try again later.',
          retryAfter ? parseInt(retryAfter) : undefined
        );

      case 500:
      case 502:
      case 503:
      case 504:
        throw new ServerError(
          data?.error?.message || 'Server error. Please try again later.'
        );

      default:
        throw new ApiError(
          data?.error?.message || 'An unexpected error occurred',
          endpoint,
          data?.error?.code || 'UNKNOWN_ERROR',
          status
        );
    }
  }

  /**
   * Determine if request should be retried
   */
  private shouldRetry(error: AxiosError): boolean {
    // Retry on network errors or 5xx errors
    if (!error.response) return true;
    const status = error.response.status;
    return status >= 500 && status < 600;
  }

  /**
   * Calculate retry delay with exponential backoff
   */
  private getRetryDelay(): number {
    return Math.min(1000 * Math.pow(2, this.retryCount), 10000);
  }

  /**
   * Delay helper for retries
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * HTTP GET request
   */
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<{ data: T }> {
    const response = await this.client.get<T>(url, config);
    return { data: response.data };
  }

  /**
   * HTTP POST request
   */
  public async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<{ data: T }> {
    const response = await this.client.post<T>(url, data, config);
    return { data: response.data };
  }

  /**
   * HTTP PUT request
   */
  public async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<{ data: T }> {
    const response = await this.client.put<T>(url, data, config);
    return { data: response.data };
  }

  /**
   * HTTP PATCH request
   */
  public async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<{ data: T }> {
    const response = await this.client.patch<T>(url, data, config);
    return { data: response.data };
  }

  /**
   * HTTP DELETE request
   */
  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<{ data: T }> {
    const response = await this.client.delete<T>(url, config);
    return { data: response.data };
  }

  /**
   * Upload file with progress tracking
   */
  public async uploadFile<T>(
    url: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{ data: T }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return { data: response.data };
  }

  /**
   * Upload multiple files
   */
  public async uploadFiles<T>(
    url: string,
    files: File[],
    onProgress?: (progress: number) => void
  ): Promise<{ data: T }> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`file${index}`, file);
    });

    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return { data: response.data };
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for testing
export { ApiClient };
