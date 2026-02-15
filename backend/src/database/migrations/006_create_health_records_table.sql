-- Migration: Create health_records and health_documents tables
-- Requirements: 6.1

-- Create enum type for health record types (if not already created)
DO $$ BEGIN
  CREATE TYPE health_record_type AS ENUM ('vaccination', 'treatment', 'checkup', 'surgery');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create health_records table
CREATE TABLE IF NOT EXISTS health_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES pet_listings(id) ON DELETE CASCADE,
  record_date DATE NOT NULL,
  record_type health_record_type NOT NULL,
  description TEXT NOT NULL,
  veterinary_clinic VARCHAR(255),
  veterinarian_name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create health_documents table for medical certificates and reports
CREATE TABLE IF NOT EXISTS health_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  health_record_id UUID NOT NULL REFERENCES health_records(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX idx_health_records_listing_id ON health_records(listing_id);
CREATE INDEX idx_health_records_record_date ON health_records(listing_id, record_date DESC);
CREATE INDEX idx_health_records_record_type ON health_records(record_type);
CREATE INDEX idx_health_documents_health_record_id ON health_documents(health_record_id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_health_records_updated_at
  BEFORE UPDATE ON health_records
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
