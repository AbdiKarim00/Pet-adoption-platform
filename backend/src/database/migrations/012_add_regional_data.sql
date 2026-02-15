-- Add Counties table
CREATE TABLE counties (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add Sub-Counties table
CREATE TABLE sub_counties (
    id SERIAL PRIMARY KEY,
    county_id INTEGER NOT NULL REFERENCES counties(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(county_id, name)
);

-- Update Pet Listings to use regional data
ALTER TABLE pet_listings ADD COLUMN county_id INTEGER REFERENCES counties(id);
ALTER TABLE pet_listings ADD COLUMN sub_county_id INTEGER REFERENCES sub_counties(id);

-- Migration index for pet listings
CREATE INDEX idx_pet_listings_county ON pet_listings(county_id);
CREATE INDEX idx_pet_listings_sub_county ON pet_listings(sub_county_id);

-- Insert sample Kenyan counties (partial list for demonstration)
INSERT INTO counties (name, code) VALUES 
('Nairobi', '047'),
('Mombasa', '001'),
('Kisumu', '042'),
('Nakuru', '032'),
('Kiambu', '022'),
('Uasin Gishu', '027'),
('Machakos', '016'),
('Kajiado', '034');

-- Insert sample sub-counties for Nairobi
INSERT INTO sub_counties (county_id, name) VALUES 
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Westlands'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Dagoretti North'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Lang''ata'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Kasarani'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Embakasi Central');

-- Insert sample sub-counties for Mombasa
INSERT INTO sub_counties (county_id, name) VALUES 
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Changamwe'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Jomvu'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Kisauni'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Nyali'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Likoni'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Mvita');
