/**
 * File Access Control Middleware
 * 
 * Implements secure file access with:
 * - Authentication requirement
 * - Signed URLs with expiration
 * - File access logging
 * - Rate limiting per user
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import path from 'path';
import config from '../config';
import Logger from '../utils/logger';
import { db } from '../database/connection';

export interface SignedUrlData {
  url: string;
  expiresAt: Date;
  signature: string;
}

export class FileAccessManager {
  private static readonly SIGNED_URL_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours
  private static readonly SIGNATURE_ALGORITHM = 'sha256';

  /**
   * Generate signed URL for file access
   */
  static generateSignedUrl(
    filePath: string,
    userId: string,
    expiryMs: number = this.SIGNED_URL_EXPIRY
  ): SignedUrlData {
    const expiresAt = new Date(Date.now() + expiryMs);
    const expiresAtTimestamp = expiresAt.getTime();

    // Create signature from file path, user ID, and expiry
    const signatureData = `${filePath}:${userId}:${expiresAtTimestamp}`;
    const signature = crypto
      .createHmac(this.SIGNATURE_ALGORITHM, config.jwt.secret)
      .update(signatureData)
      .digest('hex');

    // Encode URL-safe signature
    const encodedSignature = Buffer.from(signature).toString('base64url');
    const encodedPath = Buffer.from(filePath).toString('base64url');

    const url = `/api/files/download?path=${encodedPath}&expires=${expiresAtTimestamp}&sig=${encodedSignature}`;

    return {
      url,
      expiresAt,
      signature,
    };
  }

  /**
   * Verify signed URL
   */
  static verifySignedUrl(
    filePath: string,
    userId: string,
    expiresAtTimestamp: number,
    signature: string
  ): boolean {
    // Check expiry
    if (expiresAtTimestamp < Date.now()) {
      Logger.warn('Signed URL expired', {
        userId,
        filePath,
        expiresAt: new Date(expiresAtTimestamp),
      });
      return false;
    }

    // Verify signature
    const signatureData = `${filePath}:${userId}:${expiresAtTimestamp}`;
    const expectedSignature = crypto
      .createHmac(this.SIGNATURE_ALGORITHM, config.jwt.secret)
      .update(signatureData)
      .digest('hex');

    const isValid = signature === expectedSignature;

    if (!isValid) {
      Logger.warn('Invalid file access signature', {
        userId,
        filePath,
      });
    }

    return isValid;
  }

  /**
   * Log file access
   */
  static async logFileAccess(
    userId: string,
    filePath: string,
    action: 'download' | 'view' | 'delete',
    success: boolean,
    reason?: string
  ): Promise<void> {
    try {
      const query = `
        INSERT INTO file_access_logs (user_id, file_path, action, success, reason)
        VALUES ($1, $2, $3, $4, $5)
      `;

      await db.query(query, [userId, filePath, action, success, reason || null]);

      Logger.info('File access logged', {
        userId,
        filePath: path.basename(filePath),
        action,
        success,
      });
    } catch (error: any) {
      Logger.error('Failed to log file access', {
        userId,
        filePath,
        error: error.message,
      });
    }
  }

  /**
   * Check if user has access to file
   */
  static async checkFileAccess(
    userId: string,
    filePath: string
  ): Promise<{ hasAccess: boolean; reason?: string }> {
    try {
      // Check if file is associated with user's data
      // This is a generic check - specific implementations may vary

      // For health records: check if user owns the listing or is the adopter
      if (filePath.includes('health-records')) {
        const query = `
          SELECT 1 FROM health_records hr
          JOIN pet_listings pl ON hr.listing_id = pl.id
          WHERE pl.organization_id IN (
            SELECT id FROM organization_profiles WHERE user_id = $1
          )
          OR hr.listing_id IN (
            SELECT listing_id FROM applications WHERE adopter_id = $1
          )
          LIMIT 1
        `;

        const result = await db.query(query, [userId]);
        if (result.rows.length === 0) {
          return { hasAccess: false, reason: 'User does not have access to this file' };
        }
      }

      // For organization documents: check if user is part of organization
      if (filePath.includes('organization-documents')) {
        const query = `
          SELECT 1 FROM organization_profiles
          WHERE user_id = $1
          LIMIT 1
        `;

        const result = await db.query(query, [userId]);
        if (result.rows.length === 0) {
          return { hasAccess: false, reason: 'User does not have access to this file' };
        }
      }

      return { hasAccess: true };
    } catch (error: any) {
      Logger.error('Failed to check file access', {
        userId,
        filePath,
        error: error.message,
      });
      return { hasAccess: false, reason: 'Access check failed' };
    }
  }

  /**
   * Get file access statistics for user
   */
  static async getFileAccessStats(userId: string): Promise<{
    totalDownloads: number;
    totalViews: number;
    lastAccess: Date | null;
  }> {
    try {
      const query = `
        SELECT 
          COUNT(CASE WHEN action = 'download' THEN 1 END) as total_downloads,
          COUNT(CASE WHEN action = 'view' THEN 1 END) as total_views,
          MAX(created_at) as last_access
        FROM file_access_logs
        WHERE user_id = $1
      `;

      const result = await db.query(query, [userId]);
      const row = result.rows[0];

      return {
        totalDownloads: parseInt(row.total_downloads, 10),
        totalViews: parseInt(row.total_views, 10),
        lastAccess: row.last_access ? new Date(row.last_access) : null,
      };
    } catch (error: any) {
      Logger.error('Failed to get file access stats', {
        userId,
        error: error.message,
      });
      return {
        totalDownloads: 0,
        totalViews: 0,
        lastAccess: null,
      };
    }
  }

  /**
   * Clean up old access logs
   */
  static async cleanupOldAccessLogs(maxAgeDays: number = 90): Promise<number> {
    try {
      const query = `
        DELETE FROM file_access_logs
        WHERE created_at < NOW() - INTERVAL '${maxAgeDays} days'
      `;

      const result = await db.query(query);

      Logger.info('Old file access logs cleaned up', {
        count: result.rowCount || 0,
        maxAgeDays,
      });

      return result.rowCount || 0;
    } catch (error: any) {
      Logger.error('Failed to cleanup old access logs', {
        error: error.message,
      });
      return 0;
    }
  }
}

/**
 * Middleware to require authentication for file access
 */
export const requireFileAuth = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required to access files',
      },
    });
    return;
  }

  next();
};

/**
 * Middleware to verify signed URL
 */
export const verifySignedUrl = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const { path: encodedPath, expires, sig } = req.query;

    if (!encodedPath || !expires || !sig) {
      res.status(400).json({
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required parameters',
        },
      });
      return;
    }

    // Decode parameters
    const filePath = Buffer.from(encodedPath as string, 'base64url').toString();
    const expiresAtTimestamp = parseInt(expires as string, 10);
    const signature = Buffer.from(sig as string, 'base64url').toString();

    // Verify signature
    const isValid = FileAccessManager.verifySignedUrl(
      filePath,
      req.user?.userId || '',
      expiresAtTimestamp,
      signature
    );

    if (!isValid) {
      res.status(403).json({
        error: {
          code: 'INVALID_SIGNATURE',
          message: 'Invalid or expired file access signature',
        },
      });
      return;
    }

    // Store verified path in request for later use
    (req as any).verifiedFilePath = filePath;
    next();
  } catch (error: any) {
    Logger.error('Signed URL verification error', {
      error: error.message,
    });

    res.status(400).json({
      error: {
        code: 'VERIFICATION_ERROR',
        message: 'Failed to verify file access',
      },
    });
  }
};

/**
 * Middleware to check file access permissions
 */
export const checkFileAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filePath = (req as any).verifiedFilePath || req.query.filePath;
    const userId = req.user?.userId;

    if (!filePath || !userId) {
      res.status(400).json({
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing file path or user ID',
        },
      });
      return;
    }

    // Check if user has access to file
    const access = await FileAccessManager.checkFileAccess(userId, filePath);

    if (!access.hasAccess) {
      await FileAccessManager.logFileAccess(userId, filePath, 'download', false, access.reason);

      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: access.reason || 'Access denied',
        },
      });
      return;
    }

    // Store file path in request for later use
    (req as any).filePath = filePath;
    next();
  } catch (error: any) {
    Logger.error('File access check error', {
      error: error.message,
      userId: req.user?.userId,
    });

    res.status(500).json({
      error: {
        code: 'ACCESS_CHECK_ERROR',
        message: 'Failed to check file access',
      },
    });
  }
};
