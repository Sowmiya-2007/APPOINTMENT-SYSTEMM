-- Seed Data: 001_seed.sql
-- Expanded realistic sample services, providers, availability schedules, and bookings

-- 1. Insert Services
INSERT INTO services (id, name, description, duration, price, category, image_url, is_active) VALUES
(1, 'Precision Haircut & Styling', 'Master barber/stylist haircut, hair wash with scalp massage, customized blow-dry, and texturizing finish.', 30, 35.00, 'Hair Care', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80', true),
(2, 'Luxury Hair Spa & Scalp Rejuvenation', 'Deep intensive keratin conditioning, botanical scalp stimulation therapy, and aromatic hot towel infusion.', 60, 75.00, 'Hair Care', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80', true),
(3, 'Botanical Clarifying Facial', 'Gentle ultrasonic cleansing, AHA fruit acid exfoliation, pore purification mask, and peptide hydration massage.', 45, 55.00, 'Skincare', 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80', true),
(4, 'Wellness & Lifestyle Consultation', 'One-on-one professional evaluation, nutritional biomarker review, and customized holistic health roadmap.', 30, 40.00, 'Wellness', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80', true),
(5, 'General Device Repair & Hardware Servicing', 'Comprehensive diagnostic triage, circuit inspection, logic board micro-soldering, and thermal paste replacement.', 60, 80.00, 'Technical', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80', true),
(6, 'Deep Hydrating Glow Facial', 'Advanced vortex pore extraction, triple antioxidant infusion, and soothing blue/red light collagen stimulation.', 60, 95.00, 'Skincare', 'https://images.unsplash.com/photo-1512290900672-1f41d0db2b70?auto=format&fit=crop&w=800&q=80', true),
(7, 'Executive Beard Grooming & Edging', 'Hot lather razor line edging, warm conditioning cedarwood oils, and precision clippers detail.', 30, 30.00, 'Hair Care', 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80', true),
(8, 'Therapeutic Scalp Acupressure', 'Japanese head-spa pressure point treatment targeting tension headaches, neck strain, and cranial circulation.', 45, 65.00, 'Wellness', 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80', true),
(9, 'Balayage Color Gloss & Tone', 'Hand-painted dimensional highlights, bond-building gloss rinse, and protective moisture sealing.', 90, 140.00, 'Hair Care', 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80', true),
(10, 'Aesthetic Dermatology Consultation', 'Comprehensive digital dermoscopy, skin barrier assessment, and tailored anti-blemish regimen prescription.', 45, 70.00, 'Skincare', 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80', true),
(11, 'Precision Optical & Sensor Calibration', 'Micro-alignment for high-end optical sensors, lens cleaning, autofocus recalibration, and firmware validation.', 45, 60.00, 'Technical', 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80', true),
(12, 'Aromatherapy Stress Relief Massage', 'Full upper-body therapeutic release with warm lavender and eucalyptus botanical essential oils.', 60, 85.00, 'Wellness', 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=800&q=80', true)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    duration = EXCLUDED.duration,
    price = EXCLUDED.price,
    category = EXCLUDED.category,
    image_url = EXCLUDED.image_url,
    is_active = EXCLUDED.is_active;

SELECT setval('services_id_seq', (SELECT MAX(id) FROM services));

-- 2. Insert Providers
INSERT INTO providers (id, name, specialization, email, phone, avatar_url, rating, is_active) VALUES
(1, 'Sophia Martinez', 'Master Stylist & Hair Care Specialist', 'sophia.martinez@luxestudio.demo', '+1 (555) 234-5678', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', 4.96, true),
(2, 'Liam Anderson', 'Senior Aesthetician & Skincare Expert', 'liam.anderson@luxestudio.demo', '+1 (555) 345-6789', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', 4.92, true),
(3, 'Dr. Elena Vance', 'Wellness Consultant & Lifestyle Specialist', 'elena.vance@luxestudio.demo', '+1 (555) 456-7890', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80', 4.98, true),
(4, 'Marcus Chen', 'Senior Technical Repair Specialist', 'marcus.chen@luxestudio.demo', '+1 (555) 567-8901', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', 4.88, true),
(5, 'Dr. Chloe Bennett', 'Dermatology & Laser Aesthetician', 'chloe.bennett@luxestudio.demo', '+1 (555) 678-9012', 'https://images.unsplash.com/photo-1594824813589-9a7004d2ff36?auto=format&fit=crop&w=400&q=80', 4.95, true),
(6, 'David Kim', 'Master Barber & Men''s Grooming Director', 'david.kim@luxestudio.demo', '+1 (555) 789-0123', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', 4.91, true)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    specialization = EXCLUDED.specialization,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    avatar_url = EXCLUDED.avatar_url,
    rating = EXCLUDED.rating,
    is_active = EXCLUDED.is_active;

SELECT setval('providers_id_seq', (SELECT MAX(id) FROM providers));

-- 3. Insert Availability (0=Sunday to 6=Saturday)
-- Provider 1: Sophia Martinez (Mon-Sat 09:00 - 18:00)
INSERT INTO availability (provider_id, day_of_week, start_time, end_time, is_available) VALUES
(1, 1, '09:00:00', '18:00:00', true),
(1, 2, '09:00:00', '18:00:00', true),
(1, 3, '09:00:00', '18:00:00', true),
(1, 4, '09:00:00', '18:00:00', true),
(1, 5, '09:00:00', '18:00:00', true),
(1, 6, '10:00:00', '16:00:00', true),

-- Provider 2: Liam Anderson (Mon-Sat 09:00 - 18:00)
(2, 1, '09:00:00', '18:00:00', true),
(2, 2, '09:00:00', '18:00:00', true),
(2, 3, '09:00:00', '18:00:00', true),
(2, 4, '09:00:00', '18:00:00', true),
(2, 5, '09:00:00', '18:00:00', true),
(2, 6, '10:00:00', '17:00:00', true),

-- Provider 3: Dr. Elena Vance (Mon-Fri 10:00 - 17:00)
(3, 1, '10:00:00', '17:00:00', true),
(3, 2, '10:00:00', '17:00:00', true),
(3, 3, '10:00:00', '17:00:00', true),
(3, 4, '10:00:00', '17:00:00', true),
(3, 5, '10:00:00', '17:00:00', true),

-- Provider 4: Marcus Chen (Mon-Sat 09:00 - 17:00)
(4, 1, '09:00:00', '17:00:00', true),
(4, 2, '09:00:00', '17:00:00', true),
(4, 3, '09:00:00', '17:00:00', true),
(4, 4, '09:00:00', '17:00:00', true),
(4, 5, '09:00:00', '17:00:00', true),
(4, 6, '10:00:00', '15:00:00', true),

-- Provider 5: Dr. Chloe Bennett (Tue-Sat 09:30 - 18:30)
(5, 2, '09:30:00', '18:30:00', true),
(5, 3, '09:30:00', '18:30:00', true),
(5, 4, '09:30:00', '18:30:00', true),
(5, 5, '09:30:00', '18:30:00', true),
(5, 6, '10:00:00', '16:00:00', true),

-- Provider 6: David Kim (Mon-Fri 09:00 - 18:00, Sat 09:00 - 15:00)
(6, 1, '09:00:00', '18:00:00', true),
(6, 2, '09:00:00', '18:00:00', true),
(6, 3, '09:00:00', '18:00:00', true),
(6, 4, '09:00:00', '18:00:00', true),
(6, 5, '09:00:00', '18:00:00', true),
(6, 6, '09:00:00', '15:00:00', true)
ON CONFLICT (provider_id, day_of_week) DO UPDATE SET
    start_time = EXCLUDED.start_time,
    end_time = EXCLUDED.end_time,
    is_available = EXCLUDED.is_available;

-- 4. Insert Comprehensive Sample Bookings across Today, Upcoming Days, and History
INSERT INTO bookings (id, booking_reference, customer_name, customer_email, customer_phone, service_id, provider_id, appointment_date, start_time, end_time, status, notes) VALUES
-- Tomorrow Bookings
(1, 'APT-202611-1001', 'Alex Morgan', 'alex.morgan@example.com', '+1 (555) 234-5678', 1, 1, CURRENT_DATE + INTERVAL '1 day', '10:00:00', '10:30:00', 'confirmed', 'Prefers scissors cut on sides and textured top.'),
(2, 'APT-202611-1002', 'Jordan Reed', 'jordan.reed@example.com', '+1 (555) 345-6789', 3, 2, CURRENT_DATE + INTERVAL '1 day', '11:00:00', '11:45:00', 'confirmed', 'Sensitive skin botanical treatment with gentle exfoliation.'),
(3, 'APT-202611-1003', 'Taylor Swift', 'taylor.swift@example.com', '+1 (555) 456-7890', 2, 1, CURRENT_DATE + INTERVAL '1 day', '14:00:00', '15:00:00', 'confirmed', 'Aromatherapy scalp treatment and deep hydration.'),
(4, 'APT-202611-1004', 'Sam Rivera', 'sam.rivera@example.com', '+1 (555) 567-8901', 4, 3, CURRENT_DATE + INTERVAL '1 day', '11:00:00', '11:30:00', 'cancelled', 'Cancelled due to travel conflict. Slot released.'),

-- Day + 2 Bookings
(5, 'APT-202611-1005', 'Morgan Lee', 'morgan.lee@example.com', '+1 (555) 678-9012', 5, 4, CURRENT_DATE + INTERVAL '2 days', '13:00:00', '14:00:00', 'confirmed', 'Motherboard diagnostic and cooling fan replacement.'),
(6, 'APT-202611-1006', 'Emma Watson', 'emma.watson@example.com', '+1 (555) 789-0123', 6, 2, CURRENT_DATE + INTERVAL '2 days', '10:00:00', '11:00:00', 'confirmed', 'Hydra glow pore extraction before weekend event.'),
(7, 'APT-202611-1007', 'Oliver Smith', 'oliver.smith@example.com', '+1 (555) 890-1234', 7, 6, CURRENT_DATE + INTERVAL '2 days', '11:30:00', '12:00:00', 'confirmed', 'Hot lather beard trim and shaping.'),

-- Day + 3 Bookings
(8, 'APT-202611-1008', 'Alex Morgan', 'alex.morgan@example.com', '+1 (555) 234-5678', 8, 3, CURRENT_DATE + INTERVAL '3 days', '14:00:00', '14:45:00', 'confirmed', 'Head-spa pressure point treatment for screen fatigue.'),
(9, 'APT-202611-1009', 'Chloe Evans', 'chloe.evans@example.com', '+1 (555) 901-2345', 10, 5, CURRENT_DATE + INTERVAL '3 days', '10:30:00', '11:15:00', 'confirmed', 'Skin barrier health diagnostic and product regimen review.'),
(10, 'APT-202611-1010', 'Daniel Craig', 'daniel.craig@example.com', '+1 (555) 012-3456', 11, 4, CURRENT_DATE + INTERVAL '3 days', '15:00:00', '15:45:00', 'confirmed', 'DSLR lens sensor alignment and autofocus tuning.'),

-- Day + 4 Bookings
(11, 'APT-202611-1011', 'Jordan Reed', 'jordan.reed@example.com', '+1 (555) 345-6789', 12, 3, CURRENT_DATE + INTERVAL '4 days', '15:00:00', '16:00:00', 'confirmed', 'Aromatherapy eucalyptus upper-body therapy.'),
(12, 'APT-202611-1012', 'Taylor Swift', 'taylor.swift@example.com', '+1 (555) 456-7890', 9, 1, CURRENT_DATE + INTERVAL '4 days', '10:00:00', '11:30:00', 'confirmed', 'Balayage highlight touch-up and glaze conditioning.'),

-- Past Completed Bookings (for client history)
(13, 'APT-202611-1013', 'Alex Morgan', 'alex.morgan@example.com', '+1 (555) 234-5678', 1, 1, CURRENT_DATE - INTERVAL '3 days', '09:30:00', '10:00:00', 'completed', 'Completed haircut session. Client satisfied.'),
(14, 'APT-202611-1014', 'Jordan Reed', 'jordan.reed@example.com', '+1 (555) 345-6789', 2, 1, CURRENT_DATE - INTERVAL '5 days', '14:00:00', '15:00:00', 'completed', 'Completed luxury hair spa session.'),
(15, 'APT-202611-1015', 'Sam Rivera', 'sam.rivera@example.com', '+1 (555) 567-8901', 5, 4, CURRENT_DATE - INTERVAL '6 days', '11:00:00', '12:00:00', 'completed', 'Completed hardware triage and diagnostic test.'),
(16, 'APT-202611-1016', 'Taylor Swift', 'taylor.swift@example.com', '+1 (555) 456-7890', 6, 2, CURRENT_DATE - INTERVAL '8 days', '16:00:00', '17:00:00', 'completed', 'Completed deep hydrating facial.')
ON CONFLICT (id) DO UPDATE SET
    booking_reference = EXCLUDED.booking_reference,
    customer_name = EXCLUDED.customer_name,
    customer_email = EXCLUDED.customer_email,
    customer_phone = EXCLUDED.customer_phone,
    service_id = EXCLUDED.service_id,
    provider_id = EXCLUDED.provider_id,
    appointment_date = EXCLUDED.appointment_date,
    start_time = EXCLUDED.start_time,
    end_time = EXCLUDED.end_time,
    status = EXCLUDED.status,
    notes = EXCLUDED.notes;

SELECT setval('bookings_id_seq', (SELECT MAX(id) FROM bookings));
