import { Router } from 'express';
import { PetListingController } from '../controllers/petListing.controller';
import { authenticate, requireRole, requireAdminApiKey } from '../middleware/auth.middleware';
import { uploadPhotos } from '../middleware/upload.middleware';
import { uploadLimiter, userSearchLimiter } from '../middleware/rateLimiter.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { UserRole } from '../types/user';

const router = Router();

// Public routes
router.get('/search', userSearchLimiter, PetListingController.searchListings);
router.get('/:id', PetListingController.getListing);
router.get('/:id/detail', PetListingController.getListingDetail);
router.get('/organization/:organizationId', PetListingController.getListingsByOrganization);

// Protected routes - require authentication
router.post(
  '/',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  uploadLimiter,
  csrfProtection,
  uploadPhotos,
  PetListingController.createListing
);

router.get(
  '/my-listings',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  PetListingController.getMyListings
);

router.put(
  '/:id',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  csrfProtection,
  PetListingController.updateListing
);

router.patch(
  '/:id/status',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  csrfProtection,
  PetListingController.changeStatus
);

router.get(
  '/:id/history',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER, UserRole.ADMIN]),
  PetListingController.getHistory
);

// Featured listing routes
router.post(
  '/:id/feature',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  csrfProtection,
  PetListingController.featureListing
);

router.delete(
  '/:id/feature',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  csrfProtection,
  PetListingController.unfeatureListing
);

// Scheduled job endpoint for expiring featured listings
router.post(
  '/expire-featured',
  requireAdminApiKey,
  PetListingController.expireFeaturedListings
);

export default router;
