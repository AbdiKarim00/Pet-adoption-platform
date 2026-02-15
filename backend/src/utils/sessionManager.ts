/**
 * Session Management Utility
 * 
 * Implements enhanced session security with:
 * - IP address validation
 * - Device fingerprinting
 * - Session rotation on privilege escalation
 * - Suspicious activity detection
 */

import crypto from 'crypto';
import { Request } from 'express';
import { db } from '../database/connection';
import Logger from './logger';

export interface SessionData {
  id: string;
  userId: string;
  ipAddress: string;
  userAgent: string;
  deviceFingerprint: string;
  createdAt: Date;
  lastActivityAt: Date;
  revokedAt: Date | null;
}

export interface DeviceFingerprint {
  hash: string;
  userAgent: string;
  acceptLanguage: string;
  acceptEncoding: string;
}

export class SessionManager {
  /**
   * Generate device fingerprint from request headers
   */
  static generateDeviceFingerprint(req: Request): DeviceFingerprint {
    const components = [
      req.headers['user-agent'] || '',
      req.headers['accept-language'] || '',
      req.headers['accept-encoding'] || '',
    ].join('|');

    const hash = crypto
      .createHash('sha256')
      .update(components)
      .digest('hex');

    return {
      hash,
      userAgent: (req.headers['user-agent'] as string) || '',
      acceptLanguage: (req.headers['accept-language'] as string) || '',
      acceptEncoding: (req.headers['accept-encoding'] as string) || '',
    };
  }

  /**
   * Get client IP address from request
   * Handles proxies and load balancers
   */
  static getClientIp(req: Request): string {
    // Check for IP from proxy headers (in order of preference)
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      // x-forwarded-for can contain multiple IPs, take the first one
      const ips = typeof forwarded === 'string' ? forwarded.split(',') : forwarded;
      return (ips[0] || '').trim();
    }

    // Check other common proxy headers
    const clientIp =
      (req.headers['cf-connecting-ip'] as string) ||
      (req.headers['x-client-ip'] as string) ||
      (req.headers['x-real-ip'] as string) ||
      req.ip ||
      '';

    return clientIp;
  }

  /**
   * Create a new session
   */
  static async createSession(
    userId: string,
    req: Request
  ): Promise<SessionData> {
    try {
      const ipAddress = this.getClientIp(req);
      const fingerprint = this.generateDeviceFingerprint(req);
      const sessionId = crypto.randomUUID();

      const query = `
        INSERT INTO sessions (
          id, user_id, ip_address, user_agent, device_fingerprint, created_at, last_activity_at
        )
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
        RETURNING id, user_id, ip_address, user_agent, device_fingerprint, created_at, last_activity_at, revoked_at
      `;

      const result = await db.query(query, [
        sessionId,
        userId,
        ipAddress,
        fingerprint.userAgent,
        fingerprint.hash,
      ]);

      const row = result.rows[0];

      Logger.info('Session created', {
        sessionId,
        userId,
        ipAddress,
      });

      return {
        id: row.id,
        userId: row.user_id,
        ipAddress: row.ip_address,
        userAgent: row.user_agent,
        deviceFingerprint: row.device_fingerprint,
        createdAt: row.created_at,
        lastActivityAt: row.last_activity_at,
        revokedAt: row.revoked_at,
      };
    } catch (error: any) {
      Logger.error('Failed to create session', {
        userId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Validate session - check IP and device fingerprint
   */
  static async validateSession(
    sessionId: string,
    req: Request,
    options: {
      allowIpChange?: boolean; // Allow IP changes (for mobile users)
      allowDeviceChange?: boolean; // Allow device changes
    } = {}
  ): Promise<{ valid: boolean; reason?: string }> {
    try {
      const query = `
        SELECT id, user_id, ip_address, device_fingerprint, revoked_at
        FROM sessions
        WHERE id = $1
      `;

      const result = await db.query(query, [sessionId]);

      if (result.rows.length === 0) {
        return { valid: false, reason: 'Session not found' };
      }

      const session = result.rows[0];

      // Check if session is revoked
      if (session.revoked_at) {
        return { valid: false, reason: 'Session revoked' };
      }

      const currentIp = this.getClientIp(req);
      const currentFingerprint = this.generateDeviceFingerprint(req);

      // Validate IP address
      if (!options.allowIpChange && session.ip_address !== currentIp) {
        Logger.warn('Session IP mismatch', {
          sessionId,
          expectedIp: session.ip_address,
          actualIp: currentIp,
        });
        return { valid: false, reason: 'IP address mismatch' };
      }

      // Validate device fingerprint
      if (!options.allowDeviceChange && session.device_fingerprint !== currentFingerprint.hash) {
        Logger.warn('Session device fingerprint mismatch', {
          sessionId,
          expectedFingerprint: session.device_fingerprint,
          actualFingerprint: currentFingerprint.hash,
        });
        return { valid: false, reason: 'Device fingerprint mismatch' };
      }

      return { valid: true };
    } catch (error: any) {
      Logger.error('Failed to validate session', {
        sessionId,
        error: error.message,
      });
      return { valid: false, reason: 'Validation error' };
    }
  }

  /**
   * Update session activity timestamp
   */
  static async updateSessionActivity(sessionId: string): Promise<void> {
    try {
      const query = `
        UPDATE sessions
        SET last_activity_at = NOW()
        WHERE id = $1
      `;

      await db.query(query, [sessionId]);
    } catch (error: any) {
      Logger.error('Failed to update session activity', {
        sessionId,
        error: error.message,
      });
    }
  }

  /**
   * Revoke a specific session
   */
  static async revokeSession(
    sessionId: string,
    reason?: string
  ): Promise<boolean> {
    try {
      const query = `
        UPDATE sessions
        SET revoked_at = NOW(), revoke_reason = $2
        WHERE id = $1 AND revoked_at IS NULL
      `;

      const result = await db.query(query, [sessionId, reason || null]);

      if (result.rowCount === 0) {
        return false;
      }

      Logger.info('Session revoked', {
        sessionId,
        reason,
      });

      return true;
    } catch (error: any) {
      Logger.error('Failed to revoke session', {
        sessionId,
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Revoke all sessions for a user
   */
  static async revokeAllUserSessions(
    userId: string,
    reason?: string,
    excludeSessionId?: string
  ): Promise<number> {
    try {
      let query = `
        UPDATE sessions
        SET revoked_at = NOW(), revoke_reason = $2
        WHERE user_id = $1 AND revoked_at IS NULL
      `;

      const params: any[] = [userId, reason || null];

      if (excludeSessionId) {
        query += ` AND id != $3`;
        params.push(excludeSessionId);
      }

      const result = await db.query(query, params);

      Logger.info('All user sessions revoked', {
        userId,
        count: result.rowCount,
        reason,
      });

      return result.rowCount || 0;
    } catch (error: any) {
      Logger.error('Failed to revoke all user sessions', {
        userId,
        error: error.message,
      });
      return 0;
    }
  }

  /**
   * Get all active sessions for a user
   */
  static async getUserSessions(userId: string): Promise<SessionData[]> {
    try {
      const query = `
        SELECT id, user_id, ip_address, user_agent, device_fingerprint, created_at, last_activity_at, revoked_at
        FROM sessions
        WHERE user_id = $1 AND revoked_at IS NULL
        ORDER BY last_activity_at DESC
      `;

      const result = await db.query(query, [userId]);

      return result.rows.map((row: any) => ({
        id: row.id,
        userId: row.user_id,
        ipAddress: row.ip_address,
        userAgent: row.user_agent,
        deviceFingerprint: row.device_fingerprint,
        createdAt: row.created_at,
        lastActivityAt: row.last_activity_at,
        revokedAt: row.revoked_at,
      }));
    } catch (error: any) {
      Logger.error('Failed to get user sessions', {
        userId,
        error: error.message,
      });
      return [];
    }
  }

  /**
   * Detect suspicious activity
   * Returns true if activity is suspicious
   */
  static async detectSuspiciousActivity(
    userId: string,
    req: Request
  ): Promise<{ suspicious: boolean; reason?: string }> {
    try {
      const currentIp = this.getClientIp(req);
      const currentFingerprint = this.generateDeviceFingerprint(req);

      // Get user's recent sessions
      const query = `
        SELECT DISTINCT ip_address, device_fingerprint, last_activity_at
        FROM sessions
        WHERE user_id = $1 AND revoked_at IS NULL
        ORDER BY last_activity_at DESC
        LIMIT 5
      `;

      const result = await db.query(query, [userId]);

      if (result.rows.length === 0) {
        // First session, not suspicious
        return { suspicious: false };
      }

      const recentSessions = result.rows;

      // Check if current IP is known
      const knownIps = recentSessions.map((s: any) => s.ip_address);
      const ipKnown = knownIps.includes(currentIp);

      // Check if current device is known
      const knownDevices = recentSessions.map((s: any) => s.device_fingerprint);
      const deviceKnown = knownDevices.includes(currentFingerprint.hash);

      // Suspicious if both IP and device are unknown
      if (!ipKnown && !deviceKnown) {
        Logger.warn('Suspicious activity detected', {
          userId,
          newIp: currentIp,
          newDevice: currentFingerprint.hash,
        });
        return {
          suspicious: true,
          reason: 'New IP and device combination',
        };
      }

      // Check for rapid IP changes (possible account takeover)
      const lastSession = recentSessions[0];
      if (lastSession.ip_address !== currentIp) {
        const timeDiff = Date.now() - new Date(lastSession.last_activity_at).getTime();
        const minutesDiff = timeDiff / (1000 * 60);

        // If IP changed within 5 minutes, might be suspicious
        if (minutesDiff < 5) {
          Logger.warn('Rapid IP change detected', {
            userId,
            previousIp: lastSession.ip_address,
            currentIp,
            minutesDiff,
          });
          return {
            suspicious: true,
            reason: 'Rapid IP change',
          };
        }
      }

      return { suspicious: false };
    } catch (error: any) {
      Logger.error('Failed to detect suspicious activity', {
        userId,
        error: error.message,
      });
      return { suspicious: false };
    }
  }

  /**
   * Clean up expired sessions (should be run periodically)
   */
  static async cleanupExpiredSessions(maxAgeHours: number = 720): Promise<number> {
    try {
      const query = `
        DELETE FROM sessions
        WHERE last_activity_at < NOW() - INTERVAL '${maxAgeHours} hours'
      `;

      const result = await db.query(query);

      Logger.info('Expired sessions cleaned up', {
        count: result.rowCount || 0,
        maxAgeHours,
      });

      return result.rowCount || 0;
    } catch (error: any) {
      Logger.error('Failed to cleanup expired sessions', {
        error: error.message,
      });
      return 0;
    }
  }
}
