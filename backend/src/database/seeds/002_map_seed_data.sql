-- Seed organizations with coordinates in Kenya
-- Requirements: 2.1 (GIS Support)

-- Update existing organizations if any (example)
UPDATE organization_profiles 
SET latitude = -1.2921, longitude = 36.8219 
WHERE organization_name ILIKE '%Nairobi%' OR physical_address ILIKE '%Nairobi%';

-- Insert new seed organizations
INSERT INTO organization_profiles (
  user_id, organization_name, organization_type, physical_address, latitude, longitude, phone, verification_status, verified_at, verified_by
)
SELECT 
  id, 'Nairobi Paws Sanctuary', 'shelter', 'Langata Rd, Nairobi', -1.3304, 36.7862, '+254700000001', 'verified', NOW(), (SELECT id FROM users LIMIT 1)
FROM users LIMIT 1;

INSERT INTO organization_profiles (
  user_id, organization_name, organization_type, physical_address, latitude, longitude, phone, verification_status, verified_at, verified_by
)
SELECT 
  id, 'Mombasa Rescue Collective', 'ngo', 'Nyali, Mombasa', -4.0435, 39.6682, '+254700000002', 'verified', NOW(), (SELECT id FROM users LIMIT 1)
FROM users WHERE email = 'admin@pawsconnect.ke' OR id NOT IN (SELECT user_id FROM organization_profiles) LIMIT 1;

INSERT INTO organization_profiles (
  user_id, organization_name, organization_type, physical_address, latitude, longitude, phone, verification_status, verified_at, verified_by
)
SELECT 
  id, 'Kisumu Cat Haven', 'independent_rescuer', 'Milimani, Kisumu', -0.0917, 34.7680, '+254700000003', 'verified', NOW(), (SELECT id FROM users LIMIT 1)
FROM users WHERE email != 'admin@pawsconnect.ke' AND id NOT IN (SELECT user_id FROM organization_profiles) LIMIT 1;
