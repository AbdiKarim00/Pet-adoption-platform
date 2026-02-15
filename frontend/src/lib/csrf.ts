/**
 * CSRF Protection Utility
 * 
 * Provides Cross-Site Request Forgery protection by managing CSRF tokens
 * for API requests. Tokens are stored in httpOnly cookies and sent as headers.
 */

import { logger } from './logger';

const CSRF_TOKEN_KEY = 'X-CSRF-Token';
const CSRF_COOKIE_NAME = 'csrf_token';

/**
 * Get CSRF token from cookie
 * 
 * @returns CSRF token or null if not found
 */
export function getCsrfToken(): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  try {
    const cookies = document.cookie.split(';');
    const csrfCookie = cookies.find(cookie => 
      cookie.trim().startsWith(`${CSRF_COOKIE_NAME}=`)
    );

    if (!csrfCookie) {
      logger.warn('CSRF token not found in cookies');
      return null;
    }

    const token = csrfCookie.split('=')[1];
    return token || null;
  } catch (error) {
    logger.error('Failed to get CSRF token', error as Error);
    return null;
  }
}

/**
 * Get CSRF token header name
 * 
 * @returns Header name for CSRF token
 */
export function getCsrfHeaderName(): string {
  return CSRF_TOKEN_KEY;
}

/**
 * Validate CSRF token exists
 * 
 * @returns True if token exists, false otherwise
 */
export function hasCsrfToken(): boolean {
  return getCsrfToken() !== null;
}

/**
 * Request new CSRF token from server
 * This should be called on app initialization or when token is missing
 * 
 * @param apiBaseUrl - Base URL of the API
 * @returns Promise that resolves when token is fetched
 */
export async function fetchCsrfToken(apiBaseUrl: string): Promise<void> {
  try {
    const response = await fetch(`${apiBaseUrl}/api/csrf-token`, {
      method: 'GET',
      credentials: 'include', // Important: include cookies
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch CSRF token: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.csrfToken) {
      throw new Error('CSRF token not returned from server');
    }

    logger.info('CSRF token fetched successfully');
  } catch (error) {
    logger.error('Failed to fetch CSRF token', error as Error);
    throw error;
  }
}

/**
 * Refresh CSRF token
 * Should be called periodically or after token expiration
 * 
 * @param apiBaseUrl - Base URL of the API
 * @returns Promise that resolves when token is refreshed
 */
export async function refreshCsrfToken(apiBaseUrl: string): Promise<void> {
  logger.info('Refreshing CSRF token');
  return fetchCsrfToken(apiBaseUrl);
}

/**
 * Check if request needs CSRF protection
 * Only state-changing methods (POST, PUT, PATCH, DELETE) need CSRF tokens
 * 
 * @param method - HTTP method
 * @returns True if method needs CSRF protection
 */
export function needsCsrfProtection(method: string): boolean {
  const protectedMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  return protectedMethods.includes(method.toUpperCase());
}

/**
 * Add CSRF token to request headers
 * 
 * @param headers - Existing headers object
 * @returns Headers with CSRF token added
 */
export function addCsrfToken(headers: Record<string, string> = {}): Record<string, string> {
  const token = getCsrfToken();
  
  if (!token) {
    logger.warn('Attempting to add CSRF token but none found');
    return headers;
  }

  return {
    ...headers,
    [CSRF_TOKEN_KEY]: token,
  };
}

/**
 * CSRF Token Manager
 * Handles automatic token refresh and validation
 */
export class CsrfTokenManager {
  private apiBaseUrl: string;
  private refreshInterval: number;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(apiBaseUrl: string, refreshInterval: number = 30 * 60 * 1000) {
    this.apiBaseUrl = apiBaseUrl;
    this.refreshInterval = refreshInterval; // Default: 30 minutes
  }

  /**
   * Initialize CSRF protection
   * Fetches initial token and starts refresh interval
   */
  async initialize(): Promise<void> {
    try {
      await fetchCsrfToken(this.apiBaseUrl);
      this.startAutoRefresh();
      logger.info('CSRF protection initialized');
    } catch (error) {
      logger.error('Failed to initialize CSRF protection', error as Error);
      throw error;
    }
  }

  /**
   * Start automatic token refresh
   */
  private startAutoRefresh(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    this.intervalId = setInterval(async () => {
      try {
        await refreshCsrfToken(this.apiBaseUrl);
      } catch (error) {
        logger.error('Auto-refresh CSRF token failed', error as Error);
      }
    }, this.refreshInterval);
  }

  /**
   * Stop automatic token refresh
   */
  stopAutoRefresh(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info('CSRF auto-refresh stopped');
    }
  }

  /**
   * Manually refresh token
   */
  async refresh(): Promise<void> {
    return refreshCsrfToken(this.apiBaseUrl);
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.stopAutoRefresh();
  }
}
