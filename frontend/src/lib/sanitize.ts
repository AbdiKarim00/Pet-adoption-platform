/**
 * Input Sanitization Utility
 * 
 * Provides XSS protection by sanitizing user input before rendering or processing.
 * Uses DOMPurify to remove potentially malicious HTML/JavaScript.
 */

import DOMPurify from 'dompurify';
import { logger } from './logger';

/**
 * Sanitize HTML content to prevent XSS attacks
 * 
 * @param dirty - Untrusted HTML string
 * @returns Sanitized HTML string safe for rendering
 */
export function sanitizeHtml(dirty: string): string {
  if (typeof window === 'undefined') {
    // Server-side: return as-is (will be sanitized on client)
    logger.warn('sanitizeHtml called on server-side', { dirty: dirty.substring(0, 50) });
    return dirty;
  }

  try {
    return DOMPurify.sanitize(dirty, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
      ALLOWED_ATTR: ['href', 'target', 'rel'],
      ALLOW_DATA_ATTR: false,
    });
  } catch (error) {
    logger.error('Failed to sanitize HTML', error as Error, { dirty: dirty.substring(0, 50) });
    return '';
  }
}

/**
 * Sanitize plain text input
 * Removes all HTML tags and special characters
 * 
 * @param input - Untrusted text input
 * @returns Sanitized plain text
 */
export function sanitizeText(input: string): string {
  if (!input) return '';

  try {
    // Remove all HTML tags
    let sanitized = input.replace(/<[^>]*>/g, '');
    
    // Remove script tags and their content
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Remove event handlers
    sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
    
    // Remove javascript: protocol
    sanitized = sanitized.replace(/javascript:/gi, '');
    
    return sanitized.trim();
  } catch (error) {
    logger.error('Failed to sanitize text', error as Error, { input: input.substring(0, 50) });
    return '';
  }
}

/**
 * Sanitize URL to prevent javascript: and data: protocols
 * 
 * @param url - Untrusted URL string
 * @returns Sanitized URL or empty string if invalid
 */
export function sanitizeUrl(url: string): string {
  if (!url) return '';

  try {
    const trimmed = url.trim().toLowerCase();
    
    // Block dangerous protocols
    if (
      trimmed.startsWith('javascript:') ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('vbscript:') ||
      trimmed.startsWith('file:')
    ) {
      logger.warn('Blocked dangerous URL protocol', { url: url.substring(0, 50) });
      return '';
    }

    // Only allow http, https, mailto
    if (
      !trimmed.startsWith('http://') &&
      !trimmed.startsWith('https://') &&
      !trimmed.startsWith('mailto:') &&
      !trimmed.startsWith('/')
    ) {
      logger.warn('Blocked non-standard URL', { url: url.substring(0, 50) });
      return '';
    }

    return url.trim();
  } catch (error) {
    logger.error('Failed to sanitize URL', error as Error, { url: url.substring(0, 50) });
    return '';
  }
}

/**
 * Sanitize form data object
 * Applies appropriate sanitization to each field
 * 
 * @param data - Form data object
 * @param textFields - Array of field names to sanitize as text
 * @param htmlFields - Array of field names to sanitize as HTML
 * @param urlFields - Array of field names to sanitize as URLs
 * @returns Sanitized form data
 */
export function sanitizeFormData<T extends Record<string, unknown>>(
  data: T,
  options: {
    textFields?: string[];
    htmlFields?: string[];
    urlFields?: string[];
  } = {}
): T {
  const { textFields = [], htmlFields = [], urlFields = [] } = options;
  const sanitized = { ...data };

  try {
    // Sanitize text fields
    textFields.forEach((field) => {
      if (typeof sanitized[field] === 'string') {
        (sanitized as Record<string, unknown>)[field] = sanitizeText(sanitized[field] as string);
      }
    });

    // Sanitize HTML fields
    htmlFields.forEach((field) => {
      if (typeof sanitized[field] === 'string') {
        (sanitized as Record<string, unknown>)[field] = sanitizeHtml(sanitized[field] as string);
      }
    });

    // Sanitize URL fields
    urlFields.forEach((field) => {
      if (typeof sanitized[field] === 'string') {
        (sanitized as Record<string, unknown>)[field] = sanitizeUrl(sanitized[field] as string);
      }
    });

    return sanitized;
  } catch (error) {
    logger.error('Failed to sanitize form data', error as Error);
    return data;
  }
}

/**
 * Sanitize search query
 * Removes special characters that could be used for injection
 * 
 * @param query - Search query string
 * @returns Sanitized search query
 */
export function sanitizeSearchQuery(query: string): string {
  if (!query) return '';

  try {
    // Remove special SQL/NoSQL characters
    let sanitized = query.replace(/[;'"\\<>{}[\]]/g, '');
    
    // Limit length
    sanitized = sanitized.substring(0, 200);
    
    return sanitized.trim();
  } catch (error) {
    logger.error('Failed to sanitize search query', error as Error, { query: query.substring(0, 50) });
    return '';
  }
}

/**
 * Sanitize file name
 * Removes path traversal attempts and dangerous characters
 * 
 * @param filename - File name string
 * @returns Sanitized file name
 */
export function sanitizeFilename(filename: string): string {
  if (!filename) return '';

  try {
    // Remove path traversal attempts
    let sanitized = filename.replace(/\.\./g, '');
    
    // Remove path separators
    sanitized = sanitized.replace(/[/\\]/g, '');
    
    // Remove special characters except dots, dashes, underscores
    sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    // Limit length
    sanitized = sanitized.substring(0, 255);
    
    return sanitized;
  } catch (error) {
    logger.error('Failed to sanitize filename', error as Error, { filename: filename.substring(0, 50) });
    return 'file';
  }
}
