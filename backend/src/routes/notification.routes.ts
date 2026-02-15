/**
 * Notification Routes
 * Requirements: 10.5
 */

import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { csrfProtection } from '../middleware/csrf.middleware';

const router = Router();

// All notification routes require authentication
router.use(authenticate);

/**
 * GET /api/notifications
 * Get notifications for the current user
 * Query params:
 *   - limit: number (default: 50)
 *   - unread_only: boolean (default: false)
 */
router.get('/', NotificationController.getNotifications);

/**
 * GET /api/notifications/unread-count
 * Get unread notification count for the current user
 */
router.get('/unread-count', NotificationController.getUnreadCount);

/**
 * GET /api/notifications/:id
 * Get a specific notification by ID
 */
router.get('/:id', NotificationController.getNotificationById);

/**
 * PUT /api/notifications/:id/read
 * Mark a notification as read
 */
router.put('/:id/read', csrfProtection, NotificationController.markAsRead);

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read for the current user
 */
router.put('/read-all', csrfProtection, NotificationController.markAllAsRead);

/**
 * DELETE /api/notifications/:id
 * Delete a notification
 */
router.delete('/:id', csrfProtection, NotificationController.deleteNotification);

export default router;
