import { db } from '../database/connection';
import { User, CreateUserDTO, UserProfile, UserRole } from '../types/user';
import { PasswordUtils } from '../utils/password';
import { DatabaseError, ValidationError } from '../utils/errors';

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: string;
  oauth_provider: string | null;
  oauth_provider_id: string | null;
  avatar_url: string | null;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
  is_email_verified: boolean;
}

export class UserModel {
  /**
   * Create a new user with hashed password
   */
  static async create(userData: CreateUserDTO): Promise<UserProfile> {
    try {
      // Hash the password
      const passwordHash = await PasswordUtils.hash(userData.password);

      const query = `
        INSERT INTO users (email, password_hash, name, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, email, name, role, oauth_provider, oauth_provider_id, 
                  avatar_url, created_at, updated_at, is_active, is_email_verified
      `;

      const result = await db.query(query, [
        userData.email.toLowerCase(),
        passwordHash,
        userData.name,
        userData.role,
      ]);

      const user = this.mapToUserProfile(result.rows[0]);

      // Save password to history (non-blocking)
      PasswordUtils.saveToHistory(user.id, passwordHash).catch(err => {
        console.error('Failed to save password to history:', err);
      });

      return user;
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
        // Unique constraint violation
        throw new ValidationError('Email already exists');
      }
      console.error('Failed to create user:', error);
      throw new DatabaseError('Failed to create user');
    }
  }

  /**
   * Find user by email (includes password hash for authentication)
   */
  static async findByEmail(email: string): Promise<User | null> {
    try {
      const query = `
        SELECT id, email, password_hash, name, role, oauth_provider, oauth_provider_id, 
               avatar_url, created_at, updated_at, is_active, is_email_verified
        FROM users
        WHERE email = $1 AND is_active = true
      `;

      const result = await db.query(query, [email.toLowerCase()]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToUser(result.rows[0]);
    } catch (error) {
      console.error('Failed to find user by email:', error);
      throw new DatabaseError('Failed to find user by email');
    }
  }

  /**
   * Find user by ID
   */
  static async findById(id: string): Promise<UserProfile | null> {
    try {
      const query = `
        SELECT id, email, name, role, oauth_provider, oauth_provider_id, 
               avatar_url, created_at, updated_at, is_active, is_email_verified
        FROM users
        WHERE id = $1 AND is_active = true
      `;

      const result = await db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapToUserProfile(result.rows[0]);
    } catch (error) {
      console.error('Failed to find user by ID:', error);
      throw new DatabaseError('Failed to find user by ID');
    }
  }

  /**
   * Update user profile
   */
  static async update(id: string, updates: Partial<Pick<User, 'name' | 'email'>>): Promise<UserProfile> {
    try {
      const fields: string[] = [];
      const values: unknown[] = [];
      let paramCount = 1;

      if (updates.name !== undefined) {
        fields.push(`name = $${paramCount++}`);
        values.push(updates.name);
      }

      if (updates.email !== undefined) {
        fields.push(`email = $${paramCount++}`);
        values.push(updates.email.toLowerCase());
      }

      if (fields.length === 0) {
        throw new ValidationError('No fields to update');
      }

      values.push(id);

      const query = `
        UPDATE users
        SET ${fields.join(', ')}
        WHERE id = $${paramCount} AND is_active = true
        RETURNING id, email, name, role, oauth_provider, oauth_provider_id, 
                  avatar_url, created_at, updated_at, is_active, is_email_verified
      `;

      const result = await db.query(query, values);

      if (result.rows.length === 0) {
        throw new ValidationError('User not found');
      }

      return this.mapToUserProfile(result.rows[0]);
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
        throw new ValidationError('Email already exists');
      }
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Failed to update user:', error);
      throw new DatabaseError('Failed to update user');
    }
  }

  /**
   * Update user password with history tracking
   */
  static async updatePassword(id: string, newPassword: string): Promise<void> {
    try {
      // Check if password was used recently
      const isReused = await PasswordUtils.isPasswordReused(id, newPassword);
      if (isReused) {
        throw new ValidationError('Cannot reuse your last 5 passwords');
      }

      // Hash the new password
      const passwordHash = await PasswordUtils.hash(newPassword);

      const query = `
        UPDATE users
        SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 AND is_active = true
        RETURNING id
      `;

      const result = await db.query(query, [passwordHash, id]);

      if (result.rows.length === 0) {
        throw new ValidationError('User not found');
      }

      // Save password to history (non-blocking)
      PasswordUtils.saveToHistory(id, passwordHash).catch(err => {
        console.error('Failed to save password to history:', err);
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Failed to update password:', error);
      throw new DatabaseError('Failed to update password');
    }
  }

  /**
   * Mark user email as verified
   */
  static async verifyEmail(id: string): Promise<boolean> {
    try {
      const query = `
        UPDATE users
        SET is_email_verified = true, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND is_active = true
        RETURNING id
      `;
      const result = await db.query(query, [id]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Failed to verify email:', error);
      throw new DatabaseError('Failed to verify email');
    }
  }

  /**
   * Delete user account (soft delete by setting is_active to false)
   * Anonymizes PII while preserving statistics for adoptions and donations
   */
  static async delete(id: string): Promise<boolean> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Get user info before deletion
      const userQuery = 'SELECT role FROM users WHERE id = $1 AND is_active = true';
      const userResult = await client.query(userQuery, [id]);

      if (userResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      // Anonymize user PII but keep the record for foreign key relationships
      const anonymizeUserQuery = `
        UPDATE users
        SET 
          is_active = false,
          email = CONCAT('deleted_', id, '@deleted.local'),
          name = 'Deleted User',
          password_hash = '',
          oauth_provider = NULL,
          oauth_provider_id = NULL,
          avatar_url = NULL,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING id
      `;
      await client.query(anonymizeUserQuery, [id]);

      // Anonymize contact information in applications (adopter)
      const anonymizeApplicationsQuery = `
        UPDATE applications
        SET 
          contact_phone = 'REDACTED',
          housing_situation = 'Information removed for privacy',
          pet_experience = 'Information removed for privacy',
          reference_info = NULL,
          updated_at = CURRENT_TIMESTAMP
        WHERE adopter_id = $1
      `;
      await client.query(anonymizeApplicationsQuery, [id]);

      // Anonymize foster profile information
      const anonymizeFosterQuery = `
        UPDATE foster_profiles
        SET 
          phone = 'REDACTED',
          address = 'Information removed for privacy',
          other_pets = NULL,
          experience = NULL,
          updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $1
      `;
      await client.query(anonymizeFosterQuery, [id]);

      // Note: We do NOT delete or anonymize:
      // - Applications (preserves adoption statistics)
      // - Donations (preserves donation statistics, already supports anonymous)
      // - Organization profiles (business entities, not personal)
      // - Pet listings (belong to organizations)
      // - Placements (preserves foster statistics)
      // These records maintain their foreign key relationships but the user is anonymized

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Failed to delete user:', error);
      throw new DatabaseError('Failed to delete user');
    } finally {
      client.release();
    }
  }

  /**
   * Verify user password
   */
  static async verifyPassword(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email);

    if (!user) {
      return null;
    }

    const isValid = await PasswordUtils.compare(password, user.password_hash);

    if (!isValid) {
      return null;
    }

    return user;
  }

  /**
   * Map database row to User interface
   */
  private static mapToUser(row: UserRow): User {
    return {
      id: row.id,
      email: row.email,
      password_hash: row.password_hash,
      name: row.name,
      role: row.role as UserRole,
      oauth_provider: row.oauth_provider,
      oauth_provider_id: row.oauth_provider_id,
      avatar_url: row.avatar_url,
      created_at: row.created_at,
      updated_at: row.updated_at,
      is_active: row.is_active,
      is_email_verified: row.is_email_verified,
    };
  }

  /**
   * Map database row to UserProfile interface (excludes password_hash)
   */
  private static mapToUserProfile(row: UserRow): UserProfile {
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role as UserRole,
      oauth_provider: row.oauth_provider,
      oauth_provider_id: row.oauth_provider_id,
      avatar_url: row.avatar_url,
      created_at: row.created_at,
      updated_at: row.updated_at,
      is_active: row.is_active,
      is_email_verified: row.is_email_verified,
    };
  }
}
