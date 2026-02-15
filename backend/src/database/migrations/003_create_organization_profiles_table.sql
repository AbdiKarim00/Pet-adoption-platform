-- Migration: Create organization_profiles and documents tables
-- Requirements: 2.1

-- Create enum types
CREATE TYPE organization_type AS ENUM ('shelter', 'ngo', 'independent_rescuer');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE subscription_tier AS ENUM ('free', 'basic', 'premium');

-- Create organization_profiles table
CREATE TABLE IF NOT EXISTS organization_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_name VARCHAR(255) NOT NULL,
  organization_type organization_type NOT NULL,
  registration_number VARCHAR(100),
  physical_address TEXT NOT NULL,
  phone VARCHAR(50) NOT NULL,
  description TEXT,
  verification_status verification_status NOT NULL DEFAULT 'pending',
  verification_reason TEXT,
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID REFERENCES users(id),
  subscription_tier subscription_tier NOT NULL DEFAULT 'free',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_organization UNIQUE(user_id)
);

-- Create documents table for verification documents
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX idx_organization_profiles_user_id ON organization_profiles(user_id);
CREATE INDEX idx_organization_profiles_verification_status ON organization_profiles(verification_status);
CREATE INDEX idx_organization_profiles_organization_type ON organization_profiles(organization_type);
CREATE INDEX idx_documents_organization_id ON documents(organization_id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_organization_profiles_updated_at
  BEFORE UPDATE ON organization_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
