import { Router } from 'express';
import { PlacementController } from '../controllers/placement.controller';
import { authenticate } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';

const router = Router();

// POST /api/placements - Create a new placement (requires auth)
router.post('/', authenticate, csrfProtection, PlacementController.createPlacement);

// GET /api/placements - Get all placements with details (requires auth)
router.get('/', authenticate, PlacementController.getAllPlacements);

// GET /api/placements/listing/:listingId - Get placements for a pet listing (requires auth)
router.get('/listing/:listingId', authenticate, PlacementController.getPlacementsByListing);

// GET /api/placements/foster/:fosterId - Get placements for a foster (requires auth)
router.get('/foster/:fosterId', authenticate, PlacementController.getPlacementsByFoster);

// POST /api/placements/:id/complete - Complete a placement (requires auth)
router.post('/:id/complete', authenticate, csrfProtection, PlacementController.completePlacement);

// POST /api/placements/:id/cancel - Cancel a placement (requires auth)
router.post('/:id/cancel', authenticate, csrfProtection, PlacementController.cancelPlacement);

// GET /api/placements/:id - Get placement by ID (requires auth)
router.get('/:id', authenticate, PlacementController.getPlacementById);

// PUT /api/placements/:id - Update placement (requires auth)
router.put('/:id', authenticate, csrfProtection, PlacementController.updatePlacement);

// DELETE /api/placements/:id - Delete placement (requires auth)
router.delete('/:id', authenticate, csrfProtection, PlacementController.deletePlacement);

export default router;
