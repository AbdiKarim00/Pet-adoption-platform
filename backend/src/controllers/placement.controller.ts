import { Request, Response } from 'express';
import { PlacementModel } from '../models/placement.model';
import { FosterModel } from '../models/foster.model';
import { PetListingModel } from '../models/petListing.model';
import { CreatePlacementDTO, UpdatePlacementDTO } from '../types/foster';
import { FosterAvailability, ListingStatus, PlacementStatus } from '../types/index';
import { ValidationError, NotFoundError } from '../utils/errors';
import { db } from '../database/connection';
import { AuthorizationService } from '../services/authorization.service';
import Logger from '../utils/logger';

const placementModel = new PlacementModel(db.pool);
const fosterModel = new FosterModel(db.pool);

export class PlacementController {
  /**
   * Create a new placement
   * POST /api/placements
   * Requirements: 8.3
   */
  static async createPlacement(req: Request, res: Response): Promise<void> {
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

      const { listing_id, foster_id, start_date, expected_end_date, notes } = req.body;

      // Validate required fields
      if (!listing_id || !foster_id || !start_date) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields',
            details: {
              field: 'listing_id, foster_id, start_date',
              reason: 'All required fields must be provided',
            },
          },
        });
        return;
      }

      // Verify pet listing exists
      const listing = await PetListingModel.findById(listing_id);
      if (!listing) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Pet listing not found',
          },
        });
        return;
      }

      // Verify user has permission to create placements for this organization
      const canCreate = await AuthorizationService.canManageListing(userId, req.user!.role, listing_id);
      if (!canCreate) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to create placements for this organization',
          },
        });
        return;
      }

      // Verify foster profile exists
      const foster = await fosterModel.findById(foster_id);
      if (!foster) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Foster profile not found',
          },
        });
        return;
      }

      // Check if foster is available
      if (foster.availability === FosterAvailability.UNAVAILABLE) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Foster is not available',
            details: {
              field: 'foster_id',
              reason: 'Selected foster is currently unavailable',
            },
          },
        });
        return;
      }

      // Check if pet already has an active placement
      const existingPlacement = await placementModel.findActivePlacementByListingId(listing_id);
      if (existingPlacement) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Pet already has an active placement',
            details: {
              field: 'listing_id',
              reason: 'This pet is already in foster care',
            },
          },
        });
        return;
      }

      // Validate dates
      const startDate = new Date(start_date);
      if (isNaN(startDate.getTime())) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid start date',
            details: {
              field: 'start_date',
              reason: 'Start date must be a valid date',
            },
          },
        });
        return;
      }

      let expectedEndDate: Date | undefined;
      if (expected_end_date) {
        expectedEndDate = new Date(expected_end_date);
        if (isNaN(expectedEndDate.getTime())) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid expected end date',
              details: {
                field: 'expected_end_date',
                reason: 'Expected end date must be a valid date',
              },
            },
          });
          return;
        }

        if (expectedEndDate < startDate) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Expected end date must be after start date',
              details: {
                field: 'expected_end_date',
                reason: 'End date cannot be before start date',
              },
            },
          });
          return;
        }
      }

      const placementData: CreatePlacementDTO = {
        listing_id,
        foster_id,
        start_date: startDate,
        expected_end_date: expectedEndDate,
        notes,
      };

      const placement = await placementModel.create(placementData);

      // Update pet listing status to fostered
      await PetListingModel.changeStatus(listing_id, ListingStatus.FOSTERED, userId);

      // Update foster availability to unavailable if they have active placements
      const activePlacements = await placementModel.findActivePlacementsByFosterId(foster_id);
      if (activePlacements.length > 0) {
        await fosterModel.update(foster_id, { availability: FosterAvailability.UNAVAILABLE });
      }

      res.status(201).json({
        message: 'Placement created successfully',
        placement,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
            details: {
              field: 'placement',
              reason: error.message,
            },
          },
        });
        return;
      }

      Logger.error(`Placement creation error: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create placement',
        },
      });
    }
  }

  /**
   * Get placement by ID
   * GET /api/placements/:id
   */
  static async getPlacementById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const placement = await placementModel.findWithDetails(id);

      if (!placement) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Placement not found',
          },
        });
        return;
      }

      res.status(200).json({
        placement,
      });
    } catch (error) {
      Logger.error(`Failed to get placement: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve placement',
        },
      });
    }
  }

  /**
   * Get placements for a pet listing
   * GET /api/placements/listing/:listingId
   */
  static async getPlacementsByListing(req: Request, res: Response): Promise<void> {
    try {
      const { listingId } = req.params;

      const placements = await placementModel.findByListingId(listingId);

      res.status(200).json({
        placements,
        count: placements.length,
      });
    } catch (error) {
      Logger.error(`Failed to get placements: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve placements',
        },
      });
    }
  }

  /**
   * Get placements for a foster
   * GET /api/placements/foster/:fosterId
   * Requirements: 8.5
   */
  static async getPlacementsByFoster(req: Request, res: Response): Promise<void> {
    try {
      const { fosterId } = req.params;

      const placements = await placementModel.findByFosterId(fosterId);

      res.status(200).json({
        placements,
        count: placements.length,
      });
    } catch (error) {
      Logger.error(`Failed to get placements: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve placements',
        },
      });
    }
  }

  /**
   * Get all placements with details
   * GET /api/placements
   */
  static async getAllPlacements(_req: Request, res: Response): Promise<void> {
    try {
      const placements = await placementModel.findAllWithDetails();

      res.status(200).json({
        placements,
        count: placements.length,
      });
    } catch (error) {
      Logger.error(`Failed to get placements: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve placements',
        },
      });
    }
  }

  /**
   * Update placement
   * PUT /api/placements/:id
   */
  static async updatePlacement(req: Request, res: Response): Promise<void> {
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

      const placement = await placementModel.findById(id);
      if (!placement) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Placement not found',
          },
        });
        return;
      }

      // Verify user has permission to update this placement
      const canUpdate = await AuthorizationService.canManagePlacement(userId, req.user!.role, id);
      if (!canUpdate) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to update this placement',
          },
        });
        return;
      }

      const updateData: UpdatePlacementDTO = req.body;

      // Validate dates if provided
      if (updateData.expected_end_date) {
        const expectedEndDate = new Date(updateData.expected_end_date);
        if (isNaN(expectedEndDate.getTime())) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid expected end date',
              details: {
                field: 'expected_end_date',
                reason: 'Expected end date must be a valid date',
              },
            },
          });
          return;
        }
      }

      if (updateData.actual_end_date) {
        const actualEndDate = new Date(updateData.actual_end_date);
        if (isNaN(actualEndDate.getTime())) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid actual end date',
              details: {
                field: 'actual_end_date',
                reason: 'Actual end date must be a valid date',
              },
            },
          });
          return;
        }
      }

      const updatedPlacement = await placementModel.update(id, updateData);

      res.status(200).json({
        message: 'Placement updated successfully',
        placement: updatedPlacement,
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

      Logger.error(`Placement update error: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update placement',
        },
      });
    }
  }

  /**
   * Complete a placement
   * POST /api/placements/:id/complete
   * Requirements: 8.4
   */
  static async completePlacement(req: Request, res: Response): Promise<void> {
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

      const placement = await placementModel.findById(id);
      if (!placement) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Placement not found',
          },
        });
        return;
      }

      if (placement.status !== PlacementStatus.ACTIVE) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Only active placements can be completed',
            details: {
              field: 'status',
              reason: `Placement status is ${placement.status}`,
            },
          },
        });
        return;
      }

      // Verify user has permission to complete this placement
      const canComplete = await AuthorizationService.canManagePlacement(userId, req.user!.role, id);
      if (!canComplete) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to complete this placement',
          },
        });
        return;
      }

      const { actual_end_date } = req.body;
      let endDate = new Date();

      if (actual_end_date) {
        endDate = new Date(actual_end_date);
        if (isNaN(endDate.getTime())) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid end date',
              details: {
                field: 'actual_end_date',
                reason: 'End date must be a valid date',
              },
            },
          });
          return;
        }
      }

      // Complete the placement (Requirement 8.4)
      const completedPlacement = await placementModel.completePlacement(id, endDate);

      // Update pet listing status back to available
      await PetListingModel.changeStatus(placement.listing_id, ListingStatus.AVAILABLE, userId);

      // Check if foster has any remaining active placements
      const activePlacements = await placementModel.findActivePlacementsByFosterId(placement.foster_id);

      // If no active placements, mark foster as available (Requirement 8.4)
      if (activePlacements.length === 0) {
        await fosterModel.update(placement.foster_id, { availability: FosterAvailability.AVAILABLE });
      }

      res.status(200).json({
        message: 'Placement completed successfully',
        placement: completedPlacement,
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

      Logger.error(`Placement completion error: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to complete placement',
        },
      });
    }
  }

  /**
   * Cancel a placement
   * POST /api/placements/:id/cancel
   */
  static async cancelPlacement(req: Request, res: Response): Promise<void> {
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

      const placement = await placementModel.findById(id);
      if (!placement) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Placement not found',
          },
        });
        return;
      }

      if (placement.status !== PlacementStatus.ACTIVE) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Only active placements can be cancelled',
            details: {
              field: 'status',
              reason: `Placement status is ${placement.status}`,
            },
          },
        });
        return;
      }

      // Verify user has permission to cancel this placement
      const canCancel = await AuthorizationService.canManagePlacement(userId, req.user!.role, id);
      if (!canCancel) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to cancel this placement',
          },
        });
        return;
      }

      const cancelledPlacement = await placementModel.cancelPlacement(id);

      // Update pet listing status back to available
      await PetListingModel.changeStatus(placement.listing_id, ListingStatus.AVAILABLE, userId);

      // Check if foster has any remaining active placements
      const activePlacements = await placementModel.findActivePlacementsByFosterId(placement.foster_id);

      // If no active placements, mark foster as available
      if (activePlacements.length === 0) {
        await fosterModel.update(placement.foster_id, { availability: FosterAvailability.AVAILABLE });
      }

      res.status(200).json({
        message: 'Placement cancelled successfully',
        placement: cancelledPlacement,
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

      Logger.error(`Placement cancellation error: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to cancel placement',
        },
      });
    }
  }

  /**
   * Delete placement
   * DELETE /api/placements/:id
   */
  static async deletePlacement(req: Request, res: Response): Promise<void> {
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

      // Verify user has permission to delete this placement
      const canDelete = await AuthorizationService.canManagePlacement(userId, req.user!.role, id);
      if (!canDelete) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to delete this placement',
          },
        });
        return;
      }

      const deleted = await placementModel.delete(id);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Placement not found',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Placement deleted successfully',
      });
    } catch (error) {
      Logger.error(`Placement deletion error: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete placement',
        },
      });
    }
  }
}
