import { Router } from 'express';
import { HealthRecordController } from '../controllers/healthRecord.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { userFileUploadLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// Create health record (requires authentication)
router.post(
  '/',
  authenticate,
  userFileUploadLimiter,
  csrfProtection,
  upload.array('documents', 10), // Allow up to 10 medical documents
  HealthRecordController.createHealthRecord
);

// Get health records for a listing (chronological order)
router.get(
  '/listing/:listingId',
  HealthRecordController.getHealthRecordsByListing
);

// Get health record by ID with documents
router.get(
  '/:id',
  HealthRecordController.getHealthRecord
);

// Get vaccination status for a listing
router.get(
  '/listing/:listingId/vaccination-status',
  HealthRecordController.getVaccinationStatus
);

// Get health summary for a listing
router.get(
  '/listing/:listingId/summary',
  HealthRecordController.getHealthSummary
);

export default router;
