# High Priority Issues - Phased Remediation Plan

**Project:** PawsConnect Kenya  
**Date:** February 13, 2026  
**Estimated Duration:** 3-4 weeks  
**Estimated Effort:** 60-80 hours

---

## Overview

This document provides a detailed, phased approach to fixing all 8 high priority security issues identified in the security audit. Each phase includes implementation steps, code examples, testing procedures, and verification criteria.

---

## Phase 1: Logging Infrastructure (Week 1, Days 1-2)
**Duration:** 12-16 hours  
**Priority:** Foundation for all other fixes

### Issue 2.1: Excessive Console Logging

**Current State:** 60+ console.log/console.error statements throughout codebase  
**Target State:** Centralized Winston logging with proper levels and sanitization

### Implementation Steps

#### Step 1.1: Configure Winston Logger (2 hours)

Create `backend/src/utils/logger.ts`:

```typescript
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import config from '../config';

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

winston.addColors(colors);

// Define format
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Define console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// Sanitize sensitive data from logs
const sanitizeFormat = winston.format((info) => {
  const sensitiveFields = ['password', 'token', 'authorization', 'cookie', 'api_key'];
  
  const sanitize = (obj: any): any => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    const sanitized = Array.isArray(obj) ? [...obj] : { ...obj };
    
    for (const key in sanitized) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof sanitized[key] === 'object') {
        sanitized[key] = sanitize(sanitized[key]);
      }
    }
    
    return sanitized;
  };
  
  return sanitize(info);
});

// Define transports
const transports: winston.transport[] = [];

// Console transport for development
if (config.env !== 'production') {
  transports.push(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

// File transports for all environments
transports.push(
  // Error logs
  new DailyRotateFile({
    filename: 'logs/error-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    level: 'error',
    maxSize: '20m',
    maxFiles: '14d',
    format: format,
  }),
  // Combined logs
  new DailyRotateFile({
    filename: 'logs/combined-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    maxSize: '20m',
    maxFiles: '14d',
    format: format,
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: config.env === 'production' ? 'info' : 'debug',
  levels,
  format: winston.format.combine(sanitizeFormat(), format),
  transports,
  exitOnError: false,
});

// Create stream for Morgan HTTP logging
export const stream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

export default logger;
```

#### Step 1.2: Add Morgan for HTTP Request Logging (1 hour)

Install dependencies:
```bash
cd backend
npm install morgan
npm install --save-dev @types/morgan
```

Update `backend/src/index.ts`:

```typescript
import morgan from 'morgan';
import logger, { stream } from './utils/logger';

// Add after other middleware
app.use(morgan(
  ':method :url :status :res[content-length] - :response-time ms',
  { stream }
));
```

#### Step 1.3: Replace Console Statements (6-8 hours)

Create helper script `backend/scripts/replace-console-logs.sh`:

```bash
#!/bin/bash

# Find all console.log statements
echo "Finding console.log statements..."
grep -r "console\.log" backend/src --exclude-dir=node_modules --exclude-dir=__tests__

# Find all console.error statements
echo "Finding console.error statements..."
grep -r "console\.error" backend/src --exclude-dir=node_modules --exclude-dir=__tests__
```

Replace systematically:

**Controllers:**
```typescript
// BEFORE
console.error('Registration error:', error);

// AFTER
import logger from '../utils/logger';

logger.error('Registration error', {
  error: error.message,
  stack: error.stack,
  userId: req.user?.userId,
  endpoint: req.path,
});
```

**Services:**
```typescript
// BEFORE
console.log('[EMAIL] Sending email:', to);

// AFTER
logger.info('Sending email', {
  service: 'email',
  to: to,
  subject: subject,
});
```

**Models:**
```typescript
// BEFORE
console.error('Failed to find donation:', error);

// AFTER
logger.error('Database query failed', {
  model: 'Donation',
  operation: 'findById',
  error: error.message,
});
```

#### Step 1.4: Add Request Context Middleware (2 hours)

Create `backend/src/middleware/requestContext.middleware.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      startTime?: number;
    }
  }
}

export const requestContext = (req: Request, res: Response, next: NextFunction): void => {
  // Generate unique request ID
  req.requestId = uuidv4();
  req.startTime = Date.now();
  
  // Add request ID to response headers
  res.setHeader('X-Request-ID', req.requestId);
  
  // Log request
  logger.info('Incoming request', {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  
  // Log response
  res.on('finish', () => {
    const duration = Date.now() - (req.startTime || 0);
    logger.info('Request completed', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });
  });
  
  next();
};
```

Add to `backend/src/index.ts`:
```typescript
import { requestContext } from './middleware/requestContext.middleware';

app.use(requestContext);
```

### Testing & Verification

```bash
# 1. Check no console statements remain (except tests)
grep -r "console\." backend/src --exclude-dir=__tests__ --exclude-dir=node_modules

# 2. Start server and verify logs are created
npm run dev
ls -la logs/

# 3. Make test requests and verify logging
curl http://localhost:3000/health
cat logs/combined-*.log | tail -20

# 4. Verify sensitive data is redacted
# Make request with password
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"secret123"}'

# Check logs don't contain password
cat logs/combined-*.log | grep -i password
```

### Success Criteria

- [ ] Zero console.log/console.error in src/ (excluding tests)
- [ ] Logs directory created with rotating files
- [ ] Request IDs in all log entries
- [ ] Sensitive data redacted in logs
- [ ] HTTP requests logged with Morgan
- [ ] Log levels working correctly (debug in dev, info in prod)

---

## Phase 2: Input Validation & Sanitization (Week 1, Days 3-4)
**Duration:** 12-16 hours  
**Priority:** Prevent XSS and injection attacks

### Issue 2.2: Missing Input Sanitization

**Current State:** No HTML/script sanitization on user inputs  
**Target State:** All user inputs sanitized and validated

### Implementation Steps

#### Step 2.1: Install Sanitization Libraries (1 hour)

```bash
cd backend
npm install dompurify jsdom validator
npm install --save-dev @types/dompurify @types/validator

cd ../frontend
npm install dompurify
npm install --save-dev @types/dompurify
```

#### Step 2.2: Create Sanitization Utility (2 hours)

Create `backend/src/utils/sanitization.ts`:

```typescript
import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';

export class SanitizationUtils {
  /**
   * Sanitize HTML content - removes scripts and dangerous tags
   */
  static sanitizeHtml(input: string): string {
    if (!input) return '';
    
    return DOMPurify.sanitize(input, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
      ALLOWED_ATTR: [],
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
    
    const sanitized = validator.normalizeEmail(email) || '';
    return validator.isEmail(sanitized) ? sanitized : '';
  }

  /**
   * Sanitize phone number
   */
  static sanitizePhone(phone: string): string {
    if (!phone) return '';
    
    // Remove all non-numeric characters except +
    return phone.replace(/[^\d+]/g, '');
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
      plainText?: string[]; // Fields that should be plain text
    } = {}
  ): T {
    const { allowHtml = [], plainText = [] } = options;
    const sanitized = { ...obj };

    for (const key in sanitized) {
      const value = sanitized[key];

      if (typeof value === 'string') {
        if (allowHtml.includes(key)) {
          sanitized[key] = this.sanitizeHtml(value) as any;
        } else if (plainText.includes(key) || !allowHtml.includes(key)) {
          sanitized[key] = this.sanitizePlainText(value) as any;
        }
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeObject(value, options);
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
}
```

#### Step 2.3: Create Validation Middleware (3 hours)

Create `backend/src/middleware/validation.middleware.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { SanitizationUtils } from '../utils/sanitization';
import logger from '../utils/logger';

/**
 * Middleware to check validation results
 */
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logger.warn('Validation failed', {
      requestId: req.requestId,
      path: req.path,
      errors: errors.array(),
    });

    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        details: errors.array().map(err => ({
          field: err.type === 'field' ? err.path : 'unknown',
          message: err.msg,
        })),
      },
    });
    return;
  }

  next();
};

/**
 * Middleware to sanitize request body
 */
export const sanitizeBody = (options: {
  allowHtml?: string[];
  plainText?: string[];
  maxLengths?: Record<string, number>;
} = {}) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      // Sanitize all string fields
      req.body = SanitizationUtils.sanitizeObject(req.body, {
        allowHtml: options.allowHtml,
        plainText: options.plainText,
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
      });
    }

    next();
  };
};

/**
 * Common validation chains
 */
export const commonValidations = {
  email: () => [
    // Email validation is handled in controllers
  ],
  
  phone: () => [
    // Phone validation
  ],
  
  url: () => [
    // URL validation
  ],
};
```

#### Step 2.4: Update Controllers with Sanitization (4-6 hours)

Update `backend/src/controllers/auth.controller.ts`:

```typescript
import { SanitizationUtils } from '../utils/sanitization';

static async register(req: Request, res: Response): Promise<void> {
  try {
    // Sanitize inputs
    const email = SanitizationUtils.sanitizeEmail(req.body.email);
    const name = SanitizationUtils.sanitizePlainText(req.body.name);
    const password = req.body.password; // Don't sanitize passwords
    const role = req.body.role;

    // Validate required fields
    if (!email || !password || !name || !role) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields',
        },
      });
      return;
    }

    // Truncate name to reasonable length
    const truncatedName = SanitizationUtils.truncate(name, 255);

    // ... rest of registration logic
  }
}
```

Update `backend/src/controllers/petListing.controller.ts`:

```typescript
static async createListing(req: Request, res: Response): Promise<void> {
  try {
    const sanitizedData = {
      name: SanitizationUtils.sanitizePlainText(req.body.name),
      species: req.body.species,
      breed: SanitizationUtils.sanitizePlainText(req.body.breed || ''),
      // Allow some HTML in description but sanitize
      description: SanitizationUtils.sanitizeHtml(req.body.description),
      location: SanitizationUtils.sanitizePlainText(req.body.location),
      // ... other fields
    };

    // Apply length limits
    sanitizedData.name = SanitizationUtils.truncate(sanitizedData.name, 255);
    sanitizedData.description = SanitizationUtils.truncate(sanitizedData.description, 5000);

    // ... rest of creation logic
  }
}
```

#### Step 2.5: Add Frontend Sanitization (2 hours)

Create `frontend/src/lib/sanitization.ts`:

```typescript
import DOMPurify from 'dompurify';

export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: [],
  });
};

export const sanitizePlainText = (text: string): string => {
  return DOMPurify.sanitize(text, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
};

// Use when displaying user-generated content
export const SafeHtml: React.FC<{ html: string }> = ({ html }) => {
  return (
    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
  );
};
```

### Testing & Verification

Create `backend/src/__tests__/sanitization.test.ts`:

```typescript
import { SanitizationUtils } from '../utils/sanitization';

describe('SanitizationUtils', () => {
  describe('sanitizeHtml', () => {
    it('should remove script tags', () => {
      const input = '<p>Hello</p><script>alert("xss")</script>';
      const result = SanitizationUtils.sanitizeHtml(input);
      expect(result).not.toContain('<script>');
      expect(result).toContain('<p>Hello</p>');
    });

    it('should remove event handlers', () => {
      const input = '<p onclick="alert(1)">Click me</p>';
      const result = SanitizationUtils.sanitizeHtml(input);
      expect(result).not.toContain('onclick');
    });

    it('should allow safe tags', () => {
      const input = '<p><strong>Bold</strong> and <em>italic</em></p>';
      const result = SanitizationUtils.sanitizeHtml(input);
      expect(result).toContain('<strong>');
      expect(result).toContain('<em>');
    });
  });

  describe('sanitizePlainText', () => {
    it('should strip all HTML', () => {
      const input = '<p>Hello <strong>World</strong></p>';
      const result = SanitizationUtils.sanitizePlainText(input);
      expect(result).toBe('Hello World');
    });
  });

  describe('sanitizeEmail', () => {
    it('should normalize valid email', () => {
      const input = '  Test@Example.COM  ';
      const result = SanitizationUtils.sanitizeEmail(input);
      expect(result).toBe('test@example.com');
    });

    it('should return empty for invalid email', () => {
      const input = 'not-an-email';
      const result = SanitizationUtils.sanitizeEmail(input);
      expect(result).toBe('');
    });
  });
});
```

Run tests:
```bash
npm test -- sanitization.test.ts
```

### Success Criteria

- [ ] All user inputs sanitized before processing
- [ ] XSS payloads blocked in testing
- [ ] HTML allowed only in designated fields (descriptions)
- [ ] Email and phone numbers normalized
- [ ] Length limits enforced
- [ ] Frontend sanitization for display
- [ ] All sanitization tests passing

---

## Phase 3: Password Security Enhancement (Week 2, Days 1-2)
**Duration:** 8-12 hours  
**Priority:** Strengthen authentication security

### Issue 2.3: Weak Password Requirements

**Current State:** No special characters, no password history  
**Target State:** Strong password policy with history tracking

### Implementation Steps

#### Step 3.1: Update Password Validation (2 hours)

Update `backend/src/utils/password.ts`:

```typescript
import bcrypt from 'bcrypt';
import { db } from '../database/connection';

const SALT_ROUNDS = 12; // Increased from 10
const PASSWORD_HISTORY_COUNT = 5;

export class PasswordUtils {
  /**
   * Hash a plain text password using bcrypt
   */
  static async hash(password: string): Promise<string> {
    return await bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Compare a plain text password with a hashed password
   */
  static async compare(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Enhanced password strength validation
   * Requirements:
   * - At least 12 characters (increased from 8)
   * - Contains at least one uppercase letter
   * - Contains at least one lowercase letter
   * - Contains at least one number
   * - Contains at least one special character
   * - Not a common password
   */
  static validateStrength(password: string): { valid: boolean; message?: string } {
    // Length check
    if (password.length < 12) {
      return { 
        valid: false, 
        message: 'Password must be at least 12 characters long' 
      };
    }

    // Maximum length check (prevent DoS)
    if (password.length > 128) {
      return { 
        valid: false, 
        message: 'Password must not exceed 128 characters' 
      };
    }

    // Uppercase check
    if (!/[A-Z]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one uppercase letter' 
      };
    }

    // Lowercase check
    if (!/[a-z]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one lowercase letter' 
      };
    }

    // Number check
    if (!/[0-9]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one number' 
      };
    }

    // Special character check
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one special character (!@#$%^&*...)' 
      };
    }

    // Check against common passwords
    if (this.isCommonPassword(password)) {
      return { 
        valid: false, 
        message: 'This password is too common. Please choose a more unique password' 
      };
    }

    // Check for sequential characters
    if (this.hasSequentialCharacters(password)) {
      return { 
        valid: false, 
        message: 'Password should not contain sequential characters (e.g., 123, abc)' 
      };
    }

    // Check for repeated characters
    if (this.hasRepeatedCharacters(password)) {
      return { 
        valid: false, 
        message: 'Password should not contain repeated characters (e.g., aaa, 111)' 
      };
    }

    return { valid: true };
  }

  /**
   * Check if password is in common password list
   */
  private static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password', 'password123', '12345678', 'qwerty', 'abc123',
      'monkey', '1234567', 'letmein', 'trustno1', 'dragon',
      'baseball', 'iloveyou', 'master', 'sunshine', 'ashley',
      'bailey', 'passw0rd', 'shadow', '123123', '654321',
      'superman', 'qazwsx', 'michael', 'football', 'welcome',
      'jesus', 'ninja', 'mustang', 'password1', '123456789',
      // Add more common passwords
    ];

    const lowerPassword = password.toLowerCase();
    return commonPasswords.some(common => lowerPassword.includes(common));
  }

  /**
   * Check for sequential characters
   */
  private static hasSequentialCharacters(password: string): boolean {
    const sequences = [
      '0123456789', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'
    ];

    const lowerPassword = password.toLowerCase();

    for (const sequence of sequences) {
      for (let i = 0; i < sequence.length - 2; i++) {
        const seq = sequence.substring(i, i + 3);
        if (lowerPassword.includes(seq)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check for repeated characters
   */
  private static hasRepeatedCharacters(password: string): boolean {
    const regex = /(.)\1{2,}/; // 3 or more repeated characters
    return regex.test(password);
  }

  /**
   * Check if password was used recently
   */
  static async isPasswordReused(userId: string, newPassword: string): Promise<boolean> {
    try {
      const query = `
        SELECT password_hash 
        FROM password_history 
        WHERE user_id = $1 
        ORDER BY created_at DESC 
        LIMIT $2
      `;

      const result = await db.query(query, [userId, PASSWORD_HISTORY_COUNT]);

      for (const row of result.rows) {
        const isMatch = await this.compare(newPassword, row.password_hash);
        if (isMatch) {
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error('Error checking password history:', error);
      return false;
    }
  }

  /**
   * Save password to history
   */
  static async savePasswordHistory(userId: string, passwordHash: string): Promise<void> {
    try {
      // Insert new password history
      const insertQuery = `
        INSERT INTO password_history (user_id, password_hash)
        VALUES ($1, $2)
      `;
      await db.query(insertQuery, [userId, passwordHash]);

      // Keep only last N passwords
      const deleteQuery = `
        DELETE FROM password_history
        WHERE user_id = $1
        AND id NOT IN (
          SELECT id FROM password_history
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        )
      `;
      await db.query(deleteQuery, [userId, PASSWORD_HISTORY_COUNT]);
    } catch (error) {
      console.error('Error saving password history:', error);
    }
  }

  /**
   * Calculate password strength score (0-100)
   */
  static calculateStrength(password: string): {
    score: number;
    feedback: string[];
  } {
    let score = 0;
    const feedback: string[] = [];

    // Length scoring
    if (password.length >= 12) score += 20;
    else if (password.length >= 10) score += 15;
    else if (password.length >= 8) score += 10;
    else feedback.push('Password is too short');

    // Character variety
    if (/[a-z]/.test(password)) score += 15;
    else feedback.push('Add lowercase letters');

    if (/[A-Z]/.test(password)) score += 15;
    else feedback.push('Add uppercase letters');

    if (/[0-9]/.test(password)) score += 15;
    else feedback.push('Add numbers');

    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 20;
    else feedback.push('Add special characters');

    // Complexity bonus
    const uniqueChars = new Set(password).size;
    if (uniqueChars > password.length * 0.7) score += 15;

    return { score: Math.min(score, 100), feedback };
  }
}
```

#### Step 3.2: Create Password History Migration (1 hour)

Create `backend/src/database/migrations/003_password_history.sql`:

```sql
-- Password History Table
CREATE TABLE IF NOT EXISTS password_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_password_history_user_id ON password_history(user_id);
CREATE INDEX idx_password_history_created_at ON password_history(created_at);

-- Add password change tracking to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_expires_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS force_password_change BOOLEAN DEFAULT false;

-- Function to update password_changed_at
CREATE OR REPLACE FUNCTION update_password_changed_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN
    NEW.password_changed_at = CURRENT_TIMESTAMP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update password_changed_at
DROP TRIGGER IF EXISTS trigger_update_password_changed_at ON users;
CREATE TRIGGER trigger_update_password_changed_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_password_changed_at();
```

Run migration:
```bash
npm run migrate
```

#### Step 3.3: Update User Model (2 hours)

Update `backend/src/models/user.model.ts`:

```typescript
static async create(userData: CreateUserDTO): Promise<User> {
  try {
    // Validate password strength
    const passwordValidation = PasswordUtils.validateStrength(userData.password);
    if (!passwordValidation.valid) {
      throw new ValidationError(passwordValidation.message || 'Invalid password');
    }

    // Hash password
    const passwordHash = await PasswordUtils.hash(userData.password);

    const query = `
      INSERT INTO users (email, password_hash, name, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email, name, role, is_active, created_at, updated_at
    `;

    const result = await db.query(query, [
      userData.email,
      passwordHash,
      userData.name,
      userData.role,
    ]);

    const user = result.rows[0];

    // Save to password history
    await PasswordUtils.savePasswordHistory(user.id, passwordHash);

    return user;
  } catch (error: any) {
    if (error.code === '23505') {
      throw new ValidationError('Email already exists');
    }
    throw error;
  }
}

/**
 * Change user password
 */
static async changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  try {
    // Get current user
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Verify current password
    const isValid = await PasswordUtils.compare(currentPassword, user.password_hash);
    if (!isValid) {
      throw new ValidationError('Current password is incorrect');
    }

    // Validate new password strength
    const passwordValidation = PasswordUtils.validateStrength(newPassword);
    if (!passwordValidation.valid) {
      throw new ValidationError(passwordValidation.message || 'Invalid password');
    }

    // Check password history
    const isReused = await PasswordUtils.isPasswordReused(userId, newPassword);
    if (isReused) {
      throw new ValidationError(
        `Password was used recently. Please choose a different password. ` +
        `You cannot reuse your last ${PASSWORD_HISTORY_COUNT} passwords.`
      );
    }

    // Hash new password
    const passwordHash = await PasswordUtils.hash(newPassword);

    // Update password
    const query = `
      UPDATE users
      SET password_hash = $1, 
          force_password_change = false,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;
    await db.query(query, [passwordHash, userId]);

    // Save to password history
    await PasswordUtils.savePasswordHistory(userId, passwordHash);

    logger.info('Password changed successfully', { userId });
  } catch (error) {
    logger.error('Failed to change password', { userId, error });
    throw error;
  }
}
```

#### Step 3.4: Add Password Change Endpoint (2 hours)

Update `backend/src/controllers/user.controller.ts`:

```typescript
/**
 * Change password
 * POST /api/users/change-password
 */
static async changePassword(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
      });
      return;
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Current password and new password are required',
        },
      });
      return;
    }

    // Change password
    await UserModel.changePassword(userId, currentPassword, newPassword);

    logger.info('Password changed', { userId });

    res.status(200).json({
      message: 'Password changed successfully',
    });
  } catch (error: any) {
    if (error instanceof ValidationError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
        },
      });
      return;
    }

    logger.error('Change password error', { error });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to change password',
      },
    });
  }
}

/**
 * Get password strength
 * POST /api/users/password-strength
 */
static async checkPasswordStrength(req: Request, res: Response): Promise<void> {
  try {
    const { password } = req.body;

    if (!password) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Password is required',
        },
      });
      return;
    }

    const validation = PasswordUtils.validateStrength(password);
    const strength = PasswordUtils.calculateStrength(password);

    res.status(200).json({
      valid: validation.valid,
      message: validation.message,
      strength: {
        score: strength.score,
        feedback: strength.feedback,
      },
    });
  } catch (error: any) {
    logger.error('Check password strength error', { error });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to check password strength',
      },
    });
  }
}
```

Add routes in `backend/src/routes/user.routes.ts`:

```typescript
router.post('/change-password', authenticate, UserController.changePassword);
router.post('/password-strength', UserController.checkPasswordStrength);
```

#### Step 3.5: Add Frontend Password Strength Meter (2-3 hours)

Create `frontend/src/components/ui/PasswordStrengthMeter.tsx`:

```typescript
'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

interface PasswordStrengthMeterProps {
  password: string;
  onValidationChange?: (isValid: boolean) => void;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  onValidationChange,
}) => {
  const [strength, setStrength] = useState<{
    score: number;
    feedback: string[];
    valid: boolean;
    message?: string;
  } | null>(null);

  useEffect(() => {
    if (!password) {
      setStrength(null);
      onValidationChange?.(false);
      return;
    }

    const checkStrength = async () => {
      try {
        const response = await apiClient.post('/api/users/password-strength', {
          password,
        });
        setStrength(response.data);
        onValidationChange?.(response.data.valid);
      } catch (error) {
        console.error('Failed to check password strength:', error);
      }
    };

    const debounce = setTimeout(checkStrength, 300);
    return () => clearTimeout(debounce);
  }, [password, onValidationChange]);

  if (!password || !strength) return null;

  const getStrengthColor = (score: number) => {
    if (score < 40) return 'bg-red-500';
    if (score < 60) return 'bg-orange-500';
    if (score < 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthLabel = (score: number) => {
    if (score < 40) return 'Weak';
    if (score < 60) return 'Fair';
    if (score < 80) return 'Good';
    return 'Strong';
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${getStrengthColor(strength.strength.score)}`}
            style={{ width: `${strength.strength.score}%` }}
          />
        </div>
        <span className="text-sm font-medium">
          {getStrengthLabel(strength.strength.score)}
        </span>
      </div>

      {!strength.valid && strength.message && (
        <p className="text-sm text-red-600">{strength.message}</p>
      )}

      {strength.strength.feedback.length > 0 && (
        <ul className="text-sm text-gray-600 space-y-1">
          {strength.strength.feedback.map((item, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="text-orange-500">•</span>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

### Testing & Verification

Create `backend/src/__tests__/password.test.ts`:

```typescript
import { PasswordUtils } from '../utils/password';

describe('PasswordUtils', () => {
  describe('validateStrength', () => {
    it('should reject passwords shorter than 12 characters', () => {
      const result = PasswordUtils.validateStrength('Short1!');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('12 characters');
    });

    it('should reject passwords without uppercase', () => {
      const result = PasswordUtils.validateStrength('lowercase123!');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('uppercase');
    });

    it('should reject passwords without special characters', () => {
      const result = PasswordUtils.validateStrength('Password123');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('special character');
    });

    it('should reject common passwords', () => {
      const result = PasswordUtils.validateStrength('Password123!');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('common');
    });

    it('should reject sequential characters', () => {
      const result = PasswordUtils.validateStrength('Abc123456!@#');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('sequential');
    });

    it('should accept strong passwords', () => {
      const result = PasswordUtils.validateStrength('MyStr0ng!P@ssw0rd');
      expect(result.valid).toBe(true);
    });
  });

  describe('calculateStrength', () => {
    it('should give high score to strong passwords', () => {
      const result = PasswordUtils.calculateStrength('MyStr0ng!P@ssw0rd#2024');
      expect(result.score).toBeGreaterThan(80);
    });

    it('should give low score to weak passwords', () => {
      const result = PasswordUtils.calculateStrength('pass');
      expect(result.score).toBeLessThan(40);
    });
  });
});
```

### Success Criteria

- [ ] Minimum 12 characters enforced
- [ ] Special character requirement enforced
- [ ] Common passwords rejected
- [ ] Sequential/repeated characters rejected
- [ ] Password history tracking working
- [ ] Cannot reuse last 5 passwords
- [ ] Password strength meter in frontend
- [ ] All password tests passing

---

## Phase 4: CSRF Protection & Rate Limiting (Week 2, Days 3-4)
**Duration:** 10-14 hours  
**Priority:** Prevent automated attacks

### Issue 2.4: Missing CSRF Protection
### Issue 2.1 (from Critical): Missing Rate Limiting

**Current State:** No CSRF tokens, no rate limiting  
**Target State:** CSRF protection on state-changing operations, rate limiting on all endpoints

### Implementation Steps

#### Step 4.1: Install Dependencies (1 hour)

```bash
cd backend
npm install express-rate-limit rate-limit-redis ioredis
npm install --save-dev @types/ioredis

# Optional: Install Redis locally for development
# macOS: brew install redis
# Ubuntu: sudo apt-get install redis-server
```

#### Step 4.2: Configure Redis Connection (2 hours)

Create `backend/src/config/redis.ts`:

```typescript
import Redis from 'ioredis';
import config from './index';
import logger from '../utils/logger';

let redisClient: Redis | null = null;

export const getRedisClient = (): Redis | null => {
  if (!config.redis.enabled) {
    logger.warn('Redis is disabled, rate limiting will use memory store');
    return null;
  }

  if (!redisClient) {
    try {
      redisClient = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        password: config.redis.password,
        db: config.redis.db,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3,
      });

      redisClient.on('connect', () => {
        logger.info('Redis connected successfully');
      });

      redisClient.on('error', (error) => {
        logger.error('Redis connection error', { error });
      });

      redisClient.on('close', () => {
        logger.warn('Redis connection closed');
      });
    } catch (error) {
      logger.error('Failed to create Redis client', { error });
      return null;
    }
  }

  return redisClient;
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
};
```

Update `backend/src/config/index.ts`:

```typescript
interface Config {
  // ... existing config
  redis: {
    enabled: boolean;
    host: string;
    port: number;
    password?: string;
    db: number;
  };
}

const config: Config = {
  // ... existing config
  redis: {
    enabled: process.env.REDIS_ENABLED === 'true',
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0', 10),
  },
};
```

Update `backend/.env.example`:

```env
# Redis Configuration (for rate limiting and caching)
REDIS_ENABLED=false
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

#### Step 4.3: Implement Rate Limiting Middleware (3 hours)

Create `backend/src/middleware/rateLimiter.middleware.ts`:

```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../config/redis';
import logger from '../utils/logger';

/**
 * Create rate limiter with Redis or memory store
 */
const createRateLimiter = (options: {
  windowMs: number;
  max: number;
  message: string;
  skipSuccessfulRequests?: boolean;
  keyGenerator?: (req: any) => string;
}) => {
  const redisClient = getRedisClient();

  const limiterConfig: any = {
    windowMs: options.windowMs,
    max: options.max,
    message: {
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: options.message,
      },
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
    keyGenerator: options.keyGenerator || ((req) => req.ip),
    handler: (req, res) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        path: req.path,
        userId: req.user?.userId,
      });

      res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: options.message,
          retryAfter: Math.ceil(options.windowMs / 1000),
        },
      });
    },
  };

  // Use Redis store if available
  if (redisClient) {
    limiterConfig.store = new RedisStore({
      client: redisClient,
      prefix: 'rl:',
    });
    logger.info('Rate limiter using Redis store');
  } else {
    logger.warn('Rate limiter using memory store (not recommended for production)');
  }

  return rateLimit(limiterConfig);
};

/**
 * Strict rate limiter for authentication endpoints
 * 5 requests per 15 minutes per IP
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
  skipSuccessfulRequests: false,
});

/**
 * Moderate rate limiter for API endpoints
 * 100 requests per 15 minutes per IP
 */
export const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests. Please try again later.',
  skipSuccessfulRequests: true,
});

/**
 * Strict rate limiter for password reset
 * 3 requests per hour per IP
 */
export const passwordResetRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: 'Too many password reset attempts. Please try again in 1 hour.',
  skipSuccessfulRequests: false,
});

/**
 * Rate limiter for file uploads
 * 10 uploads per hour per user
 */
export const uploadRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: 'Too many file uploads. Please try again later.',
  skipSuccessfulRequests: false,
  keyGenerator: (req) => req.user?.userId || req.ip,
});

/**
 * Rate limiter for donations
 * 5 donations per hour per user
 */
export const donationRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: 'Too many donation attempts. Please try again later.',
  skipSuccessfulRequests: false,
  keyGenerator: (req) => req.user?.userId || req.ip,
});

/**
 * Rate limiter for application submissions
 * 10 applications per day per user
 */
export const applicationRateLimiter = createRateLimiter({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 10,
  message: 'Too many application submissions. Please try again tomorrow.',
  skipSuccessfulRequests: false,
  keyGenerator: (req) => req.user?.userId || req.ip,
});

/**
 * Global rate limiter for all requests
 * 1000 requests per 15 minutes per IP
 */
export const globalRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000,
  message: 'Too many requests from this IP. Please try again later.',
  skipSuccessfulRequests: true,
});
```

#### Step 4.4: Apply Rate Limiters (2 hours)

Update `backend/src/index.ts`:

```typescript
import {
  globalRateLimiter,
  apiRateLimiter,
} from './middleware/rateLimiter.middleware';

// Apply global rate limiter first
app.use(globalRateLimiter);

// Apply API rate limiter to all API routes
app.use('/api', apiRateLimiter);

// ... rest of middleware
```

Update `backend/src/routes/auth.routes.ts`:

```typescript
import {
  authRateLimiter,
  passwordResetRateLimiter,
} from '../middleware/rateLimiter.middleware';

// Apply strict rate limiting to auth endpoints
router.post('/register', authRateLimiter, AuthController.register);
router.post('/login', authRateLimiter, AuthController.login);
router.post('/forgot-password', passwordResetRateLimiter, AuthController.forgotPassword);
router.post('/reset-password', passwordResetRateLimiter, AuthController.resetPassword);
```

Update `backend/src/routes/donation.routes.ts`:

```typescript
import { donationRateLimiter } from '../middleware/rateLimiter.middleware';

router.post('/', authenticate, donationRateLimiter, DonationController.createDonation);
```

Update `backend/src/routes/application.routes.ts`:

```typescript
import { applicationRateLimiter } from '../middleware/rateLimiter.middleware';

router.post('/', authenticate, applicationRateLimiter, ApplicationController.createApplication);
```

#### Step 4.5: Implement CSRF Protection (3 hours)

Create `backend/src/middleware/csrf.middleware.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { getRedisClient } from '../config/redis';
import logger from '../utils/logger';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_TOKEN_EXPIRY = 60 * 60; // 1 hour

declare global {
  namespace Express {
    interface Request {
      csrfToken?: () => string;
    }
  }
}

/**
 * Generate CSRF token
 */
const generateToken = (): string => {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
};

/**
 * Store CSRF token in Redis or memory
 */
const storeToken = async (sessionId: string, token: string): Promise<void> => {
  const redis = getRedisClient();
  
  if (redis) {
    await redis.setex(`csrf:${sessionId}`, CSRF_TOKEN_EXPIRY, token);
  } else {
    // Fallback to in-memory storage (not recommended for production)
    // In production, you should use Redis or database
    if (!global.csrfTokens) {
      global.csrfTokens = new Map();
    }
    global.csrfTokens.set(sessionId, {
      token,
      expiresAt: Date.now() + (CSRF_TOKEN_EXPIRY * 1000),
    });
  }
};

/**
 * Retrieve CSRF token from storage
 */
const retrieveToken = async (sessionId: string): Promise<string | null> => {
  const redis = getRedisClient();
  
  if (redis) {
    return await redis.get(`csrf:${sessionId}`);
  } else {
    if (!global.csrfTokens) {
      return null;
    }
    const stored = global.csrfTokens.get(sessionId);
    if (stored && stored.expiresAt > Date.now()) {
      return stored.token;
    }
    return null;
  }
};

/**
 * Get session ID from request (use user ID or generate from IP)
 */
const getSessionId = (req: Request): string => {
  if (req.user?.userId) {
    return req.user.userId;
  }
  // Fallback to IP-based session for unauthenticated requests
  return crypto.createHash('sha256').update(req.ip || 'unknown').digest('hex');
};

/**
 * Middleware to generate and attach CSRF token
 */
export const csrfProtection = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sessionId = getSessionId(req);

    // Attach token generator function to request
    req.csrfToken = () => {
      const token = generateToken();
      storeToken(sessionId, token).catch(err => {
        logger.error('Failed to store CSRF token', { error: err });
      });
      return token;
    };

    // For state-changing methods, verify token
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const token = req.headers['x-csrf-token'] as string || req.body._csrf;

      if (!token) {
        res.status(403).json({
          error: {
            code: 'CSRF_TOKEN_MISSING',
            message: 'CSRF token is required',
          },
        });
        return;
      }

      const storedToken = await retrieveToken(sessionId);

      if (!storedToken || storedToken !== token) {
        logger.warn('CSRF token validation failed', {
          sessionId,
          ip: req.ip,
          path: req.path,
        });

        res.status(403).json({
          error: {
            code: 'CSRF_TOKEN_INVALID',
            message: 'Invalid CSRF token',
          },
        });
        return;
      }
    }

    next();
  } catch (error) {
    logger.error('CSRF middleware error', { error });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'CSRF protection error',
      },
    });
  }
};

/**
 * Endpoint to get CSRF token
 */
export const getCsrfToken = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.csrfToken) {
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'CSRF token generator not available',
        },
      });
      return;
    }

    const token = req.csrfToken();

    res.status(200).json({
      csrfToken: token,
    });
  } catch (error) {
    logger.error('Failed to generate CSRF token', { error });
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to generate CSRF token',
      },
    });
  }
};
```

#### Step 4.6: Apply CSRF Protection (1 hour)

Update `backend/src/index.ts`:

```typescript
import { csrfProtection, getCsrfToken } from './middleware/csrf.middleware';

// Apply CSRF protection to all routes (after authentication)
app.use(csrfProtection);

// Endpoint to get CSRF token
app.get('/api/csrf-token', getCsrfToken);
```

#### Step 4.7: Update Frontend to Use CSRF Tokens (2 hours)

Update `frontend/src/lib/api.ts`:

```typescript
class ApiClient {
  private client: AxiosInstance;
  private csrfToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    // Request interceptor to add auth token and CSRF token
    this.client.interceptors.request.use(
      async (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add CSRF token for state-changing requests
        if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
          if (!this.csrfToken) {
            await this.fetchCsrfToken();
          }
          if (this.csrfToken) {
            config.headers['X-CSRF-Token'] = this.csrfToken;
          }
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 403) {
          const errorData = error.response.data as any;
          if (errorData?.error?.code === 'CSRF_TOKEN_INVALID') {
            // Refresh CSRF token and retry
            await this.fetchCsrfToken();
            if (error.config) {
              return this.client.request(error.config);
            }
          }
        }
        
        if (error.response?.status === 401) {
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  private async fetchCsrfToken(): Promise<void> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/csrf-token`, {
        withCredentials: true,
      });
      this.csrfToken = response.data.csrfToken;
    } catch (error) {
      console.error('Failed to fetch CSRF token:', error);
    }
  }

  // ... rest of the class
}
```

### Testing & Verification

#### Test Rate Limiting

```bash
# Test auth rate limiting (should block after 5 attempts)
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}' \
    -w "\nStatus: %{http_code}\n"
  sleep 1
done

# Verify rate limit headers
curl -I http://localhost:3000/api/auth/login

# Test API rate limiting
for i in {1..105}; do
  curl http://localhost:3000/api/listings -w "\nStatus: %{http_code}\n"
done
```

#### Test CSRF Protection

```bash
# Get CSRF token
TOKEN=$(curl -s http://localhost:3000/api/csrf-token | jq -r '.csrfToken')

# Try request without CSRF token (should fail)
curl -X POST http://localhost:3000/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"listing_id":"123"}' \
  -w "\nStatus: %{http_code}\n"

# Try request with CSRF token (should succeed)
curl -X POST http://localhost:3000/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "X-CSRF-Token: $TOKEN" \
  -d '{"listing_id":"123"}' \
  -w "\nStatus: %{http_code}\n"
```

### Success Criteria

- [ ] Rate limiting active on all endpoints
- [ ] Auth endpoints limited to 5 requests per 15 minutes
- [ ] Password reset limited to 3 requests per hour
- [ ] Donations limited to 5 per hour
- [ ] Applications limited to 10 per day
- [ ] Rate limit headers present in responses
- [ ] CSRF tokens required for state-changing operations
- [ ] CSRF tokens automatically refreshed on expiry
- [ ] Redis integration working (if enabled)
- [ ] Memory fallback working (for development)

---

## Phase 5: Payment Integration & File Security (Week 3, Days 1-3)
**Duration:** 16-20 hours  
**Priority:** Complete critical business functionality

### Issue 2.5: Hardcoded M-Pesa Credentials
### Issue 2.6: Missing File Upload Validation

**Current State:** M-Pesa incomplete, file uploads only check MIME types  
**Target State:** Complete M-Pesa integration with webhook verification, comprehensive file validation

### Implementation Steps

#### Step 5.1: Complete M-Pesa Integration (8-10 hours)

Create `backend/src/services/mpesa.service.ts`:

```typescript
import axios from 'axios';
import crypto from 'crypto';
import config from '../config';
import logger from '../utils/logger';
import { db } from '../database/connection';

interface MpesaAuthResponse {
  access_token: string;
  expires_in: string;
}

interface MpesaStkPushRequest {
  amount: number;
  phoneNumber: string;
  accountReference: string;
  transactionDesc: string;
  callbackUrl: string;
}

interface MpesaStkPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

export class MpesaService {
  private static accessToken: string | null = null;
  private static tokenExpiry: number = 0;

  /**
   * Get M-Pesa access token
   */
  private static async getAccessToken(): Promise<string> {
    try {
      // Return cached token if still valid
      if (this.accessToken && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const auth = Buffer.from(
        `${config.payment.mpesa.consumerKey}:${config.payment.mpesa.consumerSecret}`
      ).toString('base64');

      const response = await axios.get<MpesaAuthResponse>(
        `${config.payment.mpesa.apiUrl}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${auth}`,
          },
        }
      );

      this.accessToken = response.data.access_token;
      // Set expiry to 5 minutes before actual expiry for safety
      this.tokenExpiry = Date.now() + (parseInt(response.data.expires_in) - 300) * 1000;

      logger.info('M-Pesa access token obtained');
      return this.accessToken;
    } catch (error: any) {
      logger.error('Failed to get M-Pesa access token', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error('Failed to authenticate with M-Pesa');
    }
  }

  /**
   * Initiate STK Push (Lipa Na M-Pesa Online)
   */
  static async initiateStkPush(request: MpesaStkPushRequest): Promise<MpesaStkPushResponse> {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.generateTimestamp();
      const password = this.generatePassword(timestamp);

      // Format phone number (remove leading 0, add 254)
      const formattedPhone = this.formatPhoneNumber(request.phoneNumber);

      const payload = {
        BusinessShortCode: config.payment.mpesa.shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(request.amount),
        PartyA: formattedPhone,
        PartyB: config.payment.mpesa.shortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: request.callbackUrl,
        AccountReference: request.accountReference,
        TransactionDesc: request.transactionDesc,
      };

      logger.info('Initiating M-Pesa STK Push', {
        amount: request.amount,
        phone: formattedPhone,
        reference: request.accountReference,
      });

      const response = await axios.post<MpesaStkPushResponse>(
        `${config.payment.mpesa.apiUrl}/mpesa/stkpush/v1/processrequest`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.info('M-Pesa STK Push initiated', {
        merchantRequestId: response.data.MerchantRequestID,
        checkoutRequestId: response.data.CheckoutRequestID,
      });

      return response.data;
    } catch (error: any) {
      logger.error('M-Pesa STK Push failed', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error('Failed to initiate M-Pesa payment');
    }
  }

  /**
   * Verify webhook signature
   */
  static verifyWebhookSignature(payload: string, signature: string): boolean {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', config.payment.mpesa.webhookSecret)
        .update(payload)
        .digest('base64');

      return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      );
    } catch (error) {
      logger.error('Webhook signature verification failed', { error });
      return false;
    }
  }

  /**
   * Process M-Pesa callback
   */
  static async processCallback(callbackData: any): Promise<void> {
    try {
      const { Body } = callbackData;
      const { stkCallback } = Body;

      const {
        MerchantRequestID,
        CheckoutRequestID,
        ResultCode,
        ResultDesc,
        CallbackMetadata,
      } = stkCallback;

      logger.info('Processing M-Pesa callback', {
        merchantRequestId: MerchantRequestID,
        checkoutRequestId: CheckoutRequestID,
        resultCode: ResultCode,
      });

      // Extract transaction details
      let amount = 0;
      let mpesaReceiptNumber = '';
      let transactionDate = '';
      let phoneNumber = '';

      if (CallbackMetadata && CallbackMetadata.Item) {
        for (const item of CallbackMetadata.Item) {
          switch (item.Name) {
            case 'Amount':
              amount = item.Value;
              break;
            case 'MpesaReceiptNumber':
              mpesaReceiptNumber = item.Value;
              break;
            case 'TransactionDate':
              transactionDate = item.Value;
              break;
            case 'PhoneNumber':
              phoneNumber = item.Value;
              break;
          }
        }
      }

      // Update donation record
      const query = `
        UPDATE donations
        SET 
          status = $1,
          transaction_id = $2,
          payment_method = 'mpesa',
          processed_at = CURRENT_TIMESTAMP,
          payment_metadata = $3
        WHERE mpesa_checkout_request_id = $4
        RETURNING id
      `;

      const status = ResultCode === 0 ? 'completed' : 'failed';
      const metadata = {
        merchantRequestId: MerchantRequestID,
        checkoutRequestId: CheckoutRequestID,
        resultCode: ResultCode,
        resultDesc: ResultDesc,
        mpesaReceiptNumber,
        transactionDate,
        phoneNumber,
      };

      const result = await db.query(query, [
        status,
        mpesaReceiptNumber,
        JSON.stringify(metadata),
        CheckoutRequestID,
      ]);

      if (result.rows.length === 0) {
        logger.warn('No donation found for M-Pesa callback', {
          checkoutRequestId: CheckoutRequestID,
        });
        return;
      }

      logger.info('M-Pesa callback processed successfully', {
        donationId: result.rows[0].id,
        status,
        amount,
      });

      // Send notifications (handled by donation service)
    } catch (error) {
      logger.error('Failed to process M-Pesa callback', { error });
      throw error;
    }
  }

  /**
   * Query transaction status
   */
  static async queryTransactionStatus(checkoutRequestId: string): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.generateTimestamp();
      const password = this.generatePassword(timestamp);

      const payload = {
        BusinessShortCode: config.payment.mpesa.shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      };

      const response = await axios.post(
        `${config.payment.mpesa.apiUrl}/mpesa/stkpushquery/v1/query`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error('Failed to query M-Pesa transaction status', {
        error: error.message,
        checkoutRequestId,
      });
      throw error;
    }
  }

  /**
   * Generate timestamp in M-Pesa format
   */
  private static generateTimestamp(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}${month}${day}${hours}${minutes}${seconds}`;
  }

  /**
   * Generate password for M-Pesa API
   */
  private static generatePassword(timestamp: string): string {
    const data = `${config.payment.mpesa.shortCode}${config.payment.mpesa.passkey}${timestamp}`;
    return Buffer.from(data).toString('base64');
  }

  /**
   * Format phone number for M-Pesa (254XXXXXXXXX)
   */
  private static formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');

    // Remove leading 0 if present
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }

    // Add country code if not present
    if (!cleaned.startsWith('254')) {
      cleaned = '254' + cleaned;
    }

    return cleaned;
  }
}
```

Update `backend/src/config/index.ts`:

```typescript
payment: {
  gateway: process.env.PAYMENT_GATEWAY || 'mpesa',
  mpesa: {
    consumerKey: process.env.MPESA_CONSUMER_KEY || '',
    consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
    shortCode: process.env.MPESA_SHORT_CODE || '',
    passkey: process.env.MPESA_PASSKEY || '',
    apiUrl: process.env.MPESA_API_URL || 'https://sandbox.safaricom.co.ke',
    webhookSecret: process.env.MPESA_WEBHOOK_SECRET || '',
  },
  platformFeePercentage: parseFloat(process.env.PLATFORM_FEE_PERCENTAGE || '5'),
},
```

Create M-Pesa webhook controller `backend/src/controllers/mpesa.controller.ts`:

```typescript
import { Request, Response } from 'express';
import { MpesaService } from '../services/mpesa.service';
import logger from '../utils/logger';

export class MpesaController {
  /**
   * Handle M-Pesa callback
   * POST /api/mpesa/callback
   */
  static async handleCallback(req: Request, res: Response): Promise<void> {
    try {
      // Verify webhook signature
      const signature = req.headers['x-mpesa-signature'] as string;
      const payload = JSON.stringify(req.body);

      if (!MpesaService.verifyWebhookSignature(payload, signature)) {
        logger.warn('Invalid M-Pesa webhook signature', {
          ip: req.ip,
        });

        res.status(401).json({
          ResultCode: 1,
          ResultDesc: 'Invalid signature',
        });
        return;
      }

      // Process callback
      await MpesaService.processCallback(req.body);

      // Respond to M-Pesa
      res.status(200).json({
        ResultCode: 0,
        ResultDesc: 'Success',
      });
    } catch (error) {
      logger.error('M-Pesa callback processing failed', { error });

      res.status(200).json({
        ResultCode: 1,
        ResultDesc: 'Failed to process callback',
      });
    }
  }

  /**
   * Query transaction status
   * GET /api/mpesa/status/:checkoutRequestId
   */
  static async queryStatus(req: Request, res: Response): Promise<void> {
    try {
      const { checkoutRequestId } = req.params;

      const status = await MpesaService.queryTransactionStatus(checkoutRequestId);

      res.status(200).json({
        message: 'Transaction status retrieved',
        status,
      });
    } catch (error) {
      logger.error('Failed to query M-Pesa status', { error });

      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to query transaction status',
        },
      });
    }
  }
}
```

#### Step 5.2: Enhance File Upload Security (6-8 hours)

Install file validation libraries:

```bash
cd backend
npm install file-type
npm install --save-dev @types/file-type
```

Create `backend/src/utils/fileValidation.ts`:

```typescript
import { FileTypeResult, fileTypeFromBuffer } from 'file-type';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import logger from './logger';

interface FileValidationResult {
  valid: boolean;
  error?: string;
  fileInfo?: {
    mimeType: string;
    extension: string;
    size: number;
    hash: string;
  };
}

export class FileValidationUtils {
  // Allowed MIME types and their corresponding extensions
  private static readonly ALLOWED_TYPES = {
    images: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'image/webp': ['.webp'],
    },
    documents: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
  };

  // Maximum file sizes (in bytes)
  private static readonly MAX_SIZES = {
    image: 5 * 1024 * 1024, // 5MB
    document: 10 * 1024 * 1024, // 10MB
  };

  /**
   * Validate uploaded file
   */
  static async validateFile(
    filePath: string,
    category: 'image' | 'document'
  ): Promise<FileValidationResult> {
    try {
      // Check if file exists
      const stats = await fs.stat(filePath);

      // Check file size
      const maxSize = this.MAX_SIZES[category];
      if (stats.size > maxSize) {
        return {
          valid: false,
          error: `File size exceeds maximum allowed size of ${maxSize / 1024 / 1024}MB`,
        };
      }

      // Check for empty files
      if (stats.size === 0) {
        return {
          valid: false,
          error: 'File is empty',
        };
      }

      // Read file buffer for content verification
      const buffer = await fs.readFile(filePath);

      // Verify file type by content (magic bytes)
      const fileType = await fileTypeFromBuffer(buffer);

      if (!fileType) {
        return {
          valid: false,
          error: 'Unable to determine file type',
        };
      }

      // Check if file type is allowed
      const allowedTypes = category === 'image' 
        ? this.ALLOWED_TYPES.images 
        : this.ALLOWED_TYPES.documents;

      if (!Object.keys(allowedTypes).includes(fileType.mime)) {
        return {
          valid: false,
          error: `File type ${fileType.mime} is not allowed`,
        };
      }

      // Verify extension matches content
      const fileExtension = path.extname(filePath).toLowerCase();
      const allowedExtensions = allowedTypes[fileType.mime as keyof typeof allowedTypes];

      if (!allowedExtensions.includes(fileExtension)) {
        return {
          valid: false,
          error: 'File extension does not match file content',
        };
      }

      // Calculate file hash for deduplication
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');

      // Additional checks for images
      if (category === 'image') {
        const imageValidation = await this.validateImage(buffer, fileType);
        if (!imageValidation.valid) {
          return imageValidation;
        }
      }

      logger.info('File validation successful', {
        mimeType: fileType.mime,
        extension: fileType.ext,
        size: stats.size,
        hash,
      });

      return {
        valid: true,
        fileInfo: {
          mimeType: fileType.mime,
          extension: fileType.ext,
          size: stats.size,
          hash,
        },
      };
    } catch (error: any) {
      logger.error('File validation failed', { error: error.message, filePath });
      return {
        valid: false,
        error: 'File validation failed',
      };
    }
  }

  /**
   * Additional validation for images
   */
  private static async validateImage(
    buffer: Buffer,
    fileType: FileTypeResult
  ): Promise<FileValidationResult> {
    try {
      // Check for image bombs (extremely large dimensions)
      // This is a basic check - in production, use a library like sharp
      const maxDimension = 10000; // 10000x10000 pixels

      // For now, just check file size as a proxy
      // In production, decode image and check actual dimensions

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid image file',
      };
    }
  }

  /**
   * Sanitize filename
   */
  static sanitizeFilename(filename: string): string {
    // Remove path traversal attempts
    const basename = path.basename(filename);

    // Remove special characters
    const sanitized = basename.replace(/[^a-zA-Z0-9._-]/g, '_');

    // Limit length
    const maxLength = 255;
    if (sanitized.length > maxLength) {
      const ext = path.extname(sanitized);
      const name = path.basename(sanitized, ext);
      return name.substring(0, maxLength - ext.length) + ext;
    }

    return sanitized;
  }

  /**
   * Generate secure filename
   */
  static generateSecureFilename(originalFilename: string): string {
    const ext = path.extname(originalFilename);
    const timestamp = Date.now();
    const random = crypto.randomBytes(16).toString('hex');

    return `${timestamp}-${random}${ext}`;
  }

  /**
   * Check for duplicate files
   */
  static async isDuplicate(hash: string): Promise<boolean> {
    // Check database for existing file with same hash
    // Implementation depends on your file storage strategy
    return false;
  }
}
```

Update `backend/src/middleware/upload.middleware.ts`:

```typescript
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response, NextFunction } from 'express';
import { FileValidationUtils } from '../utils/fileValidation';
import logger from '../utils/logger';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Temporary storage for initial upload
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const tempDir = path.join(uploadsDir, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    cb(null, tempDir);
  },
  filename: (_req, file, cb) => {
    const secureFilename = FileValidationUtils.generateSecureFilename(file.originalname);
    cb(null, secureFilename);
  },
});

// Configure multer with basic checks
export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    // Basic MIME type check (will be verified by content later)
    const allowedMimes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

/**
 * Middleware to validate uploaded files after multer processing
 */
export const validateUploadedFiles = (category: 'image' | 'document') => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.files && !req.file) {
        next();
        return;
      }

      const files = req.files 
        ? (Array.isArray(req.files) ? req.files : Object.values(req.files).flat())
        : [req.file];

      const validatedFiles: Express.Multer.File[] = [];

      for (const file of files) {
        if (!file) continue;

        // Validate file content
        const validation = await FileValidationUtils.validateFile(file.path, category);

        if (!validation.valid) {
          // Delete invalid file
          await fs.promises.unlink(file.path);

          logger.warn('File validation failed', {
            filename: file.originalname,
            error: validation.error,
          });

          res.status(400).json({
            error: {
              code: 'INVALID_FILE',
              message: validation.error || 'File validation failed',
              file: file.originalname,
            },
          });
          return;
        }

        // Move file to permanent location
        const finalDir = path.join(uploadsDir, category === 'image' ? 'photos' : 'documents');
        if (!fs.existsSync(finalDir)) {
          fs.mkdirSync(finalDir, { recursive: true });
        }

        const finalPath = path.join(finalDir, path.basename(file.path));
        await fs.promises.rename(file.path, finalPath);

        // Update file path
        file.path = finalPath;
        validatedFiles.push(file);

        logger.info('File validated and stored', {
          filename: file.originalname,
          path: finalPath,
          size: validation.fileInfo?.size,
          hash: validation.fileInfo?.hash,
        });
      }

      // Update request with validated files
      if (Array.isArray(req.files)) {
        req.files = validatedFiles;
      } else if (req.file) {
        req.file = validatedFiles[0];
      }

      next();
    } catch (error: any) {
      logger.error('File validation middleware error', { error: error.message });

      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'File upload failed',
        },
      });
    }
  };
};

// Export configured middleware
export const uploadPhotos = [
  upload.array('photos', 10),
  validateUploadedFiles('image'),
];

export const uploadDocuments = [
  upload.array('documents', 10),
  validateUploadedFiles('document'),
];
```

### Testing & Verification

#### Test M-Pesa Integration

```bash
# Test STK Push (sandbox)
curl -X POST http://localhost:3000/api/donations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "recipient_id": "org-id",
    "amount": 100,
    "phone_number": "254712345678"
  }'

# Test webhook (simulate M-Pesa callback)
curl -X POST http://localhost:3000/api/mpesa/callback \
  -H "Content-Type: application/json" \
  -H "X-Mpesa-Signature: test-signature" \
  -d '{
    "Body": {
      "stkCallback": {
        "MerchantRequestID": "test-123",
        "CheckoutRequestID": "test-456",
        "ResultCode": 0,
        "ResultDesc": "Success"
      }
    }
  }'
```

#### Test File Upload Security

```bash
# Test with valid image
curl -X POST http://localhost:3000/api/listings/photos \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "photos=@test-image.jpg"

# Test with fake image (text file renamed to .jpg)
echo "This is not an image" > fake.jpg
curl -X POST http://localhost:3000/api/listings/photos \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "photos=@fake.jpg"
# Should fail validation

# Test with oversized file
dd if=/dev/zero of=large.jpg bs=1M count=6
curl -X POST http://localhost:3000/api/listings/photos \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "photos=@large.jpg"
# Should fail size check
```

### Success Criteria

- [ ] M-Pesa STK Push working in sandbox
- [ ] Webhook signature verification implemented
- [ ] Transaction status tracking working
- [ ] Idempotency for payment operations
- [ ] File content verification (magic bytes)
- [ ] File size limits enforced
- [ ] Extension matches content
- [ ] Secure filename generation
- [ ] Files stored outside web root
- [ ] Duplicate file detection
- [ ] All payment tests passing
- [ ] All file upload tests passing

---

## Phase 6: Error Handling & Security Headers (Week 3, Days 4-5)
**Duration:** 10-12 hours  
**Priority:** Improve security posture and observability

### Issue 2.7: Insufficient Error Handling
### Issue 2.8: Missing Security Headers

**Current State:** Generic errors, incomplete security headers  
**Target State:** Centralized error handling with monitoring, comprehensive security headers

### Implementation Steps

#### Step 6.1: Implement Error Tracking Service (3 hours)

Install Sentry (or similar):

```bash
cd backend
npm install @sentry/node @sentry/tracing

cd ../frontend
npm install @sentry/nextjs
```

Create `backend/src/config/sentry.ts`:

```typescript
import * as Sentry from '@sentry/node';
import * as Tracing from '@sentry/tracing';
import { Express } from 'express';
import config from './index';

export const initSentry = (app: Express): void => {
  if (!config.sentry.dsn) {
    console.warn('Sentry DSN not configured, error tracking disabled');
    return;
  }

  Sentry.init({
    dsn: config.sentry.dsn,
    environment: config.env,
    tracesSampleRate: config.env === 'production' ? 0.1 : 1.0,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Tracing.Integrations.Express({ app }),
    ],
    beforeSend(event, hint) {
      // Filter sensitive data
      if (event.request) {
        delete event.request.cookies;
        if (event.request.headers) {
          delete event.request.headers.authorization;
          delete event.request.headers.cookie;
        }
      }

      // Don't send certain errors to Sentry
      const error = hint.originalException;
      if (error instanceof Error) {
        // Don't track validation errors
        if (error.name === 'ValidationError') {
          return null;
        }
      }

      return event;
    },
  });

  // Request handler must be the first middleware
  app.use(Sentry.Handlers.requestHandler());
  app.use(Sentry.Handlers.tracingHandler());
};

export const sentryErrorHandler = Sentry.Handlers.errorHandler();
```

Update `backend/src/config/index.ts`:

```typescript
interface Config {
  // ... existing config
  sentry: {
    dsn: string;
  };
}

const config: Config = {
  // ... existing config
  sentry: {
    dsn: process.env.SENTRY_DSN || '',
  },
};
```

#### Step 6.2: Create Centralized Error Handler (3 hours)

Create `backend/src/middleware/errorHandler.middleware.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import * as Sentry from '@sentry/node';
import logger from '../utils/logger';
import {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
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
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log error with context
  logger.error('Request error', {
    requestId: req.requestId,
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.userId,
    ip: req.ip,
  });

  // Capture error in Sentry (if not a known error type)
  if (!(err instanceof AppError)) {
    Sentry.captureException(err, {
      tags: {
        path: req.path,
        method: req.method,
      },
      user: req.user ? {
        id: req.user.userId,
        email: req.user.email,
      } : undefined,
    });
  }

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
    if (err.details) {
      errorResponse.error.details = err.details;
    }
  } else if (err instanceof NotFoundError) {
    statusCode = 404;
    errorResponse.error.code = 'NOT_FOUND';
    errorResponse.error.message = err.message;
  } else if (err instanceof UnauthorizedError) {
    statusCode = 401;
    errorResponse.error.code = 'UNAUTHORIZED';
    errorResponse.error.message = err.message;
  } else if (err instanceof ForbiddenError) {
    statusCode = 403;
    errorResponse.error.code = 'FORBIDDEN';
    errorResponse.error.message = err.message;
  } else if (err instanceof DatabaseError) {
    statusCode = 500;
    errorResponse.error.code = 'DATABASE_ERROR';
    errorResponse.error.message = 'A database error occurred';
    // Don't expose database details to client
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    errorResponse.error.code = 'FILE_UPLOAD_ERROR';
    errorResponse.error.message = 'File upload failed';
    errorResponse.error.details = { reason: err.message };
  }

  // In development, include stack trace
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.details = {
      ...errorResponse.error.details,
      stack: err.stack,
    };
  }

  res.status(statusCode).json(errorResponse);
};

/**
 * Handle 404 errors
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  logger.warn('Route not found', {
    requestId: req.requestId,
    path: req.path,
    method: req.method,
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
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
```

Update `backend/src/index.ts`:

```typescript
import { initSentry, sentryErrorHandler } from './config/sentry';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';

// Initialize Sentry (must be first)
initSentry(app);

// ... other middleware and routes

// Sentry error handler (must be before other error handlers)
app.use(sentryErrorHandler);

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);
```

#### Step 6.3: Enhance Security Headers (2 hours)

Update `backend/src/middleware/https.middleware.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import config from '../config';

/**
 * Enforce HTTPS in production
 */
export const enforceHTTPS = (req: Request, res: Response, next: NextFunction): void => {
  if (config.env === 'production' && !req.secure && req.get('x-forwarded-proto') !== 'https') {
    return res.redirect(301, `https://${req.get('host')}${req.url}`);
  }
  next();
};

/**
 * Set comprehensive security headers
 */
export const setSecurityHeaders = (_req: Request, res: Response, next: NextFunction): void => {
  // Strict-Transport-Security (HSTS)
  if (config.env === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  // X-Frame-Options - prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // X-Content-Type-Options - prevent MIME sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // X-XSS-Protection - enable XSS filter
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Content-Security-Policy - prevent XSS and injection attacks
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Adjust based on needs
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  res.setHeader('Content-Security-Policy', cspDirectives.join('; '));

  // Referrer-Policy - control referrer information
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions-Policy - control browser features
  const permissionsPolicy = [
    'geolocation=(self)',
    'microphone=()',
    'camera=()',
    'payment=(self)',
    'usb=()',
    'magnetometer=()',
  ];
  res.setHeader('Permissions-Policy', permissionsPolicy.join(', '));

  // X-DNS-Prefetch-Control - control DNS prefetching
  res.setHeader('X-DNS-Prefetch-Control', 'off');

  // X-Download-Options - prevent file downloads from opening
  res.setHeader('X-Download-Options', 'noopen');

  // X-Permitted-Cross-Domain-Policies - restrict Adobe Flash/PDF
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');

  next();
};
```

#### Step 6.4: Add Health Check with Dependencies (2 hours)

Create `backend/src/controllers/health.controller.ts`:

```typescript
import { Request, Response } from 'express';
import { db } from '../database/connection';
import { getRedisClient } from '../config/redis';
import logger from '../utils/logger';

interface HealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  checks: {
    database: {
      status: 'up' | 'down';
      responseTime?: number;
      error?: string;
    };
    redis: {
      status: 'up' | 'down' | 'disabled';
      responseTime?: number;
      error?: string;
    };
  };
  version: string;
  environment: string;
}

export class HealthController {
  /**
   * Basic health check
   * GET /health
   */
  static async basic(_req: Request, res: Response): Promise<void> {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Detailed health check with dependency checks
   * GET /health/detailed
   */
  static async detailed(_req: Request, res: Response): Promise<void> {
    const startTime = Date.now();

    const health: HealthCheck = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: { status: 'down' },
        redis: { status: 'down' },
      },
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    };

    // Check database
    try {
      const dbStart = Date.now();
      await db.query('SELECT 1');
      health.checks.database = {
        status: 'up',
        responseTime: Date.now() - dbStart,
      };
    } catch (error: any) {
      health.checks.database = {
        status: 'down',
        error: error.message,
      };
      health.status = 'unhealthy';
      logger.error('Database health check failed', { error });
    }

    // Check Redis
    const redis = getRedisClient();
    if (redis) {
      try {
        const redisStart = Date.now();
        await redis.ping();
        health.checks.redis = {
          status: 'up',
          responseTime: Date.now() - redisStart,
        };
      } catch (error: any) {
        health.checks.redis = {
          status: 'down',
          error: error.message,
        };
        health.status = 'degraded';
        logger.error('Redis health check failed', { error });
      }
    } else {
      health.checks.redis = { status: 'disabled' };
    }

    const statusCode = health.status === 'healthy' ? 200 : 
                       health.status === 'degraded' ? 200 : 503;

    res.status(statusCode).json(health);
  }

  /**
   * Readiness check (for Kubernetes)
   * GET /health/ready
   */
  static async ready(_req: Request, res: Response): Promise<void> {
    try {
      // Check if database is accessible
      await db.query('SELECT 1');

      res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(503).json({
        status: 'not ready',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Liveness check (for Kubernetes)
   * GET /health/live
   */
  static async live(_req: Request, res: Response): Promise<void> {
    res.status(200).json({
      status: 'alive',
      timestamp: new Date().toISOString(),
    });
  }
}
```

Update routes:

```typescript
// In backend/src/index.ts
import { HealthController } from './controllers/health.controller';

app.get('/health', HealthController.basic);
app.get('/health/detailed', HealthController.detailed);
app.get('/health/ready', HealthController.ready);
app.get('/health/live', HealthController.live);
```

#### Step 6.5: Frontend Error Boundary (2 hours)

Create `frontend/src/components/ErrorBoundary.tsx`:

```typescript
'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import * as Sentry from '@sentry/nextjs';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Send to Sentry
    Sentry.captureException(error, {
      contexts: {
        react: {
          componentStack: errorInfo.componentStack,
        },
      },
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-center text-gray-900">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-center text-gray-600">
              We're sorry for the inconvenience. Please try refreshing the page.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Refresh Page
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Go Home
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-4 text-xs text-gray-600">
                <summary className="cursor-pointer">Error Details</summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded overflow-auto">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### Testing & Verification

#### Test Error Handling

```bash
# Test 404 error
curl http://localhost:3000/api/nonexistent

# Test validation error
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid"}'

# Test unauthorized error
curl http://localhost:3000/api/users/profile

# Test internal error (trigger intentionally)
curl http://localhost:3000/api/test-error
```

#### Test Security Headers

```bash
# Check security headers
curl -I http://localhost:3000/health

# Verify CSP header
curl -I http://localhost:3000/api/listings | grep -i content-security

# Verify HSTS header (in production)
curl -I https://your-domain.com/health | grep -i strict-transport
```

#### Test Health Checks

```bash
# Basic health check
curl http://localhost:3000/health

# Detailed health check
curl http://localhost:3000/health/detailed

# Readiness check
curl http://localhost:3000/health/ready

# Liveness check
curl http://localhost:3000/health/live
```

### Success Criteria

- [ ] Sentry integration working
- [ ] All errors logged with context
- [ ] Request IDs in error responses
- [ ] Sensitive data filtered from logs
- [ ] Centralized error handler active
- [ ] 404 handler working
- [ ] Async error wrapper implemented
- [ ] All security headers present
- [ ] CSP policy configured
- [ ] Health checks with dependency status
- [ ] Frontend error boundary working
- [ ] Error tracking dashboard accessible

---

## Summary & Timeline

### Total Effort Estimate
- **Phase 1:** 12-16 hours (Logging)
- **Phase 2:** 12-16 hours (Input Sanitization)
- **Phase 3:** 8-12 hours (Password Security)
- **Phase 4:** 10-14 hours (CSRF & Rate Limiting)
- **Phase 5:** 16-20 hours (Payment & File Security)
- **Phase 6:** 10-12 hours (Error Handling & Headers)

**Total: 68-90 hours (approximately 3-4 weeks with 1 developer)**

### Recommended Schedule

**Week 1:**
- Days 1-2: Phase 1 (Logging Infrastructure)
- Days 3-4: Phase 2 (Input Sanitization)
- Day 5: Testing and documentation

**Week 2:**
- Days 1-2: Phase 3 (Password Security)
- Days 3-4: Phase 4 (CSRF & Rate Limiting)
- Day 5: Testing and documentation

**Week 3:**
- Days 1-3: Phase 5 (Payment & File Security)
- Days 4-5: Phase 6 (Error Handling & Headers)

**Week 4:**
- Days 1-2: Integration testing
- Days 3-4: Security testing and penetration testing
- Day 5: Documentation and deployment preparation

### Dependencies

**External Services Required:**
- Redis (for rate limiting and CSRF tokens)
- Sentry (for error tracking)
- M-Pesa Sandbox Account (for payment testing)

**Environment Variables to Add:**
```env
# Redis
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Sentry
SENTRY_DSN=your-sentry-dsn

# M-Pesa
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORT_CODE=your-short-code
MPESA_PASSKEY=your-passkey
MPESA_API_URL=https://sandbox.safaricom.co.ke
MPESA_WEBHOOK_SECRET=your-webhook-secret
```

### Testing Strategy

1. **Unit Tests:** Write tests for each utility function
2. **Integration Tests:** Test API endpoints with new middleware
3. **Security Tests:** Penetration testing for vulnerabilities
4. **Load Tests:** Verify rate limiting under load
5. **End-to-End Tests:** Test complete user flows

### Rollout Strategy

1. **Development:** Implement and test all changes
2. **Staging:** Deploy to staging environment for QA
3. **Canary:** Deploy to small percentage of production traffic
4. **Full Rollout:** Deploy to all production servers
5. **Monitoring:** Watch error rates and performance metrics

### Success Metrics

- Zero console.log statements in production code
- All inputs sanitized and validated
- Password strength score > 80 for all new passwords
- Rate limiting blocking > 95% of brute force attempts
- CSRF protection active on all state-changing endpoints
- M-Pesa integration success rate > 98%
- File upload validation catching 100% of invalid files
- Error tracking capturing all unhandled exceptions
- Security headers present on all responses
- Health checks responding within 100ms

---

## Post-Implementation Checklist

- [ ] All code reviewed and approved
- [ ] All tests passing (unit, integration, e2e)
- [ ] Security audit completed
- [ ] Performance testing completed
- [ ] Documentation updated
- [ ] Environment variables configured
- [ ] Monitoring dashboards set up
- [ ] Alerting rules configured
- [ ] Rollback plan documented
- [ ] Team trained on new systems
- [ ] Incident response procedures updated

---

**Document Version:** 1.0  
**Last Updated:** February 13, 2026  
**Next Review:** After Phase 3 completion
