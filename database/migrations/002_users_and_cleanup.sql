-- Migration: 002_users_and_cleanup.sql
-- Description: Add users table for real authentication & remove Aromatherapy Stress Relief Massage safely while preserving historical bookings

-- 1. Users Table for Authentication and Role-Based Access Control
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(50),
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
    is_active BOOLEAN DEFAULT TRUE,
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- 2. Preserve historical bookings when a service is removed
ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS service_name_snapshot VARCHAR(150),
    ADD COLUMN IF NOT EXISTS service_duration_snapshot INT,
    ADD COLUMN IF NOT EXISTS service_price_snapshot NUMERIC(10, 2);

-- Snapshot existing service metadata onto bookings before any cleanup
UPDATE bookings b
SET
    service_name_snapshot = COALESCE(b.service_name_snapshot, s.name),
    service_duration_snapshot = COALESCE(b.service_duration_snapshot, s.duration),
    service_price_snapshot = COALESCE(b.service_price_snapshot, s.price)
FROM services s
WHERE b.service_id = s.id;

-- Allow service_id to become NULL on historical bookings if a service is deleted
ALTER TABLE bookings ALTER COLUMN service_id DROP NOT NULL;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'bookings_service_id_fkey'
          AND table_name = 'bookings'
    ) THEN
        ALTER TABLE bookings DROP CONSTRAINT bookings_service_id_fkey;
    END IF;
END $$;

ALTER TABLE bookings
    ADD CONSTRAINT bookings_service_id_fkey
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL;

-- 3. Remove "Aromatherapy Stress Relief Massage" completely from services
-- Historical bookings referencing it keep their snapshot columns intact with service_id = NULL
DELETE FROM services
WHERE LOWER(name) LIKE '%aromatherapy stress relief massage%';
