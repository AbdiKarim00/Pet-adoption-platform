/**
 * Notification Controller
 * Requirements: 10.5
 */

import { Request, Response } from 'express';
import { NotificationModel } from '../models/notification.model';
import { isAppError } from '../utils/errorHandler';

export class NotificationController {
  /**
   * Get notifications for the current user
   * GET /api/notifications
   * Requirement 10.5: Retrieve user notifications
   */
  static async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const unreadOnly = req.query.unread_only === 'true';

      let notifications;
      if (unreadOnly) {
        notifications = await NotificationModel.getUnreadByUserId(userId);
      } else {
        notifications = await NotificationModel.getByUserId(userId, limit);
      }

      res.status(200).json({
        notifications,
        count: notifications.length,
      });
    } catch (error: unknown) {
      console.error('Failed to get notifications:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve notifications',
        },
      });
    }
  }

  /**
   * Get unread notification count for the current user
   * GET /api/notifications/unread-count
   * Requirement 10.5: Retrieve unread notification count
   */
  static async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const count = await NotificationModel.getUnreadCount(userId);

      res.status(200).json({
        unread_count: count,
      });
    } catch (error: unknown) {
      console.error('Failed to get unread count:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve unread count',
        },
      });
    }
  }

  /**
   * Mark a notification as read
   * PUT /api/notifications/:id/read
   * Requirement 10.5: Mark notification as read
   */
  static async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const notification = await NotificationModel.markAsRead(id, userId);

      if (!notification) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Notification not found',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Notification marked as read',
        notification,
      });
    } catch (error: unknown) {
      console.error('Failed to mark notification as read:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to mark notification as read',
        },
      });
    }
  }

  /**
   * Mark all notifications as read for the current user
   * PUT /api/notifications/read-all
   * Requirement 10.5: Mark all notifications as read
   */
  static async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const count = await NotificationModel.markAllAsRead(userId);

      res.status(200).json({
        message: `${count} notifications marked as read`,
        count,
      });
    } catch (error: unknown) {
      console.error('Failed to mark all notifications as read:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to mark notifications as read',
        },
      });
    }
  }

  /**
   * Delete a notification
   * DELETE /api/notifications/:id
   * Requirement 10.5: Delete notification
   */
  static async deleteNotification(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const deleted = await NotificationModel.delete(id, userId);

      if (!deleted) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Notification not found',
          },
        });
        return;
      }

      res.status(200).json({
        message: 'Notification deleted successfully',
      });
    } catch (error: unknown) {
      console.error('Failed to delete notification:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete notification',
        },
      });
    }
  }

  /**
   * Get a specific notification by ID
   * GET /api/notifications/:id
   * Requirement 10.5: Retrieve specific notification
   */
  static async getNotificationById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const notification = await NotificationModel.getById(id);

      if (!notification) {
        res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'Notification not found',
          },
        });
        return;
      }

      // Verify the notification belongs to the current user
      if (notification.user_id !== userId) {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied',
          },
        });
        return;
      }

      res.status(200).json({
        notification,
      });
    } catch (error: unknown) {
      console.error('Failed to get notification:', error instanceof Error ? error.message : 'Unknown error');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve notification',
        },
      });
    }
  }
}
