-- Adoption Queue System Migration

-- Add queue management columns to applications
ALTER TABLE applications ADD COLUMN queue_position SERIAL; -- Global sequence, but we'll use per-listing logic
ALTER TABLE applications ADD COLUMN priority_level INTEGER DEFAULT 0; -- 0: Normal, 1: High, 2: CRITICAL (shelter preference)
ALTER TABLE applications ADD COLUMN shelf_life_days INTEGER DEFAULT 30; -- Applications expire
ALTER TABLE applications ADD COLUMN is_active BOOLEAN DEFAULT true;

-- Add index for queue efficiency
CREATE INDEX idx_applications_listing_queue ON applications(listing_id, is_active, priority_level DESC, created_at ASC);

-- Function to get position in queue for a specific application
CREATE OR REPLACE FUNCTION get_application_queue_position(p_application_id UUID)
RETURNS INTEGER AS $$
DECLARE
    v_listing_id UUID;
    v_priority INTEGER;
    v_created_at TIMESTAMP;
    v_position INTEGER;
BEGIN
    -- Get current application details
    SELECT listing_id, priority_level, created_at INTO v_listing_id, v_priority, v_created_at
    FROM applications WHERE id = p_application_id;
    
    -- Count active applications with higher priority or same priority but older
    SELECT COUNT(*) + 1 INTO v_position
    FROM applications
    WHERE listing_id = v_listing_id
      AND is_active = true
      AND status = 'pending'
      AND (
        priority_level > v_priority 
        OR (priority_level = v_priority AND created_at < v_created_at)
      );
      
    RETURN v_position;
END;
$$ LANGUAGE plpgsql;
