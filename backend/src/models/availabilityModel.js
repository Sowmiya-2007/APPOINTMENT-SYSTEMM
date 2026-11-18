const db = require('../config/db');

const AvailabilityModel = {
  async getByProvider(providerId) {
    const res = await db.query(
      `SELECT * FROM availability
       WHERE provider_id = $1
       ORDER BY day_of_week ASC`,
      [providerId]
    );
    return res.rows;
  },

  async getByProviderAndDay(providerId, dayOfWeek) {
    const res = await db.query(
      `SELECT * FROM availability
       WHERE provider_id = $1 AND day_of_week = $2`,
      [providerId, dayOfWeek]
    );
    return res.rows[0] || null;
  },

  async upsert(providerId, dayOfWeek, { startTime, endTime, isAvailable = true }) {
    const res = await db.query(
      `INSERT INTO availability (provider_id, day_of_week, start_time, end_time, is_available)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (provider_id, day_of_week)
       DO UPDATE SET
         start_time = EXCLUDED.start_time,
         end_time = EXCLUDED.end_time,
         is_available = EXCLUDED.is_available
       RETURNING *`,
      [providerId, dayOfWeek, startTime, endTime, isAvailable]
    );
    return res.rows[0];
  },

  async getAll() {
    const res = await db.query(
      `SELECT a.*, p.name AS provider_name
       FROM availability a
       JOIN providers p ON a.provider_id = p.id
       ORDER BY a.provider_id ASC, a.day_of_week ASC`
    );
    return res.rows;
  }
};

module.exports = AvailabilityModel;
