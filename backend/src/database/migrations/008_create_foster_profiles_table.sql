-- Migration: Create foster_profiles table
-- Requirements: 8.1

-- Create enum type for housing type
DO $$ BEGIN
  CREATE TYPE housing_type AS ENUM ('house', 'apartment', 'other');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create enum type for foster availability (if not already created)
DO $$ BEGIN
  CREATE TYPE foster_availability AS ENUM ('available', 'unavailable', 'limited');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create foster_profiles table
CREATE TABLE IF NOT EXISTS foster_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  phone VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  housing_type housing_type NOT NULL,
  has_yard BOOLEAN NOT NULL DEFAULT false,
  other_pets TEXT,
  availability foster_availability NOT NULL DEFAULT 'available',
  preferred_species VARCHAR(10),
  preferred_size VARCHAR(10),
  experience TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  
  -- Ensure one foster profile per user
  CONSTRAINT unique_user_foster_profile UNIQUE (user_id)
);

-- Create indexes for faster lookups
CREATE INDEX idx_foster_profiles_user_id ON foster_profiles(user_id);
CREATE INDEX idx_foster_profiles_availability ON foster_profiles(availability);
CREATE INDEX idx_foster_profiles_preferred_species ON foster_profiles(preferred_species) WHERE preferred_species IS NOT NULL;
CREATE INDEX idx_foster_profiles_preferred_size ON foster_profiles(preferred_size) WHERE preferred_size IS NOT NULL;
CREATE INDEX idx_foster_profiles_has_yard ON foster_profiles(has_yard);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_foster_profiles_updated_at
  BEFORE UPDATE ON foster_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
