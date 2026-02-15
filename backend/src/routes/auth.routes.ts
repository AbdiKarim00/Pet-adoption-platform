import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { csrfProtection, csrfTokenGenerator, getCsrfToken } from '../middleware/csrf.middleware';
import { 
  authLimiter, 
  passwordResetLimiter, 
  emailVerificationLimiter 
} from '../middleware/rateLimiter.middleware';

const router = Router();

// CSRF token endpoint (no CSRF protection needed)
router.get('/csrf-token', csrfTokenGenerator, getCsrfToken);

// POST /api/auth/register - Register a new user
router.post('/register', authLimiter, csrfProtection, AuthController.register);

// POST /api/auth/login - Login user
router.post('/login', authLimiter, csrfProtection, AuthController.login);

// POST /api/auth/refresh - Refresh access token
router.post('/refresh', authLimiter, csrfProtection, AuthController.refreshToken);

// POST /api/auth/logout - Logout (revoke refresh token)
router.post('/logout', csrfProtection, AuthController.logout);

// POST /api/auth/logout-all - Logout from all devices
router.post('/logout-all', authenticate, csrfProtection, AuthController.logoutAll);

// GET /api/auth/sessions - Get active sessions
router.get('/sessions', authenticate, AuthController.getSessions);

// DELETE /api/auth/sessions/:sessionId - Revoke specific session
router.delete('/sessions/:sessionId', authenticate, csrfProtection, AuthController.revokeSession);

// Email verification routes
router.post('/verify-email', emailVerificationLimiter, csrfProtection, AuthController.verifyEmail);
router.post('/resend-verification', emailVerificationLimiter, csrfProtection, AuthController.resendVerification);

// Password reset routes
router.post('/forgot-password', passwordResetLimiter, csrfProtection, AuthController.forgotPassword);
router.post('/reset-password', passwordResetLimiter, csrfProtection, AuthController.resetPassword);

// Password change route (requires authentication)
router.put('/change-password', authenticate, authLimiter, AuthController.changePassword);

export default router;
