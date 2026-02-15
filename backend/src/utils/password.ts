import bcrypt from 'bcrypt';
import { db } from '../database/connection';
import Logger from './logger';

const SALT_ROUNDS = 12; // Increased from 10 for better security
const PASSWORD_HISTORY_COUNT = 5; // Track last 5 passwords

export class PasswordUtils {
  /**
   * Hash a plain text password using bcrypt
   * @param password - Plain text password
   * @returns Hashed password
   */
  static async hash(password: string): Promise<string> {
    return await bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Compare a plain text password with a hashed password
   * @param password - Plain text password
   * @param hash - Hashed password
   * @returns True if passwords match, false otherwise
   */
  static async compare(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Enhanced password strength validation
   * Requirements:
   * - At least 12 characters (increased from 8)
   * - Contains at least one uppercase letter
   * - Contains at least one lowercase letter
   * - Contains at least one number
   * - Contains at least one special character
   * - Not a common password
   * - No sequential characters
   * - No repeated characters
   * @param password - Password to validate
   * @returns Validation result with message
   */
  static validateStrength(password: string): { valid: boolean; message?: string } {
    // Length check (minimum)
    if (password.length < 12) {
      return { 
        valid: false, 
        message: 'Password must be at least 12 characters long' 
      };
    }

    // Length check (maximum - prevent DoS)
    if (password.length > 128) {
      return { 
        valid: false, 
        message: 'Password must not exceed 128 characters' 
      };
    }

    // Uppercase check
    if (!/[A-Z]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one uppercase letter' 
      };
    }

    // Lowercase check
    if (!/[a-z]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one lowercase letter' 
      };
    }

    // Number check
    if (!/[0-9]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one number' 
      };
    }

    // Special character check
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      return { 
        valid: false, 
        message: 'Password must contain at least one special character (!@#$%^&*...)' 
      };
    }

    // Check against common passwords
    if (this.isCommonPassword(password)) {
      return { 
        valid: false, 
        message: 'This password is too common. Please choose a more unique password' 
      };
    }

    // Check for sequential characters
    if (this.hasSequentialCharacters(password)) {
      return { 
        valid: false, 
        message: 'Password should not contain sequential characters (e.g., 123, abc)' 
      };
    }

    // Check for repeated characters
    if (this.hasRepeatedCharacters(password)) {
      return { 
        valid: false, 
        message: 'Password should not contain repeated characters (e.g., aaa, 111)' 
      };
    }

    return { valid: true };
  }

  /**
   * Check if password is in common password list
   * Based on OWASP Top 10 and common password databases
   */
  private static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password', 'password123', '12345678', 'qwerty', 'abc123',
      'monkey', '1234567', 'letmein', 'trustno1', 'dragon',
      'baseball', 'iloveyou', 'master', 'sunshine', 'ashley',
      'bailey', 'passw0rd', 'shadow', '123123', '654321',
      'superman', 'qazwsx', 'michael', 'football', 'welcome',
      'jesus', 'ninja', 'mustang', 'password1', '123456789',
      'password!', 'admin', 'root', 'user', 'test',
      'guest', 'info', 'adm', 'mysql', 'oracle',
      'ftp', 'pi', 'puppet', 'ansible', 'ec2-user',
      'vagrant', 'azureuser', 'administrator', 'changeme', 'default',
    ];

    const lowerPassword = password.toLowerCase();
    return commonPasswords.some(common => lowerPassword.includes(common));
  }

  /**
   * Check for sequential characters (keyboard patterns and sequences)
   */
  private static hasSequentialCharacters(password: string): boolean {
    const sequences = [
      '0123456789', 'abcdefghijklmnopqrstuvwxyz', 
      'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
      'qwertyuiopasdfghjklzxcvbnm', // Full keyboard
    ];

    const lowerPassword = password.toLowerCase();

    for (const sequence of sequences) {
      // Check forward sequences
      for (let i = 0; i < sequence.length - 2; i++) {
        const seq = sequence.substring(i, i + 3);
        if (lowerPassword.includes(seq)) {
          return true;
        }
      }
      
      // Check reverse sequences
      const reversed = sequence.split('').reverse().join('');
      for (let i = 0; i < reversed.length - 2; i++) {
        const seq = reversed.substring(i, i + 3);
        if (lowerPassword.includes(seq)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check for repeated characters (3 or more in a row)
   */
  private static hasRepeatedCharacters(password: string): boolean {
    const regex = /(.)\1{2,}/; // 3 or more repeated characters
    return regex.test(password);
  }

  /**
   * Check if password was used recently
   * Prevents password reuse within last N passwords
   */
  static async isPasswordReused(userId: string, newPassword: string): Promise<boolean> {
    try {
      const query = `
        SELECT password_hash 
        FROM password_history 
        WHERE user_id = $1 
        ORDER BY created_at DESC 
        LIMIT $2
      `;

      const result = await db.query(query, [userId, PASSWORD_HISTORY_COUNT]);

      for (const row of result.rows) {
        const isMatch = await this.compare(newPassword, row.password_hash);
        if (isMatch) {
          return true;
        }
      }

      return false;
    } catch (error: any) {
      Logger.error('Error checking password history', {
        error: error.message,
        userId,
      });
      // Fail open - don't block password change if history check fails
      return false;
    }
  }

  /**
   * Save password to history
   * Maintains history of last N passwords
   */
  static async saveToHistory(userId: string, passwordHash: string): Promise<void> {
    try {
      // Insert new password into history
      const insertQuery = `
        INSERT INTO password_history (user_id, password_hash)
        VALUES ($1, $2)
      `;
      await db.query(insertQuery, [userId, passwordHash]);

      // Clean up old history entries (keep only last N)
      const cleanupQuery = `
        DELETE FROM password_history
        WHERE user_id = $1
        AND id NOT IN (
          SELECT id FROM password_history
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        )
      `;
      await db.query(cleanupQuery, [userId, PASSWORD_HISTORY_COUNT]);

      Logger.debug('Password saved to history', { userId });
    } catch (error: any) {
      Logger.error('Error saving password to history', {
        error: error.message,
        userId,
      });
      // Don't throw - password history is not critical
    }
  }

  /**
   * Generate a strong random password
   * Useful for temporary passwords or password reset
   */
  static generateRandomPassword(length: number = 16): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const allChars = uppercase + lowercase + numbers + special;
    
    let password = '';
    
    // Ensure at least one of each type
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }
}
