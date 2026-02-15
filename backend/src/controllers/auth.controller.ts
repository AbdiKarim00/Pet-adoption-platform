import { Request, Response } from 'express';
import { UserModel } from '../models/user.model';
import { CreateUserDTO, UserRole } from '../types/user';
import { PasswordUtils } from '../utils/password';
import { ValidationUtils } from '../utils/validation';
import { SanitizationUtils } from '../utils/sanitization';
import { ValidationError } from '../utils/errors';
import { JWTUtils } from '../utils/jwt';
import { AuthEmailService } from '../services/auth-email.service';
import { VerificationModel } from '../models/verification.model';
import { PasswordResetModel } from '../models/password-reset.model';
import logger from '../utils/logger';
import { isAppError } from '../utils/errorHandler';
import crypto from 'crypto';

export class AuthController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  static async register(req: Request, res: Response): Promise<void> {
    try {
      // Sanitize inputs
      const email = SanitizationUtils.sanitizeEmail(req.body.email);
      const name = SanitizationUtils.sanitizePlainText(req.body.name);
      const password = req.body.password; // Don't sanitize passwords
      const role = SanitizationUtils.sanitizePlainText(req.body.role);

      // Validate required fields
      if (!email || !password || !name || !role) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'email, password, name, role',
              reason: 'All fields are required',
            },
          },
        });
        return;
      }

      // Truncate name to reasonable length
      const truncatedName = SanitizationUtils.truncate(name, 255);

      // Validate email format (already sanitized)
      if (!ValidationUtils.isValidEmail(email)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid email format',
            details: {
              field: 'email',
              reason: 'Email must be a valid email address',
            },
          },
        });
        return;
      }

      // Validate name is not empty (already sanitized and truncated)
      if (!ValidationUtils.isNotEmpty(truncatedName)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid name',
            details: {
              field: 'name',
              reason: 'Name cannot be empty',
            },
          },
        });
        return;
      }

      // Validate role
      const validRoles = Object.values(UserRole);
      if (!ValidationUtils.isOneOf(role, validRoles)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid role',
            details: {
              field: 'role',
              reason: `Role must be one of: ${validRoles.join(', ')}`,
            },
          },
        });
        return;
      }

      // Validate password strength
      const passwordValidation = PasswordUtils.validateStrength(password);
      if (!passwordValidation.valid) {
        res.status(400).json({
          error: {
            code: 'WEAK_PASSWORD',
            message: 'Password does not meet security requirements',
            details: {
              field: 'password',
              reason: passwordValidation.message,
            },
          },
        });
        return;
      }

      // Create user
      const userData: CreateUserDTO = {
        email,
        password,
        name: truncatedName,
        role: role as UserRole,
      };

      const user = await UserModel.create(userData);

      // Send verification email (non-blocking)
      AuthEmailService.sendVerificationEmail(user.id, user.email, user.name).catch(err => {
        logger.error('Failed to send verification email after registration', {
          userId: user.id,
          email: user.email,
          error: err.message,
        });
      });

      res.status(201).json({
        message: 'Registration initiated. Please verify your email.',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error: unknown) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
            details: {
              field: 'email',
              reason: error.message,
            },
          },
        });
        return;
      }

      logger.error('Registration error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to register user',
        },
      });
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'email, password',
              reason: 'Email and password are required',
            },
          },
        });
        return;
      }

      // Verify credentials
      const user = await UserModel.verifyPassword(email, password);

      if (!user) {
        res.status(401).json({
          error: {
            code: 'AUTHENTICATION_FAILED',
            message: 'Invalid email or password',
            details: {
              field: 'email, password',
              reason: 'The provided credentials are incorrect',
            },
          },
        });
        return;
      }

      // Check if email is verified
      if (!user.is_email_verified) {
        res.status(403).json({
          error: {
            code: 'EMAIL_NOT_VERIFIED',
            message: 'Please verify your email address before logging in.',
            userId: user.id,
          },
        });
        return;
      }

      // Generate access and refresh tokens
      const ipAddress = req.ip || req.socket.remoteAddress;
      const userAgent = req.get('user-agent');
      
      const tokens = await JWTUtils.generateTokenPair(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
        },
        ipAddress,
        userAgent
      );

      logger.info('User logged in successfully', {
        userId: user.id,
        email: user.email,
        ipAddress,
      });

      res.status(200).json({
        message: 'Login successful',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: tokens.expiresIn,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error: unknown) {
      logger.error('Login error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email: req.body.email,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to login',
        },
      });
    }
  }

  /**
   * Verify email OTP
   * POST /api/auth/verify-email
   */
  static async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { userId, code } = req.body;

      if (!userId || !code) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: { field: 'userId, code', reason: 'Both userId and code are required' },
          },
        });
        return;
      }

      const token = await VerificationModel.findLatestByUserId(userId);

      if (!token) {
        res.status(400).json({
          error: {
            code: 'VERIFICATION_FAILED',
            message: 'No verification code found for this user',
          },
        });
        return;
      }

      if (token.code !== code) {
        res.status(400).json({
          error: {
            code: 'VERIFICATION_FAILED',
            message: 'Invalid verification code',
          },
        });
        return;
      }

      if (new Date() > token.expires_at) {
        res.status(400).json({
          error: {
            code: 'VERIFICATION_FAILED',
            message: 'Verification code has expired',
          },
        });
        return;
      }

      // Mark user as verified
      await UserModel.verifyEmail(userId);
      // Clean up tokens
      await VerificationModel.deleteByUserId(userId);

      // Get full user for token generation
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found after verification');
      }

      // Generate JWT token now that they are verified
      const authToken = JWTUtils.generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      res.status(200).json({
        message: 'Email verified successfully',
        token: authToken,
        user,
      });
    } catch (error: unknown) {
      logger.error('Email verification error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.body.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to verify email',
        },
      });
    }
  }

  /**
   * Resend verification OTP
   * POST /api/auth/resend-verification
   */
  static async resendVerification(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email is required',
          },
        });
        return;
      }

      const user = await UserModel.findByEmail(email);

      if (!user) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      if (user.is_email_verified) {
        res.status(400).json({
          error: {
            code: 'ALREADY_VERIFIED',
            message: 'Email is already verified',
          },
        });
        return;
      }

      // Send new verification email
      await AuthEmailService.sendVerificationEmail(user.id, user.email, user.name);

      res.status(200).json({
        message: 'Verification code resent successfully',
      });
    } catch (error: unknown) {
      logger.error('Resend verification error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email: req.body.email,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to resend verification code',
        },
      });
    }
  }

  /**
   * Initiate password reset
   * POST /api/auth/forgot-password
   */
  static async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email is required',
          },
        });
        return;
      }

      const user = await UserModel.findByEmail(email);

      // We return 200 even if user not found for security (prevent email enumeration)
      if (user) {
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

        // Clean up any old tokens first
        await PasswordResetModel.deleteByUserId(user.id);
        // Create new token
        await PasswordResetModel.create(user.id, token, expiresAt);

        // Send email (non-blocking)
        AuthEmailService.sendPasswordResetEmail(user.email, user.name, token).catch(err => {
          logger.error('Failed to send password reset email', {
            userId: user.id,
            email: user.email,
            error: err.message,
          });
        });
      }

      res.status(200).json({
        message: 'If an account exists with that email, a reset link has been sent.',
      });
    } catch (error: unknown) {
      logger.error('Forgot password error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email: req.body.email,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to initiate password reset',
        },
      });
    }
  }

  /**
   * Reset password using token
   * POST /api/auth/reset-password
   */
  static async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Token and new password are required',
          },
        });
        return;
      }

      // Validate password strength
      const passwordValidation = PasswordUtils.validateStrength(password);
      if (!passwordValidation.valid) {
        res.status(400).json({
          error: {
            code: 'WEAK_PASSWORD',
            message: 'Password does not meet security requirements',
            details: {
              field: 'password',
              reason: passwordValidation.message,
            },
          },
        });
        return;
      }

      const resetToken = await PasswordResetModel.findByToken(token);

      if (!resetToken) {
        res.status(400).json({
          error: {
            code: 'INVALID_TOKEN',
            message: 'Invalid or expired password reset token',
          },
        });
        return;
      }

      if (new Date() > resetToken.expires_at) {
        res.status(400).json({
          error: {
            code: 'INVALID_TOKEN',
            message: 'Password reset token has expired',
          },
        });
        return;
      }

      // Check if password was used recently
      const isReused = await PasswordUtils.isPasswordReused(resetToken.user_id, password);
      if (isReused) {
        res.status(400).json({
          error: {
            code: 'PASSWORD_REUSED',
            message: 'Cannot reuse your last 5 passwords',
            details: {
              field: 'password',
              reason: 'Please choose a password you have not used recently',
            },
          },
        });
        return;
      }

      // Update password with history tracking
      await UserModel.updatePassword(resetToken.user_id, password);

      // Clean up all reset tokens for this user
      await PasswordResetModel.deleteByUserId(resetToken.user_id);

      logger.info('Password reset successful', {
        userId: resetToken.user_id,
      });

      res.status(200).json({
        message: 'Password has been reset successfully. You can now log in with your new password.',
      });
    } catch (error: unknown) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      logger.error('Reset password error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to reset password',
        },
      });
    }
  }
  /**
   * Change password for authenticated user
   * PUT /api/auth/change-password
   */
  static async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      if (!currentPassword || !newPassword) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Current password and new password are required',
          },
        });
        return;
      }

      // Get user to verify current password
      const user = await UserModel.findById(userId);
      if (!user) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      // Verify current password
      const userWithPassword = await UserModel.findByEmail(user.email);
      if (!userWithPassword) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      const isCurrentPasswordValid = await PasswordUtils.compare(
        currentPassword,
        userWithPassword.password_hash
      );

      if (!isCurrentPasswordValid) {
        res.status(400).json({
          error: {
            code: 'INVALID_PASSWORD',
            message: 'Current password is incorrect',
            details: {
              field: 'currentPassword',
              reason: 'The current password you entered is incorrect',
            },
          },
        });
        return;
      }

      // Validate new password strength
      const passwordValidation = PasswordUtils.validateStrength(newPassword);
      if (!passwordValidation.valid) {
        res.status(400).json({
          error: {
            code: 'WEAK_PASSWORD',
            message: 'New password does not meet security requirements',
            details: {
              field: 'newPassword',
              reason: passwordValidation.message,
            },
          },
        });
        return;
      }

      // Check if new password was used recently
      const isReused = await PasswordUtils.isPasswordReused(userId, newPassword);
      if (isReused) {
        res.status(400).json({
          error: {
            code: 'PASSWORD_REUSED',
            message: 'Cannot reuse your last 5 passwords',
            details: {
              field: 'newPassword',
              reason: 'Please choose a password you have not used recently',
            },
          },
        });
        return;
      }

      // Update password with history tracking
      await UserModel.updatePassword(userId, newPassword);

      logger.info('Password changed successfully', {
        userId,
      });

      res.status(200).json({
        message: 'Password changed successfully',
      });
    } catch (error: unknown) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      logger.error('Change password error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        userId: req.user?.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to change password',
        },
      });
    }
  }


  /**
   * Refresh access token using refresh token
   * POST /api/auth/refresh
   */
  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Refresh token is required',
          },
        });
        return;
      }

      // Verify refresh token JWT
      const payload = JWTUtils.verifyToken(refreshToken, 'refresh');
      if (!payload) {
        res.status(401).json({
          error: {
            code: 'INVALID_TOKEN',
            message: 'Invalid or expired refresh token',
          },
        });
        return;
      }

      // Verify refresh token exists in database and is not revoked
      const tokenData = await JWTUtils.verifyRefreshToken(refreshToken);
      if (!tokenData) {
        res.status(401).json({
          error: {
            code: 'INVALID_TOKEN',
            message: 'Refresh token not found or has been revoked',
          },
        });
        return;
      }

      // Get user to ensure they still exist and are active
      const user = await UserModel.findById(payload.userId);
      if (!user || !user.is_active) {
        res.status(401).json({
          error: {
            code: 'USER_INACTIVE',
            message: 'User account is inactive',
          },
        });
        return;
      }

      // Update last used timestamp
      await JWTUtils.updateRefreshTokenUsage(refreshToken);

      // Generate new access token
      const newAccessToken = JWTUtils.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      logger.info('Access token refreshed', {
        userId: user.id,
        email: user.email,
      });

      res.status(200).json({
        message: 'Token refreshed successfully',
        accessToken: newAccessToken,
        expiresIn: 3600, // 1 hour
      });
    } catch (error: unknown) {
      logger.error('Token refresh error', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to refresh token',
        },
      });
    }
  }

  /**
   * Logout - revoke refresh token and blacklist access token
   * POST /api/auth/logout
   */
  static async logout(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      const authHeader = req.headers.authorization;

      if (!refreshToken) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Refresh token is required',
          },
        });
        return;
      }

      // Get user from access token if available
      const userId = req.user?.userId;

      // Revoke refresh token
      await JWTUtils.revokeRefreshToken(refreshToken, 'User logout', userId);

      // Blacklist access token if provided
      if (authHeader && authHeader.startsWith('Bearer ') && userId) {
        const accessToken = authHeader.substring(7);
        await JWTUtils.blacklistAccessToken(accessToken, userId, 'User logout');
      }

      logger.info('User logged out', {
        userId,
      });

      res.status(200).json({
        message: 'Logged out successfully',
      });
    } catch (error: unknown) {
      logger.error('Logout error', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to logout',
        },
      });
    }
  }

  /**
   * Logout from all devices - revoke all refresh tokens
   * POST /api/auth/logout-all
   */
  static async logoutAll(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      // Revoke all refresh tokens for user
      const count = await JWTUtils.revokeAllUserTokens(userId, 'User logout from all devices', userId);

      // Blacklist current access token
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const accessToken = authHeader.substring(7);
        await JWTUtils.blacklistAccessToken(accessToken, userId, 'User logout from all devices');
      }

      logger.info('User logged out from all devices', {
        userId,
        tokensRevoked: count,
      });

      res.status(200).json({
        message: 'Logged out from all devices successfully',
        tokensRevoked: count,
      });
    } catch (error: unknown) {
      logger.error('Logout all error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to logout from all devices',
        },
      });
    }
  }

  /**
   * Get active sessions (refresh tokens) for current user
   * GET /api/auth/sessions
   */
  static async getSessions(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      const sessions = await JWTUtils.getUserRefreshTokens(userId);

      res.status(200).json({
        sessions: sessions.map((session) => ({
          id: session.id,
          createdAt: session.createdAt,
          lastUsedAt: session.lastUsedAt || session.createdAt,
          expiresAt: session.expiresAt,
          ipAddress: session.ipAddress,
          userAgent: session.userAgent,
        })),
      });
    } catch (error: unknown) {
      logger.error('Get sessions error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get sessions',
        },
      });
    }
  }

  /**
   * Revoke a specific session (refresh token)
   * DELETE /api/auth/sessions/:sessionId
   */
  static async revokeSession(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { sessionId } = req.params;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      if (!sessionId) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Session ID is required',
          },
        });
        return;
      }

      // Get all user sessions to verify ownership
      const sessions = await JWTUtils.getUserRefreshTokens(userId);
      const session = sessions.find((s) => s.id === sessionId);

      if (!session) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Session not found',
          },
        });
        return;
      }

      // Revoke the session by token hash (we need to add a method for this)
      // For now, we'll use a direct database query
      const { db } = await import('../database/connection');
      await db.query(
        'UPDATE refresh_tokens SET revoked_at = NOW(), revoke_reason = $1, revoked_by = $2 WHERE id = $3',
        ['User revoked session', userId, sessionId]
      );

      logger.info('Session revoked', {
        userId,
        sessionId,
      });

      res.status(200).json({
        message: 'Session revoked successfully',
      });
    } catch (error: unknown) {
      logger.error('Revoke session error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to revoke session',
        },
      });
    }
  }

}
