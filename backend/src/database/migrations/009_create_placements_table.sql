-- Migration: Create placements table
-- Requirements: 8.3

-- Create enum type for placement status (if not already created)
DO $$ BEGIN
  CREATE TYPE placement_status AS ENUM ('active', 'completed', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create placements table
CREATE TABLE IF NOT EXISTS placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES pet_listings(id) ON DELETE CASCADE,
  foster_id UUID NOT NULL REFERENCES foster_profiles(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  expected_end_date DATE,
  actual_end_date DATE,
  status placement_status NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  
  -- Ensure expected_end_date is after start_date if provided
  CONSTRAINT valid_expected_end_date CHECK (expected_end_date IS NULL OR expected_end_date >= start_date),
  
  -- Ensure actual_end_date is after start_date if provided
  CONSTRAINT valid_actual_end_date CHECK (actual_end_date IS NULL OR actual_end_date >= start_date),
  
  -- Ensure completed placements have actual_end_date
  CONSTRAINT completed_has_end_date CHECK (
    status != 'completed' OR actual_end_date IS NOT NULL
  )
);

-- Create indexes for faster lookups
CREATE INDEX idx_placements_listing_id ON placements(listing_id);
CREATE INDEX idx_placements_foster_id ON placements(foster_id);
CREATE INDEX idx_placements_status ON placements(status);
CREATE INDEX idx_placements_start_date ON placements(start_date DESC);
CREATE INDEX idx_placements_active_foster ON placements(foster_id, status) WHERE status = 'active';

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_placements_updated_at
  BEFORE UPDATE ON placements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
