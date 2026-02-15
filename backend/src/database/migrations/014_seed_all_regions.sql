-- Enterprise Mapping of all 47 Kenyan Counties and Representative Sub-Counties
-- Ensures the "Registry of Trust" has 100% geographic coverage

-- Note: We use ON CONFLICT DO NOTHING to avoid duplicate errors if some counties already exist from migration 012
INSERT INTO counties (name, code) VALUES 
('Mombasa', '001'), ('Kwale', '002'), ('Kilifi', '003'), ('Tana River', '004'), ('Lamu', '005'), 
('Taita Taveta', '006'), ('Garissa', '007'), ('Wajir', '008'), ('Mandera', '009'), ('Marsabit', '010'), 
('Isiolo', '011'), ('Meru', '012'), ('Tharaka-Nithi', '013'), ('Embu', '014'), ('Kitui', '015'), 
('Machakos', '016'), ('Makueni', '017'), ('Nyandarua', '018'), ('Nyeri', '019'), ('Kirinyaga', '020'), 
('Murang''a', '021'), ('Kiambu', '022'), ('Turkana', '023'), ('West Pokot', '024'), ('Samburu', '025'), 
('Trans Nzoia', '026'), ('Uasin Gishu', '027'), ('Elgeyo Marakwet', '028'), ('Nandi', '029'), ('Baringo', '030'), 
('Laikipia', '031'), ('Nakuru', '032'), ('Narok', '033'), ('Kajiado', '034'), ('Kericho', '035'), 
('Bomet', '036'), ('Kakamega', '037'), ('Vihiga', '038'), ('Bungoma', '039'), ('Busia', '040'), 
('Siaya', '041'), ('Kisumu', '042'), ('Homa Bay', '043'), ('Migori', '044'), ('Kisii', '045'), 
('Nyamira', '046'), ('Nairobi', '047')
ON CONFLICT (name) DO NOTHING;

-- Seed representative sub-counties for key rescue hubs
INSERT INTO sub_counties (county_id, name) VALUES 
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Westlands'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Dagoretti North'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Lang''ata'),
((SELECT id FROM counties WHERE name = 'Nairobi'), 'Embakasi'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Nyali'),
((SELECT id FROM counties WHERE name = 'Mombasa'), 'Mvita'),
((SELECT id FROM counties WHERE name = 'Kiambu'), 'Thika'),
((SELECT id FROM counties WHERE name = 'Kiambu'), 'Limuru'),
((SELECT id FROM counties WHERE name = 'Kiambu'), 'Kikuyu'),
((SELECT id FROM counties WHERE name = 'Machakos'), 'Mavoko'),
((SELECT id FROM counties WHERE name = 'Nakuru'), 'Naivasha'),
((SELECT id FROM counties WHERE name = 'Nakuru'), 'Nakuru Town'),
((SELECT id FROM counties WHERE name = 'Uasin Gishu'), 'Eldoret East'),
((SELECT id FROM counties WHERE name = 'Kisumu'), 'Kisumu Central'),
((SELECT id FROM counties WHERE name = 'Kajiado'), 'Kajiado North'),
((SELECT id FROM counties WHERE name = 'Meru'), 'Imenti Central')
ON CONFLICT (county_id, name) DO NOTHING;
