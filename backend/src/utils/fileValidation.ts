import { fileTypeFromBuffer } from 'file-type';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import Logger from './logger';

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

  // Minimum file size (to prevent empty files)
  private static readonly MIN_SIZE = 100; // 100 bytes

  /**
   * Validate uploaded file by checking content, not just extension
   */
  static async validateFile(
    filePath: string,
    category: 'image' | 'document'
  ): Promise<FileValidationResult> {
    try {
      // Check if file exists
      const stats = await fs.stat(filePath);

      // Check file size (minimum)
      if (stats.size < this.MIN_SIZE) {
        return {
          valid: false,
          error: 'File is too small or empty',
        };
      }

      // Check file size (maximum)
      const maxSize = this.MAX_SIZES[category];
      if (stats.size > maxSize) {
        return {
          valid: false,
          error: `File size exceeds maximum allowed size of ${maxSize / 1024 / 1024}MB`,
        };
      }

      // Read file buffer for content verification
      const buffer = await fs.readFile(filePath);

      // Verify file type by content (magic bytes) - this prevents extension spoofing
      const fileType = await fileTypeFromBuffer(buffer);

      if (!fileType) {
        return {
          valid: false,
          error: 'Unable to determine file type from content',
        };
      }

      // Check if file type is allowed
      const allowedTypes = category === 'image' 
        ? this.ALLOWED_TYPES.images 
        : this.ALLOWED_TYPES.documents;

      if (!Object.keys(allowedTypes).includes(fileType.mime)) {
        return {
          valid: false,
          error: `File type ${fileType.mime} is not allowed for ${category}s`,
        };
      }

      // Verify extension matches content (prevents .exe renamed to .jpg)
      const fileExtension = path.extname(filePath).toLowerCase();
      const allowedExtensions = allowedTypes[fileType.mime as keyof typeof allowedTypes] as string[] | undefined;

      if (!allowedExtensions || !allowedExtensions.includes(fileExtension)) {
        return {
          valid: false,
          error: 'File extension does not match file content',
        };
      }

      // Calculate file hash for deduplication and integrity
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');

      // Check for suspicious patterns in filename
      const filename = path.basename(filePath);
      if (this.hasSuspiciousFilename(filename)) {
        return {
          valid: false,
          error: 'Filename contains suspicious patterns',
        };
      }

      Logger.info('File validation successful', {
        filename,
        mimeType: fileType.mime,
        extension: fileType.ext,
        size: stats.size,
        hash: hash.substring(0, 16), // Log only first 16 chars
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
      Logger.error('File validation failed', { 
        error: error.message, 
        filePath: path.basename(filePath) 
      });
      return {
        valid: false,
        error: 'File validation failed',
      };
    }
  }

  /**
   * Check for suspicious patterns in filename
   */
  private static hasSuspiciousFilename(filename: string): boolean {
    // Check for path traversal attempts
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return true;
    }

    // Check for null bytes
    if (filename.includes('\0')) {
      return true;
    }

    // Check for executable extensions hidden in filename
    const suspiciousExtensions = [
      '.exe', '.bat', '.cmd', '.com', '.pif', '.scr',
      '.vbs', '.js', '.jar', '.sh', '.php', '.asp',
      '.aspx', '.jsp', '.py', '.rb', '.pl'
    ];

    const lowerFilename = filename.toLowerCase();
    for (const ext of suspiciousExtensions) {
      if (lowerFilename.includes(ext)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Sanitize filename to prevent security issues
   */
  static sanitizeFilename(filename: string): string {
    // Remove path components
    let sanitized = path.basename(filename);

    // Remove or replace dangerous characters
    sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');

    // Remove leading dots (hidden files)
    sanitized = sanitized.replace(/^\.+/, '');

    // Limit length
    const ext = path.extname(sanitized);
    const name = path.basename(sanitized, ext);
    const maxNameLength = 200;

    if (name.length > maxNameLength) {
      sanitized = name.substring(0, maxNameLength) + ext;
    }

    // Ensure filename is not empty
    if (!sanitized || sanitized === ext) {
      sanitized = `file_${Date.now()}${ext}`;
    }

    return sanitized;
  }

  /**
   * Generate secure random filename
   */
  static generateSecureFilename(originalFilename: string): string {
    const ext = path.extname(originalFilename).toLowerCase();
    const randomBytes = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return `${timestamp}-${randomBytes}${ext}`;
  }

  /**
   * Check if file already exists (by hash)
   */
  static async checkDuplicate(hash: string, directory: string): Promise<string | null> {
    try {
      const files = await fs.readdir(directory);
      
      for (const file of files) {
        const filePath = path.join(directory, file);
        const stats = await fs.stat(filePath);
        
        if (stats.isFile()) {
          const buffer = await fs.readFile(filePath);
          const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');
          
          if (fileHash === hash) {
            return filePath;
          }
        }
      }
      
      return null;
    } catch (error: any) {
      Logger.error('Duplicate check failed', { error: error.message });
      return null;
    }
  }

  /**
   * Delete file securely
   */
  static async deleteFile(filePath: string): Promise<boolean> {
    try {
      await fs.unlink(filePath);
      Logger.info('File deleted', { filename: path.basename(filePath) });
      return true;
    } catch (error: any) {
      Logger.error('File deletion failed', { 
        error: error.message, 
        filename: path.basename(filePath) 
      });
      return false;
    }
  }

  /**
   * Get allowed file types for category
   */
  static getAllowedTypes(category: 'image' | 'document'): string[] {
    const types = category === 'image' 
      ? this.ALLOWED_TYPES.images 
      : this.ALLOWED_TYPES.documents;
    
    return Object.keys(types);
  }

  /**
   * Get max file size for category
   */
  static getMaxSize(category: 'image' | 'document'): number {
    return this.MAX_SIZES[category];
  }
}
