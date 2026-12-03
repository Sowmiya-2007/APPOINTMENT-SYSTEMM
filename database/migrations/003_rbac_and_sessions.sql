-- Migration: 003_rbac_and_sessions.sql
-- Description: Standardize ADMIN/CUSTOMER roles, link bookings to users, and add revoked_tokens for secure logout

-- 1. Normalize existing role values to uppercase ADMIN / CUSTOMER
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'users_role_check'
          AND table_name = 'users'
    ) THEN
        ALTER TABLE users DROP CONSTRAINT users_role_check;
    END IF;
END $$;

UPDATE users SET role = UPPER(role) WHERE role IS NOT NULL;

ALTER TABLE users
    ALTER COLUMN role SET DEFAULT 'CUSTOMER',
    ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'CUSTOMER'));

-- 2. Link bookings to users via optional foreign key (preserving guest/seed bookings and avoiding data duplication)
ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS user_id INT REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);

-- Backfill user_id for any existing bookings whose email matches a registered user
UPDATE bookings b
SET user_id = u.id
FROM users u
WHERE b.user_id IS NULL
  AND LOWER(b.customer_email) = LOWER(u.email);

-- 3. Revoked tokens table to support server-side session/JWT invalidation on logout
CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti VARCHAR(100) PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_revoked_tokens_expires ON revoked_tokens(expires_at);
