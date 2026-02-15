-- Migration: Create notifications table
-- Requirements: 10.1, 10.2, 10.3, 10.4, 10.5

-- Create enum type for notification type
DO $$ BEGIN
  CREATE TYPE notification_type AS ENUM (
    'application_status',
    'new_application',
    'donation_received',
    'matching_pet',
    'system'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_type notification_type NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  related_entity_type VARCHAR(100),
  related_entity_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  sent_via_email BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP WITH TIME ZONE,
  
  -- Ensure read_at is only set when is_read is true
  CONSTRAINT valid_read_at CHECK (
    (is_read = false AND read_at IS NULL) OR
    (is_read = true AND read_at IS NOT NULL)
  )
);

-- Create indexes for faster lookups
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_user_id_is_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_type ON notifications(notification_type);
CREATE INDEX idx_notifications_related_entity ON notifications(related_entity_type, related_entity_id) 
  WHERE related_entity_type IS NOT NULL AND related_entity_id IS NOT NULL;

-- Add comment to table
COMMENT ON TABLE notifications IS 'Stores user notifications for application status changes, new applications, donations, and matching pets';
COMMENT ON COLUMN notifications.notification_type IS 'Type of notification: application_status, new_application, donation_received, matching_pet, system';
COMMENT ON COLUMN notifications.related_entity_type IS 'Type of related entity (e.g., application, donation, pet_listing)';
COMMENT ON COLUMN notifications.related_entity_id IS 'ID of the related entity';
COMMENT ON COLUMN notifications.sent_via_email IS 'Whether notification was sent via email';
