import { Request, Response } from 'express';
import {
  CreatePetListingDTO,
  SearchFilters
} from '../types/petListing';
import { PetListingService } from '../services/petListing.service';
import { SanitizationUtils } from '../utils/sanitization';
import Logger from '../utils/logger';
import { PetSpecies, PetSize, PetGender } from '../types';
import { UserRole } from '../types/user';
import { isAppError } from '../utils/errorHandler';

// Custom request interface to include authenticated user and multer files
interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: UserRole;
    email: string;
  };
  files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
}

export class PetListingController {
  /**
   * Create pet listing
   * POST /api/listings
   */
  static async createListing(req: Request, res: Response): Promise<void> {
      const authReq = req as any; // AuthenticatedRequest
      try {
        // Sanitize inputs
        const name = SanitizationUtils.sanitizePlainText(req.body.name);
        const species = SanitizationUtils.sanitizeEnum(req.body.species, ['dog', 'cat']);
        const breed = SanitizationUtils.sanitizePlainText(req.body.breed || '');
        const description = SanitizationUtils.sanitizeHtml(req.body.description);
        const location = SanitizationUtils.sanitizePlainText(req.body.location);

        // Sanitize and validate numbers
        const age_years = SanitizationUtils.sanitizeInteger(req.body.age_years, 0, 30);
        const age_months = SanitizationUtils.sanitizeInteger(req.body.age_months, 0, 11);

        // Sanitize enums
        const size = SanitizationUtils.sanitizeEnum(req.body.size, ['small', 'medium', 'large']);
        const gender = SanitizationUtils.sanitizeEnum(req.body.gender, ['male', 'female']);

        // Apply length limits
        const truncatedName = SanitizationUtils.truncate(name, 255);
        const truncatedBreed = SanitizationUtils.truncate(breed, 100);
        const truncatedDescription = SanitizationUtils.truncate(description, 5000);
        const truncatedLocation = SanitizationUtils.truncate(location, 255);

        const userId = authReq.user?.userId;

        if (!userId) {
          res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } });
          return;
        }

        const files = authReq.files as Express.Multer.File[];
        if (!files || files.length === 0) {
          res.status(400).json({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Missing photos',
              details: { field: 'photos', reason: 'At least one photo is required' },
            },
          });
          return;
        }

        const listingData: CreatePetListingDTO = {
          organization_id: '', // Service will resolve this
          name: truncatedName,
          species: (species || 'cat') as PetSpecies,
          breed: truncatedBreed,
          age_years: age_years !== null ? age_years : undefined,
          age_months: age_months !== null ? age_months : undefined,
          size: (size || undefined) as PetSize | undefined,
          gender: (gender || undefined) as PetGender | undefined,
          description: truncatedDescription,
          location: truncatedLocation,
          photos: files,
        };

        const { listing, photos } = await PetListingService.createListing(listingData, userId);

        res.status(201).json({
          message: 'Pet listing created successfully',
          listing,
          photos,
        });
      } catch (error) {
        Logger.error('Create listing error', {
          error: isAppError(error) ? error.message : 'Unknown error',
          userId: authReq.user?.userId,
        });
        const status = isAppError(error) ? error.statusCode || 500 : 500;
        const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
        const message = isAppError(error) ? error.message : 'An unexpected error occurred';
        res.status(status).json({
          error: {
            code,
            message,
          },
        });
      }
    }

  /**
   * Get pet listing by ID
   * GET /api/listings/:id
   */
  static async getListing(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await PetListingService.getListingById(id);
      res.status(200).json(result);
    } catch (error: unknown) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Get pet listing detail (alias for getListing)
   * GET /api/listings/:id/detail
   */
  static async getListingDetail(req: Request, res: Response): Promise<void> {
    return PetListingController.getListing(req, res);
  }

  /**
   * Get listings by organization
   * GET /api/listings/organization/:organizationId
   */
  static async getListingsByOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const listings = await PetListingService.getListingsByOrganization(organizationId);
      res.status(200).json({ listings, count: listings.length });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Get current user's organization listings
   * GET /api/listings/my-listings
   */
  static async getMyListings(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const userId = authReq.user?.userId;
      if (!userId) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } });
        return;
      }

      const { listings, count } = await PetListingService.getMyListings(userId);
      res.status(200).json({ listings, count });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Update pet listing
   * PUT /api/listings/:id
   */
  static async updateListing(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const { id } = req.params;
      const userId = authReq.user?.userId;

      if (!userId) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } });
        return;
      }

      const { listing: updatedListing, photos } = await PetListingService.updateListing(id, req.body, userId);

      res.status(200).json({
        message: 'Pet listing updated successfully',
        listing: updatedListing,
        photos,
      });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Change listing status
   * PATCH /api/listings/:id/status
   */
  static async changeStatus(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = authReq.user?.userId;

      if (!userId) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } });
        return;
      }

      const updatedListing = await PetListingService.changeListingStatus(id, status, userId);
      res.status(200).json({ message: 'Listing status updated successfully', listing: updatedListing });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Get listing history
   * GET /api/listings/:id/history
   */
  static async getHistory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { history, count } = await PetListingService.getListingHistory(id);

      res.status(200).json({
        history,
        count,
      });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Search pet listings with filters
   * GET /api/listings/search
   */
  static async searchListings(req: Request, res: Response): Promise<void> {
    try {
      const filters: SearchFilters = {
        ...req.query as Record<string, any>,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 12,
        county_id: req.query.county_id ? parseInt(req.query.county_id as string, 10) : undefined,
        sub_county_id: req.query.sub_county_id ? parseInt(req.query.sub_county_id as string, 10) : undefined,
        age_min: req.query.age_min ? parseInt(req.query.age_min as string, 10) : undefined,
        age_max: req.query.age_max ? parseInt(req.query.age_max as string, 10) : undefined,
      };

      const { listings, count } = await PetListingService.searchListings(filters);
      res.status(200).json({ listings, count, filters });
    } catch (error) {
      Logger.error(`Search listing error: ${error}`);
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to search pet listings',
        },
      });
    }
  }

  /**
   * Feature a listing
   * POST /api/listings/:id/feature
   */
  static async featureListing(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const { id } = req.params;
      const { duration_days } = req.body;
      const userId = authReq.user?.userId;

      if (!userId) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } });
        return;
      }

      const featuredListing = await PetListingService.featureListing(id, duration_days, userId);

      res.status(200).json({
        message: 'Listing featured successfully',
        listing: featuredListing,
      });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Unfeature a listing
   * DELETE /api/listings/:id/feature
   */
  static async unfeatureListing(req: Request, res: Response): Promise<void> {
    const authReq = req as AuthenticatedRequest;
    try {
      const { id } = req.params;
      const userId = authReq.user?.userId;

      if (!userId) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } });
        return;
      }

      const unfeaturedListing = await PetListingService.unfeatureListing(id, userId);

      res.status(200).json({
        message: 'Listing unfeatured successfully',
        listing: unfeaturedListing,
      });
    } catch (error) {
      const status = isAppError(error) ? error.statusCode || 500 : 500;
      const code = isAppError(error) ? error.code || 'INTERNAL_ERROR' : 'INTERNAL_ERROR';
      const message = isAppError(error) ? error.message : 'An unexpected error occurred';
      res.status(status).json({
        error: {
          code,
          message,
        },
      });
    }
  }

  /**
   * Expire featured listings (scheduled job endpoint)
   * POST /api/listings/expire-featured
   */
  static async expireFeaturedListings(_req: Request, res: Response): Promise<void> {
    try {
      const { count, ids } = await PetListingService.expireFeaturedListings();

      res.status(200).json({
        message: 'Featured listings expired successfully',
        expired_count: count,
        expired_ids: ids,
      });
    } catch (error: unknown) {
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to expire featured listings',
        },
      });
    }
  }
}
