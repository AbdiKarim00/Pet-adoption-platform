import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';
import { AuditLogMiddleware } from '../middleware/auditLog.middleware';
import { UserRole } from '../types/user';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole([UserRole.ADMIN]));

// Get platform metrics
router.get('/metrics', AdminController.getMetrics);

// Get pending verifications
router.get('/verifications/pending', AdminController.getPendingVerifications);

// Get verification details
router.get('/verifications/:id', AdminController.getVerificationDetails);

// Generate report (with audit logging)
router.post(
  '/reports',
  csrfProtection,
  AuditLogMiddleware.logAction('generate_report', 'report'),
  AdminController.generateReport
);

// Get audit logs
router.get('/audit-logs', AuditLogMiddleware.getAuditLogs);

export default router;
