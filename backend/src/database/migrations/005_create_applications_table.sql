-- Migration: Create applications table
-- Requirements: 5.1

-- Create enum type for application status (if not already created)
DO $$ BEGIN
  CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  adopter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES pet_listings(id) ON DELETE CASCADE,
  contact_phone VARCHAR(50) NOT NULL,
  housing_situation TEXT NOT NULL,
  pet_experience TEXT NOT NULL,
  references TEXT,
  status application_status NOT NULL DEFAULT 'pending',
  review_reason TEXT,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  
  -- Constraint to prevent duplicate applications from same adopter for same listing
  CONSTRAINT unique_adopter_listing UNIQUE (adopter_id, listing_id)
);

-- Create indexes for faster lookups
CREATE INDEX idx_applications_adopter_id ON applications(adopter_id);
CREATE INDEX idx_applications_listing_id ON applications(listing_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_created_at ON applications(created_at DESC);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
