import { Request, Response } from 'express';
import { ApplicationModel } from '../models/application.model';
import { CreateApplicationDTO, ReviewApplicationDTO, ApplicationStatus } from '../types/application';
import { ValidationError } from '../utils/errors';
import { ValidationUtils } from '../utils/validation';
import { NotificationService } from '../services/notification.service';
import { AuthorizationService } from '../services/authorization.service';
import { db } from '../database/connection';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';
import { isAppError } from '../utils/errorHandler';

export class ApplicationController {
  /**
   * Submit a new adoption application
   * POST /api/applications
   */
  static async submitApplication(req: Request, res: Response): Promise<void> {
    try {
      const { listing_id, contact_phone, housing_situation, pet_experience, reference_info } = req.body;
      const adopterId = req.user?.userId;

      if (!adopterId) {
        Logger.warn('Application submission attempted without authentication', {
          requestId: req.requestId,
          ip: req.ip,
        });
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      // Sanitize inputs
      const sanitizedListingId = SanitizationUtils.isValidUUID(listing_id) ? listing_id : null;
      const sanitizedPhone = SanitizationUtils.sanitizePhone(contact_phone);
      const sanitizedHousingSituation = SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(housing_situation), 1000);
      const sanitizedPetExperience = SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(pet_experience), 2000);
      const sanitizedReferenceInfo = reference_info ? SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(reference_info), 1000) : undefined;

      // Validate required fields
      if (!sanitizedListingId || !sanitizedPhone || !sanitizedHousingSituation || !sanitizedPetExperience) {
        Logger.warn('Application submission failed - missing required fields', {
          requestId: req.requestId,
          adopterId,
          missingFields: {
            listingId: !sanitizedListingId,
            phone: !sanitizedPhone,
            housing: !sanitizedHousingSituation,
            experience: !sanitizedPetExperience,
          },
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'listing_id, contact_phone, housing_situation, pet_experience',
              reason: 'All fields are required',
            },
          },
        });
        return;
      }

      // Validate contact phone
      if (!ValidationUtils.isNotEmpty(sanitizedPhone)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid contact phone',
            details: {
              field: 'contact_phone',
              reason: 'Contact phone cannot be empty',
            },
          },
        });
        return;
      }

      // Validate housing situation
      if (!ValidationUtils.isNotEmpty(sanitizedHousingSituation)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid housing situation',
            details: {
              field: 'housing_situation',
              reason: 'Housing situation cannot be empty',
            },
          },
        });
        return;
      }

      // Validate pet experience
      if (!ValidationUtils.isNotEmpty(sanitizedPetExperience)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid pet experience',
            details: {
              field: 'pet_experience',
              reason: 'Pet experience cannot be empty',
            },
          },
        });
        return;
      }

      // Check if listing has an approved application (prevents new applications)
      const hasApprovedApp = await ApplicationModel.hasApprovedApplication(sanitizedListingId);
      if (hasApprovedApp) {
        Logger.warn('Application submission failed - listing already has approved application', {
          requestId: req.requestId,
          adopterId,
          listingId: sanitizedListingId,
        });
        res.status(400).json({
          error: {
            code: 'APPLICATION_LOCKED',
            message: 'This pet already has an approved application',
            details: {
              field: 'listing_id',
              reason: 'Cannot submit application for a pet with an approved application',
            },
          },
        });
        return;
      }

      // Create application
      const applicationData: CreateApplicationDTO = {
        adopter_id: adopterId,
        listing_id: sanitizedListingId,
        contact_phone: sanitizedPhone,
        housing_situation: sanitizedHousingSituation,
        pet_experience: sanitizedPetExperience,
        reference_info: sanitizedReferenceInfo,
      };

      const application = await ApplicationModel.create(applicationData);

      Logger.info('Application submitted successfully', {
        requestId: req.requestId,
        adopterId,
        applicationId: application.id,
        listingId: sanitizedListingId,
      });

      // Requirement 10.2: Send notification to shelter/rescuer about new application
      try {
        const applicationWithDetails = await ApplicationModel.findByIdWithDetails(application.id);
        if (applicationWithDetails) {
          // Get organization user info from the application details
          // The ApplicationModel.findByIdWithDetails should include organization user info
          // For now, we'll need to query the organization to get user_id and email
          const orgQuery = `
            SELECT op.user_id, u.email
            FROM pet_listings pl
            JOIN organization_profiles op ON pl.organization_id = op.id
            JOIN users u ON op.user_id = u.id
            WHERE pl.id = $1
          `;
          const orgResult = await db.query(orgQuery, [application.listing_id]);

          if (orgResult.rows.length > 0) {
            const { user_id, email } = orgResult.rows[0];
            await NotificationService.sendNewApplicationNotification(
              applicationWithDetails,
              user_id,
              email
            );
          }
        }
      } catch (notifError) {
        // Log but don't fail the request if notification fails
        console.error('Failed to send new application notification:', notifError);
      }

      res.status(201).json({
        message: 'Application submitted successfully',
        application,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
            details: {
              field: 'application',
              reason: error.message,
            },
          },
        });
        return;
      }

      console.error('Application submission error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to submit application',
        },
      });
    }
  }

  /**
   * Get applications for a specific listing (shelter/rescuer only)
   * GET /api/applications/listing/:listingId
   * Requirement 12.4: Contact information access control
   */
  static async getApplicationsForListing(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!userId || !userRole) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      // Check authorization - only organization owner or admin can access
      const canAccess = await AuthorizationService.canAccessListingApplications(
        userId,
        userRole,
        listingId
      );

      if (!canAccess) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to access these applications',
          },
        });
        return;
      }

      const applications = await ApplicationModel.findByListingId(listingId);

      res.status(200).json({
        applications,
      });
    } catch (error: unknown) {
      console.error('Failed to get applications for listing:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve applications',
        },
      });
    }
  }

  /**
   * Get applications by adopter (current user)
   * GET /api/applications/my-applications
   */
  static async getMyApplications(req: Request, res: Response): Promise<void> {
    try {
      const adopterId = req.user?.userId;

      if (!adopterId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const applications = await ApplicationModel.findByAdopterId(adopterId);

      res.status(200).json({
        applications,
      });
    } catch (error: unknown) {
      console.error('Failed to get adopter applications:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve applications',
        },
      });
    }
  }

  /**
   * Get a specific application by ID
   * GET /api/applications/:id
   * Requirement 12.4: Contact information access control
   */
  static async getApplicationById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!userId || !userRole) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const application = await ApplicationModel.findByIdWithDetails(id);

      if (!application) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Application not found',
          },
        });
        return;
      }

      // Check authorization - only adopter, organization owner, or admin can access
      const canAccess = await AuthorizationService.canAccessApplicationDetails(
        userId,
        userRole,
        id
      );

      if (!canAccess) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to access this application',
          },
        });
        return;
      }

      res.status(200).json({
        application,
      });
    } catch (error: unknown) {
      console.error('Failed to get application:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve application',
        },
      });
    }
  }

  /**
   * Review an application (approve or reject)
   * PUT /api/applications/:id/review
   * Requirement 12.4: Contact information access control
   */
  static async reviewApplication(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status, review_reason } = req.body;
      const reviewerId = req.user?.userId;
      const reviewerRole = req.user?.role;

      if (!reviewerId || !reviewerRole) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      // Validate required fields
      if (!status) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required field: status',
            details: {
              field: 'status',
              reason: 'Status is required',
            },
          },
        });
        return;
      }

      // Validate status value
      if (status !== ApplicationStatus.APPROVED && status !== ApplicationStatus.REJECTED) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid status',
            details: {
              field: 'status',
              reason: 'Status must be either "approved" or "rejected"',
            },
          },
        });
        return;
      }

      // Validate review reason for rejections
      if (status === ApplicationStatus.REJECTED && !review_reason) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Review reason required for rejection',
            details: {
              field: 'review_reason',
              reason: 'A reason must be provided when rejecting an application',
            },
          },
        });
        return;
      }

      // Get the application to verify it exists
      const existingApplication = await ApplicationModel.findById(id);

      if (!existingApplication) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Application not found',
          },
        });
        return;
      }

      // Check if application is already reviewed
      if (existingApplication.status !== ApplicationStatus.PENDING) {
        res.status(400).json({
          error: {
            code: 'INVALID_STATE',
            message: 'Application has already been reviewed',
            details: {
              field: 'status',
              reason: `Application is already ${existingApplication.status}`,
            },
          },
        });
        return;
      }

      // Check authorization - only organization owner or admin can review
      const canReview = await AuthorizationService.canReviewApplication(
        reviewerId,
        reviewerRole,
        id
      );

      if (!canReview) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to review this application',
          },
        });
        return;
      }

      // Review the application
      const reviewData: ReviewApplicationDTO = {
        status,
        review_reason,
        reviewed_by: reviewerId,
      };

      const reviewedApplication = await ApplicationModel.review(id, reviewData);

      // Requirement 10.1: Send notification to adopter about application status change
      try {
        const applicationWithDetails = await ApplicationModel.findByIdWithDetails(reviewedApplication.id);
        if (applicationWithDetails) {
          await NotificationService.sendApplicationStatusNotification(
            applicationWithDetails,
            status
          );
        }
      } catch (notifError) {
        // Log but don't fail the request if notification fails
        console.error('Failed to send application status notification:', notifError);
      }

      res.status(200).json({
        message: `Application ${status} successfully`,
        application: reviewedApplication,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
            details: {
              field: 'application',
              reason: error.message,
            },
          },
        });
        return;
      }

      console.error('Application review error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to review application',
        },
      });
    }
  }

  /**
   * Update application priority
   * PATCH /api/applications/:id/priority
   */
  static async updatePriority(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { priority } = req.body;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!userId || !userRole) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
        return;
      }

      // Check if user has permission to manage this application (must be organization owner or admin)
      const canManage = await AuthorizationService.canReviewApplication(userId, userRole, id);
      if (!canManage) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Unauthorized to manage this queue' } });
        return;
      }

      await ApplicationModel.updatePriority(id, priority);

      res.status(200).json({ message: 'Priority updated successfully' });
    } catch (error: unknown) {
      console.error('Failed to update priority:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to update priority' } });
    }
  }
}
