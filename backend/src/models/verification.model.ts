import { db } from '../database/connection';
import { DatabaseError } from '../utils/errors';

export interface VerificationToken {
    id: string;
    user_id: string;
    code: string;
    expires_at: Date;
    created_at: Date;
}

export class VerificationModel {
    /**
     * Create a new verification token
     */
    static async create(userId: string, code: string, expiresAt: Date): Promise<VerificationToken> {
        try {
            const query = `
        INSERT INTO email_verification_tokens (user_id, code, expires_at)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, code, expires_at, created_at
      `;

            const result = await db.query(query, [userId, code, expiresAt]);
            return result.rows[0];
        } catch (error) {
            console.error('Failed to create verification token:', error);
            throw new DatabaseError('Failed to create verification token');
        }
    }

    /**
     * Find the latest verification token for a user
     */
    static async findLatestByUserId(userId: string): Promise<VerificationToken | null> {
        try {
            const query = `
        SELECT id, user_id, code, expires_at, created_at
        FROM email_verification_tokens
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 1
      `;

            const result = await db.query(query, [userId]);
            return result.rows.length > 0 ? result.rows[0] : null;
        } catch (error) {
            console.error('Failed to find verification token:', error);
            throw new DatabaseError('Failed to find verification token');
        }
    }

    /**
     * Delete all tokens for a user (after successful verification)
     */
    static async deleteByUserId(userId: string): Promise<void> {
        try {
            const query = `DELETE FROM email_verification_tokens WHERE user_id = $1`;
            await db.query(query, [userId]);
        } catch (error) {
            console.error('Failed to delete verification tokens:', error);
            throw new DatabaseError('Failed to delete verification tokens');
        }
    }
}
