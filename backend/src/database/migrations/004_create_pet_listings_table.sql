-- Migration: Create pet_listings, photos, and listing_history tables
-- Requirements: 3.1, 3.2

-- Create enum types (if not already created)
DO $$ BEGIN
  CREATE TYPE pet_species AS ENUM ('dog', 'cat');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE pet_size AS ENUM ('small', 'medium', 'large');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE pet_gender AS ENUM ('male', 'female');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE listing_status AS ENUM ('available', 'pending', 'adopted', 'fostered');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create pet_listings table
CREATE TABLE IF NOT EXISTS pet_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  species pet_species NOT NULL,
  breed VARCHAR(100),
  age_years INTEGER CHECK (age_years >= 0),
  age_months INTEGER CHECK (age_months >= 0 AND age_months < 12),
  size pet_size,
  gender pet_gender,
  description TEXT NOT NULL,
  location VARCHAR(255) NOT NULL,
  status listing_status NOT NULL DEFAULT 'available',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  featured_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create photos table for pet listing photos
CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES pet_listings(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create listing_history table for audit trail
CREATE TABLE IF NOT EXISTS listing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES pet_listings(id) ON DELETE CASCADE,
  field_name VARCHAR(100) NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by UUID NOT NULL REFERENCES users(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX idx_pet_listings_organization_id ON pet_listings(organization_id);
CREATE INDEX idx_pet_listings_species ON pet_listings(species);
CREATE INDEX idx_pet_listings_status ON pet_listings(status);
CREATE INDEX idx_pet_listings_location ON pet_listings(location);
CREATE INDEX idx_pet_listings_is_featured ON pet_listings(is_featured);
CREATE INDEX idx_pet_listings_created_at ON pet_listings(created_at DESC);
CREATE INDEX idx_photos_listing_id ON photos(listing_id);
CREATE INDEX idx_photos_display_order ON photos(listing_id, display_order);
CREATE INDEX idx_listing_history_listing_id ON listing_history(listing_id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_pet_listings_updated_at
  BEFORE UPDATE ON pet_listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
