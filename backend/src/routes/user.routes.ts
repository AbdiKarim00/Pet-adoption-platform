import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// GET /api/users/profile - Get user profile
router.get('/profile', UserController.getProfile);

// PUT /api/users/profile - Update user profile
router.put('/profile', csrfProtection, UserController.updateProfile);

// DELETE /api/users/profile - Delete user account
router.delete('/profile', csrfProtection, UserController.deleteAccount);

// GET /api/users/:id - Get user by ID (with access control)
router.get('/:id', UserController.getUserById);

export default router;
