import { Router } from 'express';
import { DonationController } from '../controllers/donation.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { userDonationLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// GET /api/donations/calculate-fees - Calculate fee breakdown (public)
router.get('/calculate-fees', DonationController.calculateFees);

// POST /api/donations - Submit a new donation (optional auth for anonymous donations)
router.post('/', optionalAuthenticate, userDonationLimiter, csrfProtection, DonationController.submitDonation);

// POST /api/donations/:id/process-payment - Process payment result (webhook)
// Note: In production, this should be secured with webhook signature verification
router.post('/:id/process-payment', DonationController.processPayment);

// GET /api/donations/my-donations - Get current user's donation history (requires auth)
router.get('/my-donations', authenticate, DonationController.getMyDonations);

// GET /api/donations/organization/:organizationId - Get donations for an organization (requires auth)
router.get('/organization/:organizationId', authenticate, DonationController.getDonationsByOrganization);

// GET /api/donations/organization/:organizationId/total - Get total donations for an organization (public)
router.get('/organization/:organizationId/total', DonationController.getOrganizationTotal);

// GET /api/donations/listing/:listingId - Get donations for a specific pet listing (public)
router.get('/listing/:listingId', DonationController.getDonationsByListing);

// GET /api/donations/:id - Get a specific donation by ID (optional auth)
router.get('/:id', optionalAuthenticate, DonationController.getDonationById);

export default router;
