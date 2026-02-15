import { db } from '../database/connection';
import { DatabaseError } from '../utils/errors';

export interface PasswordResetToken {
    id: string;
    user_id: string;
    token: string;
    expires_at: Date;
    created_at: Date;
}

export class PasswordResetModel {
    /**
     * Create a new password reset token
     */
    static async create(userId: string, token: string, expiresAt: Date): Promise<PasswordResetToken> {
        try {
            const query = `
        INSERT INTO password_reset_tokens (user_id, token, expires_at)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, token, expires_at, created_at
      `;

            const result = await db.query(query, [userId, token, expiresAt]);
            return result.rows[0];
        } catch (error) {
            console.error('Failed to create password reset token:', error);
            throw new DatabaseError('Failed to create password reset token');
        }
    }

    /**
     * Find a token record by the token string
     */
    static async findByToken(token: string): Promise<PasswordResetToken | null> {
        try {
            const query = `
        SELECT id, user_id, token, expires_at, created_at
        FROM password_reset_tokens
        WHERE token = $1
      `;

            const result = await db.query(query, [token]);
            return result.rows.length > 0 ? result.rows[0] : null;
        } catch (error) {
            console.error('Failed to find password reset token:', error);
            throw new DatabaseError('Failed to find password reset token');
        }
    }

    /**
     * Delete all tokens for a user (after successful reset or on new request)
     */
    static async deleteByUserId(userId: string): Promise<void> {
        try {
            const query = `DELETE FROM password_reset_tokens WHERE user_id = $1`;
            await db.query(query, [userId]);
        } catch (error) {
            console.error('Failed to delete password reset tokens:', error);
            throw new DatabaseError('Failed to delete password reset tokens');
        }
    }
}
