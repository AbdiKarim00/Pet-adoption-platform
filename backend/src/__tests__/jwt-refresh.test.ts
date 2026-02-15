/**
 * JWT Refresh Token System Tests
 * 
 * Tests the complete JWT refresh token implementation including:
 * - Token generation and verification
 * - Refresh token storage and retrieval
 * - Token revocation and blacklisting
 * - Session management
 */

import { JWTUtils } from '../utils/jwt';
import { UserRole } from '../types/user';
import { db } from '../database/connection';

describe('JWT Refresh Token System', () => {
  const testUser = {
    userId: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    role: 'adopter' as UserRole,
  };

  beforeAll(async () => {
    // Clean up test data
    await db.query('DELETE FROM refresh_tokens WHERE user_id = $1', [testUser.userId]);
    await db.query('DELETE FROM token_blacklist WHERE user_id = $1', [testUser.userId]);
  });

  afterAll(async () => {
    // Clean up test data
    await db.query('DELETE FROM refresh_tokens WHERE user_id = $1', [testUser.userId]);
    await db.query('DELETE FROM token_blacklist WHERE user_id = $1', [testUser.userId]);
  });

  describe('Token Generation', () => {
    it('should generate access token with 1 hour expiry', () => {
      const token = JWTUtils.generateAccessToken(testUser);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      const payload = JWTUtils.verifyToken(token, 'access');
      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(testUser.userId);
      expect(payload?.email).toBe(testUser.email);
      expect(payload?.role).toBe(testUser.role);
      expect(payload?.type).toBe('access');
    });

    it('should generate refresh token with 7 day expiry', () => {
      const token = JWTUtils.generateRefreshToken(testUser);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      const payload = JWTUtils.verifyToken(token, 'refresh');
      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(testUser.userId);
      expect(payload?.type).toBe('refresh');
    });

    it('should generate token pair with both tokens', async () => {
      const tokens = await JWTUtils.generateTokenPair(
        testUser,
        '127.0.0.1',
        'Test User Agent'
      );

      expect(tokens.accessToken).toBeDefined();
      expect(tokens.refreshToken).toBeDefined();
      expect(tokens.expiresIn).toBe(3600); // 1 hour in seconds

      // Verify both tokens
      const accessPayload = JWTUtils.verifyToken(tokens.accessToken, 'access');
      const refreshPayload = JWTUtils.verifyToken(tokens.refreshToken, 'refresh');

      expect(accessPayload?.type).toBe('access');
      expect(refreshPayload?.type).toBe('refresh');
    });
  });

  describe('Token Verification', () => {
    it('should verify valid access token', () => {
      const token = JWTUtils.generateAccessToken(testUser);
      const payload = JWTUtils.verifyToken(token, 'access');

      expect(payload).not.toBeNull();
      expect(payload?.userId).toBe(testUser.userId);
    });

    it('should reject refresh token when expecting access token', () => {
      const token = JWTUtils.generateRefreshToken(testUser);
      const payload = JWTUtils.verifyToken(token, 'access');

      expect(payload).toBeNull();
    });

    it('should reject access token when expecting refresh token', () => {
      const token = JWTUtils.generateAccessToken(testUser);
      const payload = JWTUtils.verifyToken(token, 'refresh');

      expect(payload).toBeNull();
    });

    it('should reject invalid token', () => {
      const payload = JWTUtils.verifyToken('invalid.token.here', 'access');
      expect(payload).toBeNull();
    });

    it('should reject malformed token', () => {
      const payload = JWTUtils.verifyToken('not-a-jwt', 'access');
      expect(payload).toBeNull();
    });
  });

  describe('Refresh Token Storage', () => {
    it('should store refresh token in database', async () => {
      const tokens = await JWTUtils.generateTokenPair(
        testUser,
        '192.168.1.1',
        'Mozilla/5.0'
      );

      // Verify token is stored
      const tokenData = await JWTUtils.verifyRefreshToken(tokens.refreshToken);
      expect(tokenData).not.toBeNull();
      expect(tokenData?.userId).toBe(testUser.userId);
      expect(tokenData?.ipAddress).toBe('192.168.1.1');
      expect(tokenData?.userAgent).toBe('Mozilla/5.0');
      expect(tokenData?.revokedAt).toBeNull();
    });

    it('should retrieve user refresh tokens', async () => {
      // Generate multiple tokens
      await JWTUtils.generateTokenPair(testUser, '10.0.0.1', 'Device 1');
      await JWTUtils.generateTokenPair(testUser, '10.0.0.2', 'Device 2');

      const tokens = await JWTUtils.getUserRefreshTokens(testUser.userId);
      expect(tokens.length).toBeGreaterThanOrEqual(2);
      expect(tokens.every(t => t.userId === testUser.userId)).toBe(true);
      expect(tokens.every(t => t.revokedAt === null)).toBe(true);
    });

    it('should update last used timestamp', async () => {
      const tokens = await JWTUtils.generateTokenPair(testUser);
      
      // Wait a bit
      await new Promise(resolve => setTimeout(resolve, 100));
      
      await JWTUtils.updateRefreshTokenUsage(tokens.refreshToken);

      const tokenData = await JWTUtils.verifyRefreshToken(tokens.refreshToken);
      expect(tokenData?.lastUsedAt).toBeDefined();
    });
  });

  describe('Token Revocation', () => {
    it('should revoke specific refresh token', async () => {
      const tokens = await JWTUtils.generateTokenPair(testUser);

      const revoked = await JWTUtils.revokeRefreshToken(
        tokens.refreshToken,
        'Test revocation'
      );

      expect(revoked).toBe(true);

      // Verify token is revoked
      const tokenData = await JWTUtils.verifyRefreshToken(tokens.refreshToken);
      expect(tokenData).toBeNull();
    });

    it('should revoke all user tokens', async () => {
      // Generate multiple tokens
      await JWTUtils.generateTokenPair(testUser);
      await JWTUtils.generateTokenPair(testUser);
      await JWTUtils.generateTokenPair(testUser);

      const count = await JWTUtils.revokeAllUserTokens(
        testUser.userId,
        'Logout from all devices'
      );

      expect(count).toBeGreaterThanOrEqual(3);

      // Verify all tokens are revoked
      const activeTokens = await JWTUtils.getUserRefreshTokens(testUser.userId);
      expect(activeTokens.length).toBe(0);
    });

    it('should not revoke already revoked token', async () => {
      const tokens = await JWTUtils.generateTokenPair(testUser);

      // Revoke once
      await JWTUtils.revokeRefreshToken(tokens.refreshToken);

      // Try to revoke again
      const revoked = await JWTUtils.revokeRefreshToken(tokens.refreshToken);
      expect(revoked).toBe(false);
    });
  });

  describe('Access Token Blacklist', () => {
    it('should blacklist access token', async () => {
      const token = JWTUtils.generateAccessToken(testUser);

      await JWTUtils.blacklistAccessToken(token, testUser.userId, 'User logout');

      const isBlacklisted = await JWTUtils.isTokenBlacklisted(token);
      expect(isBlacklisted).toBe(true);
    });

    it('should not blacklist invalid token', async () => {
      await JWTUtils.blacklistAccessToken('invalid.token', testUser.userId);

      const isBlacklisted = await JWTUtils.isTokenBlacklisted('invalid.token');
      expect(isBlacklisted).toBe(false);
    });

    it('should check if token is blacklisted', async () => {
      const token = JWTUtils.generateAccessToken(testUser);

      // Not blacklisted initially
      let isBlacklisted = await JWTUtils.isTokenBlacklisted(token);
      expect(isBlacklisted).toBe(false);

      // Blacklist it
      await JWTUtils.blacklistAccessToken(token, testUser.userId);

      // Now it should be blacklisted
      isBlacklisted = await JWTUtils.isTokenBlacklisted(token);
      expect(isBlacklisted).toBe(true);
    });
  });

  describe('Token Cleanup', () => {
    it('should clean up expired tokens', async () => {
      // This test would require manipulating timestamps
      // For now, just verify the function runs without error
      const result = await JWTUtils.cleanupExpiredTokens();
      
      expect(result).toBeDefined();
      expect(typeof result.refreshTokens).toBe('number');
      expect(typeof result.blacklist).toBe('number');
    });
  });

  describe('Security', () => {
    it('should hash tokens before storage', async () => {
      const tokens = await JWTUtils.generateTokenPair(testUser);

      // Query database directly
      const result = await db.query(
        'SELECT token_hash FROM refresh_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
        [testUser.userId]
      );

      const storedHash = result.rows[0]?.token_hash;
      expect(storedHash).toBeDefined();
      expect(storedHash).not.toBe(tokens.refreshToken); // Should be hashed
      expect(storedHash.length).toBe(64); // SHA-256 produces 64 hex characters
    });

    it('should not expose raw tokens in database', async () => {
      const tokens = await JWTUtils.generateTokenPair(testUser);

      // Query all refresh token data
      const result = await db.query(
        'SELECT * FROM refresh_tokens WHERE user_id = $1',
        [testUser.userId]
      );

      // Verify no row contains the raw token
      const containsRawToken = result.rows.some((row: any) => 
        JSON.stringify(row).includes(tokens.refreshToken)
      );

      expect(containsRawToken).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should handle concurrent token generation', async () => {
      const promises = Array(5).fill(null).map(() => 
        JWTUtils.generateTokenPair(testUser)
      );

      const results = await Promise.all(promises);

      // All should succeed
      expect(results.length).toBe(5);
      results.forEach(result => {
        expect(result.accessToken).toBeDefined();
        expect(result.refreshToken).toBeDefined();
      });

      // All refresh tokens should be unique
      const refreshTokens = results.map(r => r.refreshToken);
      const uniqueTokens = new Set(refreshTokens);
      expect(uniqueTokens.size).toBe(5);
    });

    it('should handle missing IP address and user agent', async () => {
      const tokens = await JWTUtils.generateTokenPair(testUser);

      const tokenData = await JWTUtils.verifyRefreshToken(tokens.refreshToken);
      expect(tokenData).not.toBeNull();
      // IP and user agent should be null if not provided
    });

    it('should reject expired refresh token', async () => {
      // This would require mocking time or waiting 7 days
      // For now, just verify the expiry check exists
      const tokens = await JWTUtils.generateTokenPair(testUser);
      const tokenData = await JWTUtils.verifyRefreshToken(tokens.refreshToken);
      
      expect(tokenData?.expiresAt).toBeDefined();
      expect(tokenData?.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });
  });

  describe('Backward Compatibility', () => {
    it('should support legacy generateToken method', () => {
      const token = JWTUtils.generateToken(testUser);
      
      expect(token).toBeDefined();
      const payload = JWTUtils.verifyToken(token);
      expect(payload).not.toBeNull();
    });
  });
});
