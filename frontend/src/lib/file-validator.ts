/**
 * File Validation Utility
 * 
 * Provides comprehensive file validation for uploads including:
 * - File type validation
 * - File size limits
 * - MIME type verification
 * - Malicious file detection
 * - Image dimension validation
 */

import { logger } from './logger';
import { sanitizeFilename } from './sanitize';

export interface FileValidationConfig {
  maxSize?: number; // in bytes
  allowedTypes?: string[]; // MIME types
  allowedExtensions?: string[]; // file extensions
  maxDimensions?: {
    width: number;
    height: number;
  };
  minDimensions?: {
    width: number;
    height: number;
  };
}

export interface FileValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  sanitizedName?: string;
}

/**
 * Default file validation configurations
 */
export const FILE_CONFIGS = {
  IMAGE: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    maxDimensions: { width: 4096, height: 4096 },
    minDimensions: { width: 100, height: 100 },
  },
  DOCUMENT: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    allowedExtensions: ['.pdf', '.doc', '.docx'],
  },
  AVATAR: {
    maxSize: 2 * 1024 * 1024, // 2MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxDimensions: { width: 1024, height: 1024 },
    minDimensions: { width: 100, height: 100 },
  },
  HEALTH_RECORD: {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'],
  },
};

/**
 * Dangerous file extensions that should never be allowed
 */
const DANGEROUS_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js',
  '.jar', '.msi', '.app', '.deb', '.rpm', '.dmg', '.pkg',
  '.sh', '.bash', '.ps1', '.psm1', '.psd1',
];

/**
 * Validate file against configuration
 * 
 * @param file - File to validate
 * @param config - Validation configuration
 * @returns Validation result
 */
export async function validateFile(
  file: File,
  config: FileValidationConfig
): Promise<FileValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Sanitize filename
    const sanitizedName = sanitizeFilename(file.name);

    // Check if file exists
    if (!file) {
      errors.push('No file provided');
      return { valid: false, errors, warnings };
    }

    // Check file size
    if (config.maxSize && file.size > config.maxSize) {
      errors.push(
        `File size (${formatFileSize(file.size)}) exceeds maximum allowed size (${formatFileSize(config.maxSize)})`
      );
    }

    if (file.size === 0) {
      errors.push('File is empty');
    }

    // Check file extension
    const extension = getFileExtension(file.name);
    
    if (DANGEROUS_EXTENSIONS.includes(extension.toLowerCase())) {
      errors.push(`File type ${extension} is not allowed for security reasons`);
      logger.warn('Dangerous file extension blocked', { filename: file.name, extension });
    }

    if (config.allowedExtensions && !config.allowedExtensions.includes(extension.toLowerCase())) {
      errors.push(
        `File extension ${extension} is not allowed. Allowed: ${config.allowedExtensions.join(', ')}`
      );
    }

    // Check MIME type
    if (config.allowedTypes && !config.allowedTypes.includes(file.type)) {
      errors.push(
        `File type ${file.type} is not allowed. Allowed: ${config.allowedTypes.join(', ')}`
      );
    }

    // Verify MIME type matches extension
    const expectedMimeType = getMimeTypeFromExtension(extension);
    if (expectedMimeType && file.type !== expectedMimeType) {
      warnings.push(
        `File extension ${extension} does not match MIME type ${file.type}. This may indicate a renamed file.`
      );
      logger.warn('MIME type mismatch', {
        filename: file.name,
        extension,
        declaredType: file.type,
        expectedType: expectedMimeType,
      });
    }

    // Validate image dimensions if applicable
    if (file.type.startsWith('image/') && (config.maxDimensions || config.minDimensions)) {
      try {
        const dimensions = await getImageDimensions(file);

        if (config.maxDimensions) {
          if (dimensions.width > config.maxDimensions.width || dimensions.height > config.maxDimensions.height) {
            errors.push(
              `Image dimensions (${dimensions.width}x${dimensions.height}) exceed maximum allowed (${config.maxDimensions.width}x${config.maxDimensions.height})`
            );
          }
        }

        if (config.minDimensions) {
          if (dimensions.width < config.minDimensions.width || dimensions.height < config.minDimensions.height) {
            errors.push(
              `Image dimensions (${dimensions.width}x${dimensions.height}) are below minimum required (${config.minDimensions.width}x${config.minDimensions.height})`
            );
          }
        }
      } catch (error) {
        errors.push('Failed to read image dimensions');
        logger.error('Image dimension validation failed', error as Error, { filename: file.name });
      }
    }

    // Check for suspicious file content
    const isSuspicious = await checkSuspiciousContent(file);
    if (isSuspicious) {
      errors.push('File contains suspicious content and cannot be uploaded');
      logger.warn('Suspicious file content detected', { filename: file.name });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      sanitizedName,
    };
  } catch (error) {
    logger.error('File validation error', error as Error, { filename: file.name });
    return {
      valid: false,
      errors: ['File validation failed'],
      warnings,
    };
  }
}

/**
 * Validate multiple files
 * 
 * @param files - Array of files to validate
 * @param config - Validation configuration
 * @returns Array of validation results
 */
export async function validateFiles(
  files: File[],
  config: FileValidationConfig
): Promise<FileValidationResult[]> {
  return Promise.all(files.map(file => validateFile(file, config)));
}

/**
 * Get file extension from filename
 * 
 * @param filename - File name
 * @returns File extension with dot (e.g., '.jpg')
 */
function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1) return '';
  return filename.substring(lastDot).toLowerCase();
}

/**
 * Get expected MIME type from file extension
 * 
 * @param extension - File extension
 * @returns Expected MIME type or null
 */
function getMimeTypeFromExtension(extension: string): string | null {
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };

  return mimeTypes[extension.toLowerCase()] || null;
}

/**
 * Format file size for display
 * 
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., '5.2 MB')
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Get image dimensions
 * 
 * @param file - Image file
 * @returns Promise with width and height
 */
function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.width,
        height: img.height,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Check for suspicious file content
 * Looks for common malware signatures and executable code
 * 
 * @param file - File to check
 * @returns True if suspicious content detected
 */
async function checkSuspiciousContent(file: File): Promise<boolean> {
  try {
    // Read first 1KB of file
    const chunk = file.slice(0, 1024);
    const buffer = await chunk.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Check for executable signatures
    const signatures = [
      [0x4D, 0x5A], // MZ (DOS/Windows executable)
      [0x7F, 0x45, 0x4C, 0x46], // ELF (Linux executable)
      [0xCF, 0xFA, 0xED, 0xFE], // Mach-O (macOS executable)
      [0x50, 0x4B, 0x03, 0x04], // ZIP (could contain executables)
    ];

    for (const signature of signatures) {
      if (matchesSignature(bytes, signature)) {
        // Allow ZIP for documents (docx, etc.)
        if (signature[0] === 0x50 && signature[1] === 0x4B) {
          if (file.type.includes('document') || file.type.includes('spreadsheet')) {
            continue;
          }
        }
        return true;
      }
    }

    // Check for script tags in text files
    if (file.type.startsWith('text/') || file.type === 'application/xml') {
      const text = new TextDecoder().decode(bytes);
      if (/<script/i.test(text) || /javascript:/i.test(text)) {
        return true;
      }
    }

    return false;
  } catch (error) {
    logger.error('Suspicious content check failed', error as Error);
    return false;
  }
}

/**
 * Check if byte array matches signature
 * 
 * @param bytes - Byte array to check
 * @param signature - Signature to match
 * @returns True if matches
 */
function matchesSignature(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;

  for (let i = 0; i < signature.length; i++) {
    if (bytes[i] !== signature[i]) return false;
  }

  return true;
}

/**
 * Create a safe file name for storage
 * 
 * @param originalName - Original file name
 * @returns Safe file name with timestamp
 */
export function createSafeFileName(originalName: string): string {
  const sanitized = sanitizeFilename(originalName);
  const extension = getFileExtension(sanitized);
  const nameWithoutExt = sanitized.substring(0, sanitized.length - extension.length);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);

  return `${nameWithoutExt}_${timestamp}_${random}${extension}`;
}
