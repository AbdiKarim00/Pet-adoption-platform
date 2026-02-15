/**
 * Notification Model
 * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5
 */

import pool from '../database/connection';
import { Notification, CreateNotificationData } from '../types/notification';

export class NotificationModel {
  /**
   * Create a new notification
   * Requirement 10.5: Support notification delivery via in-platform alerts
   */
  static async create(data: CreateNotificationData): Promise<Notification> {
    const query = `
      INSERT INTO notifications (
        user_id,
        notification_type,
        title,
        message,
        related_entity_type,
        related_entity_id,
        sent_via_email
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      data.user_id,
      data.notification_type,
      data.title,
      data.message,
      data.related_entity_type || null,
      data.related_entity_id || null,
      data.sent_via_email || false
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Get notifications for a user
   * Requirement 10.5: Support notification retrieval
   */
  static async getByUserId(userId: string, limit: number = 50): Promise<Notification[]> {
    const query = `
      SELECT *
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;

    const result = await pool.query(query, [userId, limit]);
    return result.rows;
  }

  /**
   * Get unread notifications for a user
   * Requirement 10.5: Support notification retrieval
   */
  static async getUnreadByUserId(userId: string): Promise<Notification[]> {
    const query = `
      SELECT *
      FROM notifications
      WHERE user_id = $1 AND is_read = false
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Mark notification as read
   * Requirement 10.5: Implement mark as read functionality
   */
  static async markAsRead(notificationId: string, userId: string): Promise<Notification | null> {
    const query = `
      UPDATE notifications
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [notificationId, userId]);
    return result.rows[0] || null;
  }

  /**
   * Mark all notifications as read for a user
   * Requirement 10.5: Implement mark as read functionality
   */
  static async markAllAsRead(userId: string): Promise<number> {
    const query = `
      UPDATE notifications
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE user_id = $1 AND is_read = false
      RETURNING id
    `;

    const result = await pool.query(query, [userId]);
    return result.rowCount || 0;
  }

  /**
   * Get notification by ID
   */
  static async getById(notificationId: string): Promise<Notification | null> {
    const query = `
      SELECT *
      FROM notifications
      WHERE id = $1
    `;

    const result = await pool.query(query, [notificationId]);
    return result.rows[0] || null;
  }

  /**
   * Delete notification
   */
  static async delete(notificationId: string, userId: string): Promise<boolean> {
    const query = `
      DELETE FROM notifications
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `;

    const result = await pool.query(query, [notificationId, userId]);
    return result.rowCount ? result.rowCount > 0 : false;
  }

  /**
   * Get notification count for a user
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM notifications
      WHERE user_id = $1 AND is_read = false
    `;

    const result = await pool.query(query, [userId]);
    return parseInt(result.rows[0].count, 10);
  }

  /**
   * Get notifications by type for a user
   */
  static async getByType(userId: string, notificationType: string): Promise<Notification[]> {
    const query = `
      SELECT *
      FROM notifications
      WHERE user_id = $1 AND notification_type = $2
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [userId, notificationType]);
    return result.rows;
  }
}
