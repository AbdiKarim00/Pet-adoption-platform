import { Request, Response } from 'express';
import { FosterModel } from '../models/foster.model';
import { PlacementModel } from '../models/placement.model';
import { CreateFosterProfileDTO, UpdateFosterProfileDTO, FosterSearchCriteria, HousingType, PetSpecies, PetSize } from '../types/foster';
import { FosterAvailability } from '../types/index';
import { ValidationError, NotFoundError } from '../utils/errors';
import { db } from '../database/connection';
import { AuthorizationService } from '../services/authorization.service';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';
import { isAppError } from '../utils/errorHandler';

const fosterModel = new FosterModel(db.pool);
const placementModel = new PlacementModel(db.pool);

export class FosterController {
  /**
   * Create a new foster profile
   * POST /api/fosters
   * Requirements: 8.1
   */
  static async createFosterProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        Logger.warn('Foster profile creation attempted without authentication', {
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

      const { phone, address, housing_type, has_yard, other_pets, availability, preferred_species, preferred_size, experience } = req.body;

      // Sanitize inputs
      const sanitizedPhone = SanitizationUtils.sanitizePhone(phone);
      const sanitizedAddress = SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(address), 500);
      const sanitizedHousingType = SanitizationUtils.sanitizeEnum(housing_type, Object.values(HousingType));
      const sanitizedHasYard = SanitizationUtils.sanitizeBoolean(has_yard);
      const sanitizedOtherPets = other_pets ? SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(other_pets), 500) : undefined;
      const sanitizedAvailability = SanitizationUtils.sanitizeEnum(availability, Object.values(FosterAvailability));
      const sanitizedPreferredSpecies = preferred_species ? SanitizationUtils.sanitizeEnum(preferred_species, Object.values(PetSpecies)) : undefined;
      const sanitizedPreferredSize = preferred_size ? SanitizationUtils.sanitizeEnum(preferred_size, Object.values(PetSize)) : undefined;
      const sanitizedExperience = experience ? SanitizationUtils.truncate(SanitizationUtils.sanitizePlainText(experience), 1000) : undefined;

      // Validate required fields (Requirement 8.1)
      if (!sanitizedPhone || !sanitizedAddress || !sanitizedHousingType || sanitizedHasYard === null || !sanitizedAvailability) {
        Logger.warn('Foster profile creation failed - missing required fields', {
          requestId: req.requestId,
          userId,
          missingFields: {
            phone: !sanitizedPhone,
            address: !sanitizedAddress,
            housingType: !sanitizedHousingType,
            hasYard: sanitizedHasYard === null,
            availability: !sanitizedAvailability,
          },
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'phone, address, housing_type, has_yard, availability',
              reason: 'All required fields must be provided',
            },
          },
        });
        return;
      }

      // Validate housing_type
      const validHousingTypes = Object.values(HousingType);
      if (!validHousingTypes.includes(sanitizedHousingType)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid housing type',
            details: {
              field: 'housing_type',
              reason: `Housing type must be one of: ${validHousingTypes.join(', ')}`,
            },
          },
        });
        return;
      }

      // Validate availability
      const validAvailabilities = Object.values(FosterAvailability);
      if (!validAvailabilities.includes(sanitizedAvailability)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid availability',
            details: {
              field: 'availability',
              reason: `Availability must be one of: ${validAvailabilities.join(', ')}`,
            },
          },
        });
        return;
      }

      // Check if user already has a foster profile
      const existingProfile = await fosterModel.findByUserId(userId);
      if (existingProfile) {
        Logger.warn('Foster profile creation failed - profile already exists', {
          requestId: req.requestId,
          userId,
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Foster profile already exists for this user',
            details: {
              field: 'user_id',
              reason: 'Each user can only have one foster profile',
            },
          },
        });
        return;
      }

      const fosterData: CreateFosterProfileDTO = {
        user_id: userId,
        phone: sanitizedPhone,
        address: sanitizedAddress,
        housing_type: sanitizedHousingType,
        has_yard: sanitizedHasYard,
        other_pets: sanitizedOtherPets,
        availability: sanitizedAvailability,
        preferred_species: sanitizedPreferredSpecies || undefined,
        preferred_size: sanitizedPreferredSize || undefined,
        experience: sanitizedExperience,
      };

      const fosterProfile = await fosterModel.create(fosterData);

      Logger.info('Foster profile created successfully', {
        requestId: req.requestId,
        userId,
        fosterProfileId: fosterProfile.id,
      });

      res.status(201).json({
        message: 'Foster profile created successfully',
        foster_profile: fosterProfile,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        Logger.warn('Foster profile creation validation error', {
          requestId: req.requestId,
          userId: req.user?.userId,
          error: error.message,
        });
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
            details: {
              field: 'foster_profile',
              reason: error.message,
            },
          },
        });
        return;
      }

      Logger.error('Foster profile creation failed', {
        requestId: req.requestId,
        userId: req.user?.userId,
        error: (error as Error).message,
        stack: (error as Error).stack,
      });
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create foster profile',
        },
      });
    }
  }

  /**
   * Get foster profile by ID
   * GET /api/fosters/:id
   */
  /**
   * Get foster profile by ID
   * GET /api/fosters/:id
   * Requirement 12.4: Contact information access control
   */
  static async getFosterProfileById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const requestingUserId = req.user?.userId;
      const requestingUserRole = req.user?.role;

      if (!requestingUserId || !requestingUserRole) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const fosterProfile = await fosterModel.findById(id);

      if (!fosterProfile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      // Check authorization for accessing contact information
      const canAccess = await AuthorizationService.canAccessFosterDetails(
        requestingUserId,
        requestingUserRole,
        id
      );

      if (!canAccess) {
        // Return limited profile without contact information
        const limitedProfile = {
          id: fosterProfile.id,
          user_id: fosterProfile.user_id,
          housing_type: fosterProfile.housing_type,
          has_yard: fosterProfile.has_yard,
          availability: fosterProfile.availability,
          preferred_species: fosterProfile.preferred_species,
          preferred_size: fosterProfile.preferred_size,
          created_at: fosterProfile.created_at,
          updated_at: fosterProfile.updated_at,
        };

        res.status(200).json({
          foster_profile: limitedProfile,
        });
        return;
      }

      // Return full profile with contact information
      res.status(200).json({
        foster_profile: fosterProfile,
      });
    } catch (error: unknown) {
      console.error('Failed to get foster profile:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve foster profile',
        },
      });
    }
  }

  /**
   * Get foster profile with history
   * GET /api/fosters/:id/history
   * Requirements: 8.5
   */
  static async getFosterProfileWithHistory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const fosterProfile = await fosterModel.findWithHistory(id);

      if (!fosterProfile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      res.status(200).json({
        foster_profile: fosterProfile,
      });
    } catch (error: unknown) {
      console.error('Failed to get foster profile with history:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve foster profile',
        },
      });
    }
  }

  /**
   * Get current user's foster profile
   * GET /api/fosters/me
   */
  static async getMyFosterProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const fosterProfile = await fosterModel.findByUserId(userId);

      if (!fosterProfile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      res.status(200).json({
        foster_profile: fosterProfile,
      });
    } catch (error: unknown) {
      console.error('Failed to get foster profile:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve foster profile',
        },
      });
    }
  }

  /**
   * Update foster profile
   * PUT /api/fosters/:id
   */
  static async updateFosterProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      // Verify ownership
      const existingProfile = await fosterModel.findById(id);
      if (!existingProfile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      if (existingProfile.user_id !== userId) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to update this foster profile',
          },
        });
        return;
      }

      const updateData: UpdateFosterProfileDTO = req.body;

      // Validate housing_type if provided
      if (updateData.housing_type) {
        const validHousingTypes = Object.values(HousingType);
        if (!validHousingTypes.includes(updateData.housing_type)) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid housing type',
              details: {
                field: 'housing_type',
                reason: `Housing type must be one of: ${validHousingTypes.join(', ')}`,
              },
            },
          });
          return;
        }
      }

      // Validate availability if provided
      if (updateData.availability) {
        const validAvailabilities = Object.values(FosterAvailability);
        if (!validAvailabilities.includes(updateData.availability)) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid availability',
              details: {
                field: 'availability',
                reason: `Availability must be one of: ${validAvailabilities.join(', ')}`,
              },
            },
          });
          return;
        }
      }

      const updatedProfile = await fosterModel.update(id, updateData);

      res.status(200).json({
        message: 'Foster profile updated successfully',
        foster_profile: updatedProfile,
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof NotFoundError) {
        res.status(error instanceof NotFoundError ? 404 : 400).json({
          error: {
            code: error instanceof NotFoundError ? 'NOT_FOUND' : 'VALIDATION_ERROR',
            message: error.message,
          },
        });
        return;
      }

      console.error('Foster profile update error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update foster profile',
        },
      });
    }
  }

  /**
   * Search for foster profiles
   * GET /api/fosters/search
   * Requirements: 8.2
   */
  static async searchFosters(req: Request, res: Response): Promise<void> {
    try {
      const { location, availability, preferred_species, preferred_size, has_yard } = req.query;

      const criteria: FosterSearchCriteria = {};

      if (location) {
        criteria.location = location as string;
      }

      if (availability) {
        const validAvailabilities = Object.values(FosterAvailability);
        if (!validAvailabilities.includes(availability as FosterAvailability)) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid availability',
              details: {
                field: 'availability',
                reason: `Availability must be one of: ${validAvailabilities.join(', ')}`,
              },
            },
          });
          return;
        }
        criteria.availability = availability as FosterAvailability;
      }

      if (preferred_species) {
        criteria.preferred_species = preferred_species as PetSpecies | 'both';
      }

      if (preferred_size) {
        criteria.preferred_size = preferred_size as PetSize | 'any';
      }

      if (has_yard !== undefined) {
        criteria.has_yard = has_yard === 'true';
      }

      const fosters = await fosterModel.search(criteria);

      res.status(200).json({
        fosters,
        count: fosters.length,
      });
    } catch (error: unknown) {
      console.error('Foster search error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to search fosters',
        },
      });
    }
  }

  /**
   * Delete foster profile
   * DELETE /api/fosters/:id
   */
  static async deleteFosterProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      // Verify ownership
      const existingProfile = await fosterModel.findById(id);
      if (!existingProfile) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      if (existingProfile.user_id !== userId) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to delete this foster profile',
          },
        });
        return;
      }

      // Check for active placements
      const activePlacements = await placementModel.findActivePlacementsByFosterId(id);
      if (activePlacements.length > 0) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Cannot delete foster profile with active placements',
            details: {
              field: 'placements',
              reason: 'Complete or cancel all active placements before deleting profile',
            },
          },
        });
        return;
      }

      const deleted = await fosterModel.delete(id);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Foster profile deleted successfully',
      });
    } catch (error: unknown) {
      console.error('Foster profile deletion error:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete foster profile',
        },
      });
    }
  }
}
