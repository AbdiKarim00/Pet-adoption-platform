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
      expect(result).toContain('Click me');
    });

    it('should allow safe tags', () => {
      const input = '<p><strong>Bold</strong> and <em>italic</em></p>';
      const result = SanitizationUtils.sanitizeHtml(input);
      expect(result).toContain('<strong>');
      expect(result).toContain('<em>');
    });

    it('should remove dangerous attributes', () => {
      const input = '<a href="javascript:alert(1)">Link</a>';
      const result = SanitizationUtils.sanitizeHtml(input);
      expect(result).not.toContain('javascript:');
    });

    it('should handle empty input', () => {
      expect(SanitizationUtils.sanitizeHtml('')).toBe('');
      expect(SanitizationUtils.sanitizeHtml(null as any)).toBe('');
    });
  });

  describe('sanitizePlainText', () => {
    it('should strip all HTML', () => {
      const input = '<p>Hello <strong>World</strong></p>';
      const result = SanitizationUtils.sanitizePlainText(input);
      expect(result).toBe('Hello World');
    });

    it('should remove scripts', () => {
      const input = 'Text<script>alert(1)</script>More';
      const result = SanitizationUtils.sanitizePlainText(input);
      expect(result).not.toContain('<script>');
      expect(result).toContain('Text');
      expect(result).toContain('More');
    });

    it('should handle empty input', () => {
      expect(SanitizationUtils.sanitizePlainText('')).toBe('');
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

    it('should handle empty input', () => {
      expect(SanitizationUtils.sanitizeEmail('')).toBe('');
    });

    it('should validate email format', () => {
      expect(SanitizationUtils.sanitizeEmail('test@example.com')).toBe('test@example.com');
      expect(SanitizationUtils.sanitizeEmail('invalid@')).toBe('');
      expect(SanitizationUtils.sanitizeEmail('@invalid.com')).toBe('');
    });
  });

  describe('sanitizePhone', () => {
    it('should format Kenyan phone number with 07', () => {
      const input = '0712345678';
      const result = SanitizationUtils.sanitizePhone(input);
      expect(result).toBe('+254712345678');
    });

    it('should format Kenyan phone number with 254', () => {
      const input = '254712345678';
      const result = SanitizationUtils.sanitizePhone(input);
      expect(result).toBe('+254712345678');
    });

    it('should format Kenyan phone number with +254', () => {
      const input = '+254712345678';
      const result = SanitizationUtils.sanitizePhone(input);
      expect(result).toBe('+254712345678');
    });

    it('should remove non-numeric characters', () => {
      const input = '+254 712-345-678';
      const result = SanitizationUtils.sanitizePhone(input);
      expect(result).toBe('+254712345678');
    });

    it('should return empty for invalid length', () => {
      const input = '071234'; // Too short
      const result = SanitizationUtils.sanitizePhone(input);
      expect(result).toBe('');
    });

    it('should handle empty input', () => {
      expect(SanitizationUtils.sanitizePhone('')).toBe('');
    });
  });

  describe('sanitizeUrl', () => {
    it('should accept valid HTTP URL', () => {
      const input = 'http://example.com';
      const result = SanitizationUtils.sanitizeUrl(input);
      expect(result).toBe('http://example.com');
    });

    it('should accept valid HTTPS URL', () => {
      const input = 'https://example.com';
      const result = SanitizationUtils.sanitizeUrl(input);
      expect(result).toBe('https://example.com');
    });

    it('should reject URL without protocol', () => {
      const input = 'example.com';
      const result = SanitizationUtils.sanitizeUrl(input);
      expect(result).toBe('');
    });

    it('should reject javascript: URLs', () => {
      const input = 'javascript:alert(1)';
      const result = SanitizationUtils.sanitizeUrl(input);
      expect(result).toBe('');
    });

    it('should handle empty input', () => {
      expect(SanitizationUtils.sanitizeUrl('')).toBe('');
    });
  });

  describe('sanitizeObject', () => {
    it('should sanitize all string fields by default', () => {
      const input = {
        name: '<script>alert(1)</script>John',
        description: '<p>Hello</p>',
      };
      const result = SanitizationUtils.sanitizeObject(input);
      expect(result.name).not.toContain('<script>');
      expect(result.description).not.toContain('<p>');
    });

    it('should allow HTML in specified fields', () => {
      const input = {
        name: '<script>alert(1)</script>John',
        description: '<p>Hello</p>',
      };
      const result = SanitizationUtils.sanitizeObject(input, {
        allowHtml: ['description'],
      });
      expect(result.description).toContain('<p>');
      expect(result.name).not.toContain('<script>');
    });

    it('should sanitize email fields', () => {
      const input = {
        email: '  Test@Example.COM  ',
        name: 'John',
      };
      const result = SanitizationUtils.sanitizeObject(input, {
        emails: ['email'],
      });
      expect(result.email).toBe('test@example.com');
    });

    it('should sanitize phone fields', () => {
      const input = {
        phone: '0712345678',
        name: 'John',
      };
      const result = SanitizationUtils.sanitizeObject(input, {
        phones: ['phone'],
      });
      expect(result.phone).toBe('+254712345678');
    });

    it('should handle nested objects', () => {
      const input = {
        user: {
          name: '<script>alert(1)</script>John',
          email: 'test@example.com',
        },
      };
      const result = SanitizationUtils.sanitizeObject(input);
      expect(result.user.name).not.toContain('<script>');
    });

    it('should handle arrays', () => {
      const input = {
        tags: ['<script>tag1</script>', 'tag2'],
      };
      const result = SanitizationUtils.sanitizeObject(input);
      expect(result.tags[0]).not.toContain('<script>');
      expect(result.tags[1]).toBe('tag2');
    });
  });

  describe('truncate', () => {
    it('should truncate long strings', () => {
      const input = 'a'.repeat(100);
      const result = SanitizationUtils.truncate(input, 50);
      expect(result.length).toBe(50);
    });

    it('should not truncate short strings', () => {
      const input = 'short';
      const result = SanitizationUtils.truncate(input, 50);
      expect(result).toBe('short');
    });

    it('should handle empty input', () => {
      expect(SanitizationUtils.truncate('', 50)).toBe('');
    });
  });

  describe('sanitizeInteger', () => {
    it('should parse valid integer', () => {
      expect(SanitizationUtils.sanitizeInteger('42')).toBe(42);
      expect(SanitizationUtils.sanitizeInteger(42)).toBe(42);
    });

    it('should return null for invalid input', () => {
      expect(SanitizationUtils.sanitizeInteger('abc')).toBeNull();
      expect(SanitizationUtils.sanitizeInteger('12.5')).toBe(12);
    });

    it('should enforce min/max bounds', () => {
      expect(SanitizationUtils.sanitizeInteger('5', 10, 20)).toBeNull();
      expect(SanitizationUtils.sanitizeInteger('25', 10, 20)).toBeNull();
      expect(SanitizationUtils.sanitizeInteger('15', 10, 20)).toBe(15);
    });
  });

  describe('sanitizeFloat', () => {
    it('should parse valid float', () => {
      expect(SanitizationUtils.sanitizeFloat('42.5')).toBe(42.5);
      expect(SanitizationUtils.sanitizeFloat(42.5)).toBe(42.5);
    });

    it('should return null for invalid input', () => {
      expect(SanitizationUtils.sanitizeFloat('abc')).toBeNull();
    });

    it('should enforce min/max bounds', () => {
      expect(SanitizationUtils.sanitizeFloat('5.5', 10, 20)).toBeNull();
      expect(SanitizationUtils.sanitizeFloat('25.5', 10, 20)).toBeNull();
      expect(SanitizationUtils.sanitizeFloat('15.5', 10, 20)).toBe(15.5);
    });
  });

  describe('sanitizeBoolean', () => {
    it('should handle boolean input', () => {
      expect(SanitizationUtils.sanitizeBoolean(true)).toBe(true);
      expect(SanitizationUtils.sanitizeBoolean(false)).toBe(false);
    });

    it('should handle string input', () => {
      expect(SanitizationUtils.sanitizeBoolean('true')).toBe(true);
      expect(SanitizationUtils.sanitizeBoolean('TRUE')).toBe(true);
      expect(SanitizationUtils.sanitizeBoolean('1')).toBe(true);
      expect(SanitizationUtils.sanitizeBoolean('yes')).toBe(true);
      expect(SanitizationUtils.sanitizeBoolean('false')).toBe(false);
      expect(SanitizationUtils.sanitizeBoolean('0')).toBe(false);
    });

    it('should handle number input', () => {
      expect(SanitizationUtils.sanitizeBoolean(1)).toBe(true);
      expect(SanitizationUtils.sanitizeBoolean(0)).toBe(false);
      expect(SanitizationUtils.sanitizeBoolean(42)).toBe(true);
    });
  });

  describe('sanitizeEnum', () => {
    it('should accept valid enum value', () => {
      const result = SanitizationUtils.sanitizeEnum('cat', ['cat', 'dog']);
      expect(result).toBe('cat');
    });

    it('should reject invalid enum value', () => {
      const result = SanitizationUtils.sanitizeEnum('bird', ['cat', 'dog']);
      expect(result).toBeNull();
    });

    it('should handle empty input', () => {
      const result = SanitizationUtils.sanitizeEnum('', ['cat', 'dog']);
      expect(result).toBeNull();
    });
  });

  describe('sanitizeFilename', () => {
    it('should remove path traversal', () => {
      const input = '../../../etc/passwd';
      const result = SanitizationUtils.sanitizeFilename(input);
      expect(result).not.toContain('..');
      expect(result).not.toContain('/');
    });

    it('should remove special characters', () => {
      const input = 'file<>:"|?*.txt';
      const result = SanitizationUtils.sanitizeFilename(input);
      expect(result).toMatch(/^[a-zA-Z0-9._-]+$/);
    });

    it('should preserve extension', () => {
      const input = 'document.pdf';
      const result = SanitizationUtils.sanitizeFilename(input);
      expect(result).toContain('.pdf');
    });

    it('should truncate long filenames', () => {
      const input = 'a'.repeat(300) + '.txt';
      const result = SanitizationUtils.sanitizeFilename(input);
      expect(result.length).toBeLessThanOrEqual(255);
    });
  });

  describe('isValidUUID', () => {
    it('should accept valid UUID', () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      expect(SanitizationUtils.isValidUUID(uuid)).toBe(true);
    });

    it('should reject invalid UUID', () => {
      expect(SanitizationUtils.isValidUUID('not-a-uuid')).toBe(false);
      expect(SanitizationUtils.isValidUUID('123')).toBe(false);
    });
  });
});
