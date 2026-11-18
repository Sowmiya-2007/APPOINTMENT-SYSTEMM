const db = require('../config/db');

const ProviderModel = {
  async getAll({ activeOnly = false } = {}) {
    let sql = 'SELECT * FROM providers';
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
    const res = await db.query('SELECT * FROM providers WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  async create({ name, specialization, email, phone, avatar_url, rating = 4.9, is_active = true }) {
    const res = await db.query(
      `INSERT INTO providers (name, specialization, email, phone, avatar_url, rating, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, specialization, email, phone, avatar_url || null, rating, is_active]
    );
    return res.rows[0];
  },

  async update(id, { name, specialization, email, phone, avatar_url, rating, is_active }) {
    const res = await db.query(
      `UPDATE providers
       SET name = COALESCE($1, name),
           specialization = COALESCE($2, specialization),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           avatar_url = COALESCE($5, avatar_url),
           rating = COALESCE($6, rating),
           is_active = COALESCE($7, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [name, specialization, email, phone, avatar_url, rating, is_active, id]
    );
    return res.rows[0] || null;
  },

  async delete(id) {
    const check = await db.query('SELECT COUNT(*) FROM bookings WHERE provider_id = $1', [id]);
    if (parseInt(check.rows[0].count, 10) > 0) {
      const res = await db.query(
        'UPDATE providers SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
        [id]
      );
      return { deleted: false, deactivated: true, provider: res.rows[0] };
    }
    const res = await db.query('DELETE FROM providers WHERE id = $1 RETURNING *', [id]);
    return { deleted: true, provider: res.rows[0] };
  }
};

module.exports = ProviderModel;
