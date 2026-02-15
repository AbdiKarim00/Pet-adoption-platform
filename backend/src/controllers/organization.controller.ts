import { Request, Response } from 'express';
import { OrganizationModel } from '../models/organization.model';
import { CreateOrganizationProfileDTO, OrganizationType, VerificationDecisionDTO } from '../types/organization';
import { ValidationError } from '../utils/errors';
import { ValidationUtils } from '../utils/validation';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';
import { isAppError } from '../utils/errorHandler';

export class OrganizationController {
  /**
   * Get all organizations (public)
   * GET /api/organizations
   */
  static async getAllOrganizations(req: Request, res: Response): Promise<void> {
    try {
      const { organization_type, search, limit = 20, offset = 0 } = req.query;

      const filters: Record<string, unknown> = {};

      if (organization_type) {
        filters.organization_type = organization_type as OrganizationType;
      }

      if (search) {
        filters.search = search as string;
      }

      const organizations = await OrganizationModel.getVerifiedOrganizations(filters);

      // Apply pagination
      const limitNum = Math.min(parseInt(limit as string) || 20, 100);
      const offsetNum = parseInt(offset as string) || 0;
      const paginatedOrganizations = organizations.slice(offsetNum, offsetNum + limitNum);

      res.status(200).json({
        organizations: paginatedOrganizations,
        count: paginatedOrganizations.length,
        total: organizations.length,
        limit: limitNum,
        offset: offsetNum,
      });
    } catch (error: unknown) {
      console.error('Get all organizations error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get organizations',
        },
      });
    }
  }

  /**
   * Create organization profile
   * POST /api/organizations
   */
  static async createProfile(req: Request, res: Response): Promise<void> {
    try {
      const { organization_name, organization_type, registration_number, physical_address, phone, description } = req.body;
      const userId = req.user?.userId; // From auth middleware

      if (!userId) {
        Logger.warn('Organization profile creation attempted without authentication', {
          requestId: req.requestId,
          ip: req.ip,
        });
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      // Sanitize inputs
      const sanitizedName = SanitizationUtils.sanitizePlainText(organization_name);
      const sanitizedType = SanitizationUtils.sanitizeEnum(organization_type, Object.values(OrganizationType));
      const sanitizedRegistrationNumber = registration_number ? SanitizationUtils.sanitizePlainText(registration_number) : undefined;
      const sanitizedAddress = SanitizationUtils.sanitizePlainText(physical_address);
      const sanitizedPhone = SanitizationUtils.sanitizePhone(phone);
      const sanitizedDescription = description ? SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(description), 2000) : undefined;

      // Validate required fields
      if (!sanitizedName || !sanitizedType || !sanitizedAddress || !sanitizedPhone) {
        Logger.warn('Organization profile creation failed - missing required fields', {
          requestId: req.requestId,
          userId,
          missingFields: {
            name: !sanitizedName,
            type: !sanitizedType,
            address: !sanitizedAddress,
            phone: !sanitizedPhone,
          },
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'organization_name, organization_type, physical_address, phone',
              reason: 'All fields are required',
            },
          },
        });
        return;
      }

      // Validate organization name is not empty
      if (!ValidationUtils.isNotEmpty(sanitizedName)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid organization name',
            details: {
              field: 'organization_name',
              reason: 'Organization name cannot be empty',
            },
          },
        });
        return;
      }

      // Validate organization type
      const validTypes = Object.values(OrganizationType);
      if (!ValidationUtils.isOneOf(sanitizedType, validTypes)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid organization type',
            details: {
              field: 'organization_type',
              reason: `Organization type must be one of: ${validTypes.join(', ')}`,
            },
          },
        });
        return;
      }

      // Validate physical address is not empty
      if (!ValidationUtils.isNotEmpty(sanitizedAddress)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid physical address',
            details: {
              field: 'physical_address',
              reason: 'Physical address cannot be empty',
            },
          },
        });
        return;
      }

      // Validate phone is not empty
      if (!ValidationUtils.isNotEmpty(sanitizedPhone)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid phone number',
            details: {
              field: 'phone',
              reason: 'Phone number cannot be empty',
            },
          },
        });
        return;
      }

      // Validate documents are provided
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        Logger.warn('Organization profile creation failed - no documents provided', {
          requestId: req.requestId,
          userId,
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing verification documents',
            details: {
              field: 'documents',
              reason: 'At least one verification document is required',
            },
          },
        });
        return;
      }

      // Create organization profile
      const profileData: CreateOrganizationProfileDTO = {
        user_id: userId,
        organization_name: sanitizedName,
        organization_type: sanitizedType,
        registration_number: sanitizedRegistrationNumber,
        physical_address: sanitizedAddress,
        phone: sanitizedPhone,
        description: sanitizedDescription,
        documents: files,
      };

      const profile = await OrganizationModel.create(profileData);

      Logger.info('Organization profile created successfully', {
        requestId: req.requestId,
        userId,
        organizationId: profile.id,
        organizationType: sanitizedType,
      });

      res.status(201).json({
        message: 'Organization profile created successfully',
        profile,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        Logger.warn('Organization profile creation validation error', {
          requestId: req.requestId,
          userId: req.user?.userId,
          error: error.message,
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      Logger.error('Organization profile creation failed', {
        requestId: req.requestId,
        userId: req.user?.userId,
        error: (error as Error).message,
        stack: (error as Error).stack,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create organization profile',
        },
      });
    }
  }

  /**
   * Get organization profile by ID
   * GET /api/organizations/:id
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const profile = await OrganizationModel.findById(id);

      if (!profile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Organization profile not found',
          },
        });
        return;
      }

      // Get documents
      const documents = await OrganizationModel.getDocuments(id);

      res.status(200).json({
        profile,
        documents,
      });
    } catch (error: unknown) {
      console.error('Get organization profile error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get organization profile',
        },
      });
    }
  }

  /**
   * Get current user's organization profile
   * GET /api/organizations/me
   */
  static async getMyProfile(req: Request, res: Response): Promise<void> {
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

      const profile = await OrganizationModel.findByUserId(userId);

      if (!profile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Organization profile not found',
          },
        });
        return;
      }

      // Get documents
      const documents = await OrganizationModel.getDocuments(profile.id);

      res.status(200).json({
        profile,
        documents,
      });
    } catch (error: any) {
      console.error('Get my organization profile error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get organization profile',
        },
      });
    }
  }

  /**
   * Get pending verification requests (admin only)
   * GET /api/organizations/verifications/pending
   */
  static async getPendingVerifications(_req: Request, res: Response): Promise<void> {
    try {
      const profiles = await OrganizationModel.getPendingVerifications();

      res.status(200).json({
        profiles,
        count: profiles.length,
      });
    } catch (error: unknown) {
      console.error('Get pending verifications error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get pending verifications',
        },
      });
    }
  }

  /**
   * Review verification request (admin only)
   * POST /api/organizations/:id/verify
   */
  static async reviewVerification(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { decision, reason } = req.body;
      const adminId = req.user?.userId;

      if (!adminId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated',
          },
        });
        return;
      }

      // Validate decision
      if (!decision || !['approve', 'reject'].includes(decision)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid decision',
            details: {
              field: 'decision',
              reason: 'Decision must be either "approve" or "reject"',
            },
          },
        });
        return;
      }

      // Validate reason for rejection
      if (decision === 'reject' && !reason) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Reason required for rejection',
            details: {
              field: 'reason',
              reason: 'A reason must be provided when rejecting a verification request',
            },
          },
        });
        return;
      }

      const decisionData: VerificationDecisionDTO = {
        decision,
        reason,
        admin_id: adminId,
      };

      const profile = await OrganizationModel.reviewVerification(id, decisionData);

      res.status(200).json({
        message: `Verification ${decision === 'approve' ? 'approved' : 'rejected'} successfully`,
        profile,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      console.error('Review verification error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to review verification',
        },
      });
    }
  }

  /**
   * Get verified organizations (public)
   * GET /api/organizations/verified
   */
  static async getVerifiedOrganizations(req: Request, res: Response): Promise<void> {
    try {
      const { organization_type, search } = req.query;

      const filters: Record<string, unknown> = {};

      if (organization_type) {
        filters.organization_type = organization_type as OrganizationType;
      }

      if (search) {
        filters.search = search as string;
      }

      const organizations = await OrganizationModel.getVerifiedOrganizations(filters);

      res.status(200).json({
        organizations,
        count: organizations.length,
      });
    } catch (error: unknown) {
      console.error('Get verified organizations error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get verified organizations',
        },
      });
    }
  }
}
