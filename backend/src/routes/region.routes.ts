import { Router } from 'express';
import { RegionController } from '../controllers/region.controller';

const router = Router();

// GET /api/regions/counties
router.get('/counties', RegionController.getCounties);

// GET /api/regions/counties/:countyId/sub-counties
router.get('/counties/:countyId/sub-counties', RegionController.getSubCounties);

export default router;
