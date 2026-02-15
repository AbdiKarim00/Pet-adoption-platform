import { Request, Response } from 'express';
import { UserModel } from '../models/user.model';
import { ValidationUtils } from '../utils/validation';
import { ValidationError } from '../utils/errors';
import { AuthorizationService } from '../services/authorization.service';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';
import { isAppError } from '../utils/errorHandler';

export class UserController {
  /**
   * Get user profile
   * GET /api/users/profile
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      const user = await UserModel.findById(req.user.userId);

      if (!user) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      res.status(200).json({
        user,
      });
    } catch (error: unknown) {
      Logger.error('Get profile error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        userId: req.user?.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve user profile',
        },
      });
    }
  }

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  static async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      const { name, email } = req.body;

      // Sanitize inputs
      const sanitizedName = name ? SanitizationUtils.sanitizePlainText(name) : undefined;
      const sanitizedEmail = email ? SanitizationUtils.sanitizeEmail(email) : undefined;

      // Validate at least one field is provided
      if (!sanitizedName && !sanitizedEmail) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No fields to update',
            details: {
              field: 'name, email',
              reason: 'At least one field must be provided',
            },
          },
        });
        return;
      }

      const updates: { name?: string; email?: string } = {};

      // Validate name if provided
      if (sanitizedName !== undefined) {
        if (!ValidationUtils.isNotEmpty(sanitizedName)) {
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
        updates.name = SanitizationUtils.truncate(sanitizedName, 255);
      }

      // Validate email if provided
      if (sanitizedEmail !== undefined) {
        if (!ValidationUtils.isValidEmail(sanitizedEmail)) {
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
        updates.email = sanitizedEmail;
      }

      const user = await UserModel.update(req.user.userId, updates);

      res.status(200).json({
        message: 'Profile updated successfully',
        user,
      });
    } catch (error: any) {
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

      console.error('Update profile error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update user profile',
        },
      });
    }
  }

  /**
   * Delete user account
   * DELETE /api/users/profile
   */
  static async deleteAccount(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      const deleted = await UserModel.delete(req.user.userId);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Account deleted successfully',
      });
    } catch (error: unknown) {
      Logger.error('Delete account error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        userId: req.user?.userId,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete account',
        },
      });
    }
  }

  /**
   * Get user profile by ID (with access control)
   * GET /api/users/:id
   * Requirement 12.4: Contact information access control
   */
  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;
      const requestingUserRole = req.user?.role;

      if (!requestingUserId || !requestingUserRole) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      const user = await UserModel.findById(id);

      if (!user) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      // Check authorization for accessing contact information
      const canAccess = await AuthorizationService.canAccessUserContactInfo(
        requestingUserId,
        requestingUserRole,
        id
      );

      if (!canAccess) {
        // Return limited profile without contact information
        const limitedProfile = {
          id: user.id,
          name: user.name,
          role: user.role,
          avatar_url: user.avatar_url,
        };

        res.status(200).json({
          user: limitedProfile,
        });
        return;
      }

      // Return full profile with contact information
      res.status(200).json({
        user,
      });
    } catch (error: unknown) {
      Logger.error('Get user by ID error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        userId: req.user?.userId,
        targetUserId: req.params.id,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve user profile',
        },
      });
    }
  }
}
