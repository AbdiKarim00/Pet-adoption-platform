/**
 * Notification Type Definitions
 * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5
 */

export enum NotificationType {
  APPLICATION_STATUS = 'application_status',
  NEW_APPLICATION = 'new_application',
  DONATION_RECEIVED = 'donation_received',
  MATCHING_PET = 'matching_pet',
  SYSTEM = 'system'
}

export interface Notification {
  id: string;
  user_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  related_entity_type: string | null;
  related_entity_id: string | null;
  is_read: boolean;
  sent_via_email: boolean;
  created_at: Date;
  read_at: Date | null;
}

export interface CreateNotificationData {
  user_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  related_entity_type?: string;
  related_entity_id?: string;
  sent_via_email?: boolean;
}

export interface NotificationWithUser extends Notification {
  user_name: string;
  user_email: string;
}
