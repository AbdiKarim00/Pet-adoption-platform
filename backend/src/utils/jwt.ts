import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config';
import { UserRole } from '../types/user';
import { db } from '../database/connection';
import Logger from './logger';

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  type?: 'access' | 'refresh';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshTokenData {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  revokedAt: Date | null;
  ipAddress: string | null;
  userAgent: string | null;
  lastUsedAt?: Date | null;
}

export class JWTUtils {
  // Token expiration times
  private static readonly ACCESS_TOKEN_EXPIRY = '1h'; // 1 hour
  private static readonly REFRESH_TOKEN_EXPIRY = '7d'; // 7 days
  private static readonly ACCESS_TOKEN_EXPIRY_SECONDS = 3600; // 1 hour in seconds

  /**
   * Generate access token (short-lived)
   */
  static generateAccessToken(payload: Omit<JWTPayload, 'type'>): string {
    return jwt.sign(
      { ...payload, type: 'access' },
      config.jwt.secret,
      { expiresIn: this.ACCESS_TOKEN_EXPIRY }
    );
  }

  /**
   * Generate refresh token (long-lived)
   */
  static generateRefreshToken(payload: Omit<JWTPayload, 'type'>): string {
    return jwt.sign(
      { ...payload, type: 'refresh' },
      config.jwt.secret,
      { expiresIn: this.REFRESH_TOKEN_EXPIRY }
    );
  }

  /**
   * Generate both access and refresh tokens
   */
  static async generateTokenPair(
    payload: Omit<JWTPayload, 'type'>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<TokenPair> {
    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Store refresh token in database
    await this.storeRefreshToken(
      payload.userId,
      refreshToken,
      ipAddress,
      userAgent
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: this.ACCESS_TOKEN_EXPIRY_SECONDS,
    };
  }

  /**
   * Verify and decode a JWT token
   */
  static verifyToken(token: string, expectedType?: 'access' | 'refresh'): JWTPayload | null {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload;
      
      // Verify token type if specified
      if (expectedType && decoded.type !== expectedType) {
        Logger.warn('Token type mismatch', {
          expected: expectedType,
          actual: decoded.type,
        });
        return null;
      }

      return decoded;
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        Logger.debug('Token expired', { error: error.message });
      } else if (error.name === 'JsonWebTokenError') {
        Logger.warn('Invalid token', { error: error.message });
      } else {
        Logger.error('Token verification error', { error: error.message });
      }
      return null;
    }
  }

  /**
   * Hash a token for storage (SHA-256)
   */
  private static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Store refresh token in database
   */
  private static async storeRefreshToken(
    userId: string,
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    try {
      const tokenHash = this.hashToken(refreshToken);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      const query = `
        INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address, user_agent)
        VALUES ($1, $2, $3, $4, $5)
      `;

      await db.query(query, [userId, tokenHash, expiresAt, ipAddress || null, userAgent || null]);

      Logger.info('Refresh token stored', {
        userId,
        expiresAt,
        ipAddress,
      });
    } catch (error: any) {
      Logger.error('Failed to store refresh token', {
        userId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Verify refresh token exists and is valid in database
   */
  static async verifyRefreshToken(refreshToken: string): Promise<RefreshTokenData | null> {
    try {
      const tokenHash = this.hashToken(refreshToken);

      const query = `
        SELECT id, user_id, token_hash, expires_at, created_at, revoked_at, ip_address, user_agent
        FROM refresh_tokens
        WHERE token_hash = $1
          AND expires_at > NOW()
          AND revoked_at IS NULL
      `;

      const result = await db.query(query, [tokenHash]);

      if (result.rows.length === 0) {
        Logger.warn('Refresh token not found or invalid', { tokenHash: tokenHash.substring(0, 10) + '...' });
        return null;
      }

      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        tokenHash: row.token_hash,
        expiresAt: row.expires_at,
        createdAt: row.created_at,
        revokedAt: row.revoked_at,
        ipAddress: row.ip_address,
        userAgent: row.user_agent,
      };
    } catch (error: any) {
      Logger.error('Failed to verify refresh token', {
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Update last used timestamp for refresh token
   */
  static async updateRefreshTokenUsage(refreshToken: string): Promise<void> {
    try {
      const tokenHash = this.hashToken(refreshToken);

      const query = `
        UPDATE refresh_tokens
        SET last_used_at = NOW()
        WHERE token_hash = $1
      `;

      await db.query(query, [tokenHash]);
    } catch (error: any) {
      Logger.error('Failed to update refresh token usage', {
        error: error.message,
      });
    }
  }

  /**
   * Revoke a specific refresh token
   */
  static async revokeRefreshToken(
    refreshToken: string,
    reason?: string,
    revokedBy?: string
  ): Promise<boolean> {
    try {
      const tokenHash = this.hashToken(refreshToken);

      const query = `
        UPDATE refresh_tokens
        SET revoked_at = NOW(),
            revoke_reason = $2,
            revoked_by = $3
        WHERE token_hash = $1
          AND revoked_at IS NULL
      `;

      const result = await db.query(query, [tokenHash, reason || null, revokedBy || null]);

      if (result.rowCount === 0) {
        Logger.warn('Refresh token not found for revocation', {
          tokenHash: tokenHash.substring(0, 10) + '...',
        });
        return false;
      }

      Logger.info('Refresh token revoked', {
        tokenHash: tokenHash.substring(0, 10) + '...',
        reason,
        revokedBy,
      });

      return true;
    } catch (error: any) {
      Logger.error('Failed to revoke refresh token', {
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Revoke all refresh tokens for a user
   */
  static async revokeAllUserTokens(
    userId: string,
    reason?: string,
    revokedBy?: string
  ): Promise<number> {
    try {
      const query = `
        UPDATE refresh_tokens
        SET revoked_at = NOW(),
            revoke_reason = $2,
            revoked_by = $3
        WHERE user_id = $1
          AND revoked_at IS NULL
      `;

      const result = await db.query(query, [userId, reason || null, revokedBy || null]);

      Logger.info('All user refresh tokens revoked', {
        userId,
        count: result.rowCount,
        reason,
      });

      return result.rowCount || 0;
    } catch (error: any) {
      Logger.error('Failed to revoke all user tokens', {
        userId,
        error: error.message,
      });
      return 0;
    }
  }

  /**
   * Add access token to blacklist (for logout before expiry)
   */
  static async blacklistAccessToken(
    accessToken: string,
    userId: string,
    reason?: string
  ): Promise<void> {
    try {
      const tokenHash = this.hashToken(accessToken);
      const decoded = this.verifyToken(accessToken, 'access');

      if (!decoded) {
        Logger.warn('Cannot blacklist invalid token');
        return;
      }

      // Calculate expiry from token
      const expiresAt = new Date((decoded as any).exp * 1000);

      const query = `
        INSERT INTO token_blacklist (token_hash, user_id, expires_at, revoke_reason)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (token_hash) DO NOTHING
      `;

      await db.query(query, [tokenHash, userId, expiresAt, reason || null]);

      Logger.info('Access token blacklisted', {
        userId,
        expiresAt,
        reason,
      });
    } catch (error: any) {
      Logger.error('Failed to blacklist access token', {
        userId,
        error: error.message,
      });
    }
  }

  /**
   * Check if access token is blacklisted
   */
  static async isTokenBlacklisted(accessToken: string): Promise<boolean> {
    try {
      const tokenHash = this.hashToken(accessToken);

      const query = `
        SELECT 1
        FROM token_blacklist
        WHERE token_hash = $1
          AND expires_at > NOW()
      `;

      const result = await db.query(query, [tokenHash]);
      return result.rows.length > 0;
    } catch (error: any) {
      Logger.error('Failed to check token blacklist', {
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Clean up expired tokens (should be run periodically)
   */
  static async cleanupExpiredTokens(): Promise<{ refreshTokens: number; blacklist: number }> {
    try {
      // Clean up expired refresh tokens
      const refreshQuery = `
        DELETE FROM refresh_tokens
        WHERE expires_at < NOW() - INTERVAL '7 days'
      `;
      const refreshResult = await db.query(refreshQuery);

      // Clean up expired blacklisted tokens
      const blacklistQuery = `
        DELETE FROM token_blacklist
        WHERE expires_at < NOW()
      `;
      const blacklistResult = await db.query(blacklistQuery);

      Logger.info('Expired tokens cleaned up', {
        refreshTokens: refreshResult.rowCount || 0,
        blacklist: blacklistResult.rowCount || 0,
      });

      return {
        refreshTokens: refreshResult.rowCount || 0,
        blacklist: blacklistResult.rowCount || 0,
      };
    } catch (error: any) {
      Logger.error('Failed to cleanup expired tokens', {
        error: error.message,
      });
      return { refreshTokens: 0, blacklist: 0 };
    }
  }

  /**
   * Get all active refresh tokens for a user
   */
  static async getUserRefreshTokens(userId: string): Promise<RefreshTokenData[]> {
    try {
      const query = `
        SELECT id, user_id, token_hash, expires_at, created_at, revoked_at, ip_address, user_agent, last_used_at
        FROM refresh_tokens
        WHERE user_id = $1
          AND revoked_at IS NULL
          AND expires_at > NOW()
        ORDER BY created_at DESC
      `;

      const result = await db.query(query, [userId]);

      return result.rows.map((row: any) => ({
        id: row.id,
        userId: row.user_id,
        tokenHash: row.token_hash,
        expiresAt: row.expires_at,
        createdAt: row.created_at,
        revokedAt: row.revoked_at,
        ipAddress: row.ip_address,
        userAgent: row.user_agent,
        lastUsedAt: row.last_used_at,
      }));
    } catch (error: any) {
      Logger.error('Failed to get user refresh tokens', {
        userId,
        error: error.message,
      });
      return [];
    }
  }

  /**
   * Legacy method for backward compatibility
   * @deprecated Use generateTokenPair instead
   */
  static generateToken(payload: JWTPayload): string {
    Logger.warn('Using deprecated generateToken method. Use generateTokenPair instead.');
    return this.generateAccessToken(payload);
  }
}
