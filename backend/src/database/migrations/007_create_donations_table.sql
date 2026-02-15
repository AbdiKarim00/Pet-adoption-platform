-- Migration: Create donations table
-- Requirements: 7.1, 7.3

-- Create enum type for donation status (if not already created)
DO $$ BEGIN
  CREATE TYPE donation_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create donations table
CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  recipient_id UUID NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES pet_listings(id) ON DELETE SET NULL,
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
  platform_fee DECIMAL(10, 2) NOT NULL CHECK (platform_fee >= 0),
  net_amount DECIMAL(10, 2) NOT NULL CHECK (net_amount >= 0),
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  payment_method VARCHAR(100),
  transaction_id VARCHAR(255) UNIQUE,
  status donation_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  
  -- Ensure net_amount = amount - platform_fee
  CONSTRAINT valid_net_amount CHECK (net_amount = amount - platform_fee)
);

-- Create indexes for faster lookups
CREATE INDEX idx_donations_donor_id ON donations(donor_id) WHERE donor_id IS NOT NULL;
CREATE INDEX idx_donations_recipient_id ON donations(recipient_id);
CREATE INDEX idx_donations_listing_id ON donations(listing_id) WHERE listing_id IS NOT NULL;
CREATE INDEX idx_donations_status ON donations(status);
CREATE INDEX idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX idx_donations_transaction_id ON donations(transaction_id) WHERE transaction_id IS NOT NULL;

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_donations_updated_at
  BEFORE UPDATE ON donations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
