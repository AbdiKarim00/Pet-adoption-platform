import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';
import validator from 'validator';

// Create a DOMPurify instance for Node.js
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window as any);

export class SanitizationUtils {
  /**
   * Sanitize HTML content - removes scripts and dangerous tags
   * Allows basic formatting tags only
   */
  static sanitizeHtml(input: string): string {
    if (!input) return '';
    
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'a'],
      ALLOWED_ATTR: ['href', 'target', 'rel'],
      ALLOW_DATA_ATTR: false,
    });
  }

  /**
   * Sanitize plain text - strips all HTML
   */
  static sanitizePlainText(input: string): string {
    if (!input) return '';
    
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
    });
  }

  /**
   * Sanitize and validate email
   */
  static sanitizeEmail(email: string): string {
    if (!email) return '';
    
    // Trim whitespace first
    const trimmed = validator.trim(email);
    
    const sanitized = validator.normalizeEmail(trimmed, {
      all_lowercase: true,
      gmail_remove_dots: false,
    }) || '';
    
    return validator.isEmail(sanitized) ? sanitized : '';
  }

  /**
   * Sanitize phone number (Kenya format)
   * Accepts: +254XXXXXXXXX, 254XXXXXXXXX, 07XXXXXXXX, 01XXXXXXXX
   */
  static sanitizePhone(phone: string): string {
    if (!phone) return '';
    
    // Remove all non-numeric characters except +
    let cleaned = phone.replace(/[^\d+]/g, '');
    
    // Remove leading + if present
    if (cleaned.startsWith('+')) {
      cleaned = cleaned.substring(1);
    }
    
    // Convert 07XX or 01XX to 2547XX or 2541XX
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1);
    }
    
    // Ensure it starts with 254
    if (!cleaned.startsWith('254')) {
      cleaned = '254' + cleaned;
    }
    
    // Validate length (254 + 9 digits = 12 total)
    if (cleaned.length !== 12) {
      return '';
    }
    
    return '+' + cleaned;
  }

  /**
   * Sanitize URL
   */
  static sanitizeUrl(url: string): string {
    if (!url) return '';
    
    try {
      const sanitized = validator.trim(url);
      return validator.isURL(sanitized, {
        protocols: ['http', 'https'],
        require_protocol: true,
        require_valid_protocol: true,
      }) ? sanitized : '';
    } catch {
      return '';
    }
  }

  /**
   * Sanitize object - recursively sanitize all string values
   */
  static sanitizeObject<T extends Record<string, any>>(
    obj: T,
    options: {
      allowHtml?: string[]; // Fields that can contain HTML
      emails?: string[]; // Fields that are emails
      phones?: string[]; // Fields that are phone numbers
      urls?: string[]; // Fields that are URLs
    } = {}
  ): T {
    const { allowHtml = [], emails = [], phones = [], urls = [] } = options;
    const sanitized = { ...obj };

    for (const key in sanitized) {
      const value = sanitized[key];

      if (typeof value === 'string') {
        if (emails.includes(key)) {
          sanitized[key] = this.sanitizeEmail(value) as any;
        } else if (phones.includes(key)) {
          sanitized[key] = this.sanitizePhone(value) as any;
        } else if (urls.includes(key)) {
          sanitized[key] = this.sanitizeUrl(value) as any;
        } else if (allowHtml.includes(key)) {
          sanitized[key] = this.sanitizeHtml(value) as any;
        } else {
          // Default to plain text sanitization
          sanitized[key] = this.sanitizePlainText(value) as any;
        }
      } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        sanitized[key] = this.sanitizeObject(value, options);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map((item: any) => 
          typeof item === 'string' ? this.sanitizePlainText(item) : item
        ) as any;
      }
    }

    return sanitized;
  }

  /**
   * Validate and sanitize input length
   */
  static truncate(input: string, maxLength: number): string {
    if (!input) return '';
    return input.length > maxLength ? input.substring(0, maxLength) : input;
  }

  /**
   * Escape special characters for SQL LIKE queries
   */
  static escapeLike(input: string): string {
    if (!input) return '';
    return input.replace(/[%_\\]/g, '\\$&');
  }

  /**
   * Validate string contains only alphanumeric characters
   */
  static isAlphanumeric(input: string): boolean {
    return validator.isAlphanumeric(input);
  }

  /**
   * Validate UUID format
   */
  static isValidUUID(input: string): boolean {
    return validator.isUUID(input);
  }

  /**
   * Sanitize filename - remove path traversal and special characters
   */
  static sanitizeFilename(filename: string): string {
    if (!filename) return '';
    
    // Remove path components
    const basename = filename.split(/[/\\]/).pop() || '';
    
    // Remove special characters except dots, dashes, underscores
    const sanitized = basename.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    // Limit length
    return this.truncate(sanitized, 255);
  }

  /**
   * Validate and sanitize integer
   */
  static sanitizeInteger(input: any, min?: number, max?: number): number | null {
    const num = parseInt(input, 10);
    
    if (isNaN(num)) return null;
    if (min !== undefined && num < min) return null;
    if (max !== undefined && num > max) return null;
    
    return num;
  }

  /**
   * Validate and sanitize float
   */
  static sanitizeFloat(input: any, min?: number, max?: number): number | null {
    const num = parseFloat(input);
    
    if (isNaN(num)) return null;
    if (min !== undefined && num < min) return null;
    if (max !== undefined && num > max) return null;
    
    return num;
  }

  /**
   * Validate and sanitize boolean
   */
  static sanitizeBoolean(input: any): boolean {
    if (typeof input === 'boolean') return input;
    if (typeof input === 'string') {
      const lower = input.toLowerCase();
      return lower === 'true' || lower === '1' || lower === 'yes';
    }
    if (typeof input === 'number') {
      return input !== 0;
    }
    return false;
  }

  /**
   * Validate enum value
   */
  static sanitizeEnum<T extends string>(input: string, allowedValues: T[]): T | null {
    if (!input) return null;
    return allowedValues.includes(input as T) ? (input as T) : null;
  }
}
