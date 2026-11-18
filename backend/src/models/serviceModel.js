const db = require('../config/db');

const ServiceModel = {
  async getAll({ activeOnly = false } = {}) {
    let sql = 'SELECT * FROM services';
    const params = [];
    if (activeOnly) {
      sql += ' WHERE is_active = $1';
      params.push(true);
    }
    sql += ' ORDER BY id ASC';
    const res = await db.query(sql, params);
    return res.rows;
  },

  async getById(id) {
    const res = await db.query('SELECT * FROM services WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  async create({ name, description, duration, price, category, image_url, is_active = true }) {
    const res = await db.query(
      `INSERT INTO services (name, description, duration, price, category, image_url, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, description, duration, price, category || 'General', image_url || null, is_active]
    );
    return res.rows[0];
  },

  async update(id, { name, description, duration, price, category, image_url, is_active }) {
    const res = await db.query(
      `UPDATE services
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           duration = COALESCE($3, duration),
           price = COALESCE($4, price),
           category = COALESCE($5, category),
           image_url = COALESCE($6, image_url),
           is_active = COALESCE($7, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [name, description, duration, price, category, image_url, is_active, id]
    );
    return res.rows[0] || null;
  },

  async delete(id) {
    // Check if there are bookings referencing this service
    const check = await db.query('SELECT COUNT(*) FROM bookings WHERE service_id = $1', [id]);
    if (parseInt(check.rows[0].count, 10) > 0) {
      // Soft-delete if bookings exist to preserve foreign key integrity
      const res = await db.query(
        'UPDATE services SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
        [id]
      );
      return { deleted: false, deactivated: true, service: res.rows[0] };
    }
    const res = await db.query('DELETE FROM services WHERE id = $1 RETURNING *', [id]);
    return { deleted: true, service: res.rows[0] };
  }
};

module.exports = ServiceModel;
