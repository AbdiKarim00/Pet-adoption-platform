-- Migration: Add coordinates to organization_profiles
-- Requirements: 2.1 (GIS Support)

ALTER TABLE organization_profiles
ADD COLUMN IF NOT EXISTS latitude DECIMAL(9,6),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(9,6);

-- Add check constraints for valid ranges (handling potential existing constraints)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'valid_latitude') THEN
        ALTER TABLE organization_profiles ADD CONSTRAINT valid_latitude CHECK (latitude BETWEEN -90 AND 90);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'valid_longitude') THEN
        ALTER TABLE organization_profiles ADD CONSTRAINT valid_longitude CHECK (longitude BETWEEN -180 AND 180);
    END IF;
END $$;

-- Create a spatial index
CREATE INDEX IF NOT EXISTS idx_organization_location ON organization_profiles(latitude, longitude);
