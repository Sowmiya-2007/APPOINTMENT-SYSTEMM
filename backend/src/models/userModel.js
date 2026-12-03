const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const SALT_ROUNDS = 10;

const sanitizeUser = (user) => {
  if (!user) return null;
  return {
    user_id: user.id,
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    is_active: user.is_active,
    created_at: user.created_at,
  };
};

const UserModel = {
  async findByEmail(email) {
    if (!email) return null;
    const res = await db.query(
      `SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email.trim()]
    );
    return res.rows[0] || null;
  },

  async findById(id) {
    if (!id) return null;
    const res = await db.query(
      `SELECT id, name, email, phone, role, is_active, created_at
       FROM users WHERE id = $1 LIMIT 1`,
      [id]
    );
    return sanitizeUser(res.rows[0]);
  },

  async create({ name, email, phone = '', password }) {
    const cleanEmail = email.trim().toLowerCase();
    const existing = await this.findByEmail(cleanEmail);
    if (existing) {
      const err = new Error('An account with this email address already exists.');
      err.status = 409;
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    // Public registration always creates CUSTOMER accounts
    const res = await db.query(
      `INSERT INTO users (name, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'CUSTOMER', true)
       RETURNING id, name, email, phone, role, is_active, created_at`,
      [name.trim(), cleanEmail, phone.trim(), passwordHash]
    );
    return sanitizeUser(res.rows[0]);
  },

  async createAdmin({ name, email, phone = '', password }) {
    const cleanEmail = email.trim().toLowerCase();
    const existing = await this.findByEmail(cleanEmail);
    if (existing) {
      const err = new Error('An account with this email address already exists.');
      err.status = 409;
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const res = await db.query(
      `INSERT INTO users (name, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'ADMIN', true)
       RETURNING id, name, email, phone, role, is_active, created_at`,
      [name.trim(), cleanEmail, phone.trim(), passwordHash]
    );
    return sanitizeUser(res.rows[0]);
  },

  async getAllAdmins() {
    const res = await db.query(`
      SELECT id AS user_id, id, name, email, phone, role, is_active, created_at
      FROM users
      WHERE role = 'ADMIN'
      ORDER BY created_at ASC
    `);
    return res.rows;
  },

  async updateProfile(userId, { name, phone }) {
    const res = await db.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, email, phone, role, is_active, created_at`,
      [name ? name.trim() : null, phone !== undefined ? phone.trim() : null, userId]
    );
    return sanitizeUser(res.rows[0]);
  },

  async getAllCustomers() {
    const res = await db.query(`
      SELECT
        u.id AS user_id,
        u.id,
        u.name,
        u.email,
        u.phone,
        u.role,
        u.is_active,
        u.created_at,
        COUNT(b.id)::INT AS total_bookings,
        COUNT(b.id) FILTER (WHERE b.status = 'confirmed')::INT AS confirmed_bookings,
        COUNT(b.id) FILTER (WHERE b.status = 'completed')::INT AS completed_bookings,
        COUNT(b.id) FILTER (WHERE b.status = 'cancelled')::INT AS cancelled_bookings,
        MAX(b.appointment_date) AS last_appointment_date
      FROM users u
      LEFT JOIN bookings b
        ON b.user_id = u.id OR LOWER(b.customer_email) = LOWER(u.email)
      WHERE u.role = 'CUSTOMER'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    return res.rows;
  },

  async verifyPassword(plainPassword, passwordHash) {
    if (!plainPassword || !passwordHash) return false;
    return bcrypt.compare(plainPassword, passwordHash);
  },

  async createPasswordResetToken(email) {
    const user = await this.findByEmail(email);
    if (!user || !user.is_active) {
      return null;
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    await db.query(
      `UPDATE users
       SET reset_token = $1,
           reset_token_expires = CURRENT_TIMESTAMP + INTERVAL '1 hour',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [hashedToken, user.id]
    );

    return {
      user: sanitizeUser(user),
      resetToken: rawToken,
    };
  },

  async resetPasswordWithToken(rawToken, newPassword) {
    const hashedToken = crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
    const res = await db.query(
      `SELECT id FROM users
       WHERE reset_token = $1
         AND reset_token_expires > CURRENT_TIMESTAMP
         AND is_active = true
       LIMIT 1`,
      [hashedToken]
    );

    if (res.rowCount === 0) {
      const err = new Error('Reset token is invalid or has expired.');
      err.status = 400;
      throw err;
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    const updated = await db.query(
      `UPDATE users
       SET password_hash = $1,
           reset_token = NULL,
           reset_token_expires = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, name, email, phone, role, is_active, created_at`,
      [passwordHash, res.rows[0].id]
    );

    return sanitizeUser(updated.rows[0]);
  },

  async revokeToken(jti, userId, expiresAt) {
    if (!jti) return;
    await db.query(
      `INSERT INTO revoked_tokens (jti, user_id, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (jti) DO NOTHING`,
      [jti, userId || null, expiresAt]
    );
  },

  async isTokenRevoked(jti) {
    if (!jti) return false;
    const res = await db.query(
      `SELECT 1 FROM revoked_tokens WHERE jti = $1 LIMIT 1`,
      [jti]
    );
    return res.rowCount > 0;
  },

  sanitizeUser,
};

module.exports = UserModel;
