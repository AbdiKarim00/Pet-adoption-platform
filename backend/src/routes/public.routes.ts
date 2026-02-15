import { Router } from 'express';
import { PublicController } from '../controllers/public.controller';

const router = Router();

/**
 * GET /api/public/metrics
 * Get public platform-wide statistics for the home page
 */
router.get('/metrics', PublicController.getMetrics);

export default router;
