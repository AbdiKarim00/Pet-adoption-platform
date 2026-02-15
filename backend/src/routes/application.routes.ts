import { Router } from 'express';
import { ApplicationController } from '../controllers/application.controller';
import { authenticate } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { userApplicationCreationLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// All application routes require authentication
router.use(authenticate);

// POST /api/applications - Submit a new adoption application
router.post('/', userApplicationCreationLimiter, csrfProtection, ApplicationController.submitApplication);

// GET /api/applications/my-applications - Get current user's applications
router.get('/my-applications', ApplicationController.getMyApplications);

// GET /api/applications/listing/:listingId - Get applications for a specific listing
router.get('/listing/:listingId', ApplicationController.getApplicationsForListing);

// GET /api/applications/:id - Get a specific application by ID
router.get('/:id', ApplicationController.getApplicationById);

// PUT /api/applications/:id/review - Review an application (approve/reject)
router.put('/:id/review', csrfProtection, ApplicationController.reviewApplication);

// PATCH /api/applications/:id/priority - Update application priority
router.patch('/:id/priority', csrfProtection, ApplicationController.updatePriority);

export default router;
