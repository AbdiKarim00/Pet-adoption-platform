import { Router } from 'express';
import { FosterController } from '../controllers/foster.controller';
import { authenticate } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { userSearchLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// POST /api/fosters - Create a new foster profile (requires auth)
router.post('/', authenticate, csrfProtection, FosterController.createFosterProfile);

// GET /api/fosters/search - Search for foster profiles (requires auth)
router.get('/search', authenticate, userSearchLimiter, FosterController.searchFosters);

// GET /api/fosters/me - Get current user's foster profile (requires auth)
router.get('/me', authenticate, FosterController.getMyFosterProfile);

// GET /api/fosters/:id/history - Get foster profile with history (requires auth)
router.get('/:id/history', authenticate, FosterController.getFosterProfileWithHistory);

// GET /api/fosters/:id - Get foster profile by ID (requires auth)
router.get('/:id', authenticate, FosterController.getFosterProfileById);

// PUT /api/fosters/:id - Update foster profile (requires auth)
router.put('/:id', authenticate, csrfProtection, FosterController.updateFosterProfile);

// DELETE /api/fosters/:id - Delete foster profile (requires auth)
router.delete('/:id', authenticate, csrfProtection, FosterController.deleteFosterProfile);

export default router;
