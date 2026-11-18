-- Seed Data: 001_seed.sql
-- Fictional sample services, providers, availability, and bookings

-- 1. Insert Services
INSERT INTO services (id, name, description, duration, price, category, image_url, is_active) VALUES
(1, 'Haircut', 'Precision haircut and customized styling suited to your face shape and personal aesthetic.', 30, 35.00, 'Hair Care', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80', true),
(2, 'Hair Spa', 'Deep intensive conditioning, scalp rejuvenation therapy, and aromatic hot towel treatment.', 60, 75.00, 'Hair Care', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80', true),
(3, 'Facial', 'Botanical cleansing, gentle exfoliation, clarifying mask, and hydrating facial massage.', 45, 55.00, 'Skincare', 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80', true),
(4, 'Consultation', 'One-on-one professional evaluation, lifestyle diagnosis, and personalized treatment roadmap.', 30, 40.00, 'Wellness', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', true),
(5, 'General Repair', 'Comprehensive device diagnosis, hardware refurbishment, and precision component servicing.', 60, 80.00, 'Technical', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80', true),
(6, 'Deep Cleansing Facial', 'Advanced cellular pore extraction, antioxidant infusion, and soothing blue-light therapy.', 60, 95.00, 'Skincare', 'https://images.unsplash.com/photo-1512290900672-1f41d0db2b70?auto=format&fit=crop&w=600&q=80', true),
(7, 'Beard Grooming & Styling', 'Hot lather edging, warm conditioning oils, and precision trimmer detailing.', 30, 30.00, 'Hair Care', 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80', true)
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
(1, 'Sophia Martinez', 'Master Stylist & Hair Care Specialist', 'sophia.martinez@luxestudio.demo', '+1 (555) 234-5678', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80', 4.95, true),
(2, 'Liam Anderson', 'Senior Aesthetician & Skincare Expert', 'liam.anderson@luxestudio.demo', '+1 (555) 345-6789', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80', 4.90, true),
(3, 'Dr. Elena Vance', 'Wellness Consultant & Lifestyle Specialist', 'elena.vance@luxestudio.demo', '+1 (555) 456-7890', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80', 4.98, true),
(4, 'Marcus Chen', 'Senior Technical Repair Specialist', 'marcus.chen@luxestudio.demo', '+1 (555) 567-8901', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80', 4.88, true)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    specialization = EXCLUDED.specialization,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    avatar_url = EXCLUDED.avatar_url,
    rating = EXCLUDED.rating,
    is_active = EXCLUDED.is_active;

SELECT setval('providers_id_seq', (SELECT MAX(id) FROM providers));

-- 3. Insert Availability (Monday=1 through Saturday=6, 09:00 to 18:00)
-- Sophia Martinez (Mon-Sat 09:00 - 18:00)
INSERT INTO availability (provider_id, day_of_week, start_time, end_time, is_available) VALUES
(1, 1, '09:00:00', '18:00:00', true),
(1, 2, '09:00:00', '18:00:00', true),
(1, 3, '09:00:00', '18:00:00', true),
(1, 4, '09:00:00', '18:00:00', true),
(1, 5, '09:00:00', '18:00:00', true),
(1, 6, '10:00:00', '16:00:00', true),

-- Liam Anderson (Mon-Sat 09:00 - 18:00)
(2, 1, '09:00:00', '18:00:00', true),
(2, 2, '09:00:00', '18:00:00', true),
(2, 3, '09:00:00', '18:00:00', true),
(2, 4, '09:00:00', '18:00:00', true),
(2, 5, '09:00:00', '18:00:00', true),
(2, 6, '10:00:00', '16:00:00', true),

-- Dr. Elena Vance (Mon-Fri 10:00 - 17:00)
(3, 1, '10:00:00', '17:00:00', true),
(3, 2, '10:00:00', '17:00:00', true),
(3, 3, '10:00:00', '17:00:00', true),
(3, 4, '10:00:00', '17:00:00', true),
(3, 5, '10:00:00', '17:00:00', true),

-- Marcus Chen (Mon-Sat 09:00 - 17:00)
(4, 1, '09:00:00', '17:00:00', true),
(4, 2, '09:00:00', '17:00:00', true),
(4, 3, '09:00:00', '17:00:00', true),
(4, 4, '09:00:00', '17:00:00', true),
(4, 5, '09:00:00', '17:00:00', true),
(4, 6, '10:00:00', '15:00:00', true)
ON CONFLICT (provider_id, day_of_week) DO UPDATE SET
    start_time = EXCLUDED.start_time,
    end_time = EXCLUDED.end_time,
    is_available = EXCLUDED.is_available;

-- 4. Insert Sample Bookings
INSERT INTO bookings (id, booking_reference, customer_name, customer_email, customer_phone, service_id, provider_id, appointment_date, start_time, end_time, status, notes) VALUES
(1, 'APT-202611-1001', 'Alex Morgan', 'alex.morgan@example.com', '+1 (555) 789-0123', 1, 1, CURRENT_DATE + INTERVAL '1 day', '10:00:00', '10:30:00', 'confirmed', 'Prefers scissors cut on sides.'),
(2, 'APT-202611-1002', 'Jordan Reed', 'jordan.reed@example.com', '+1 (555) 890-1234', 3, 2, CURRENT_DATE + INTERVAL '1 day', '11:00:00', '11:45:00', 'confirmed', 'Sensitive skin botanical treatment.'),
(3, 'APT-202611-1003', 'Taylor Swift', 'taylor.swift@example.com', '+1 (555) 901-2345', 2, 1, CURRENT_DATE + INTERVAL '2 days', '14:00:00', '15:00:00', 'confirmed', 'Aromatherapy scalp treatment.'),
(4, 'APT-202611-1004', 'Sam Rivera', 'sam.rivera@example.com', '+1 (555) 012-3456', 4, 3, CURRENT_DATE + INTERVAL '2 days', '11:00:00', '11:30:00', 'cancelled', 'Cancelled due to travel conflict.'),
(5, 'APT-202611-1005', 'Morgan Lee', 'morgan.lee@example.com', '+1 (555) 123-4567', 5, 4, CURRENT_DATE - INTERVAL '2 days', '13:00:00', '14:00:00', 'completed', 'Device diagnostic and fan replacement completed.')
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
