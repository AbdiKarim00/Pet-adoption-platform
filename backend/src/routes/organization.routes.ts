import { Router } from 'express';
import { OrganizationController } from '../controllers/organization.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { uploadDocuments } from '../middleware/upload.middleware';
import { uploadLimiter } from '../middleware/rateLimiter.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { AuditLogMiddleware } from '../middleware/auditLog.middleware';
import { UserRole } from '../types/user';

const router = Router();

// Public routes
router.get('/', OrganizationController.getAllOrganizations);
router.get('/verified', OrganizationController.getVerifiedOrganizations);
router.get('/:id', OrganizationController.getProfile);

// Protected routes - require authentication
router.post(
  '/',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  uploadLimiter,
  csrfProtection,
  uploadDocuments,
  OrganizationController.createProfile
);

router.get(
  '/me',
  authenticate,
  requireRole([UserRole.SHELTER_STAFF, UserRole.RESCUER]),
  OrganizationController.getMyProfile
);

// Admin routes
router.get(
  '/verifications/pending',
  authenticate,
  requireRole([UserRole.ADMIN]),
  OrganizationController.getPendingVerifications
);

router.post(
  '/:id/verify',
  authenticate,
  requireRole([UserRole.ADMIN]),
  csrfProtection,
  AuditLogMiddleware.logAction('review_verification', 'organization_profile'),
  OrganizationController.reviewVerification
);

export default router;
