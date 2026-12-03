const db = require('../config/db');
const { generateBookingReference } = require('../utils/referenceGenerator');
const {
  addMinutesToTime,
  getDayOfWeek,
  isDateInPast,
  isDateTimeInPast,
  normalizeDate,
  formatTime12Hour,
} = require('../utils/dateUtils');

const BookingModel = {
  /**
   * Create a new booking with ACID transaction and row/advisory locking
   */
  async createBooking({
    customer_name,
    customer_email,
    customer_phone,
    service_id,
    provider_id,
    appointment_date,
    start_time,
    notes = '',
    user_id = null,
  }) {
    const cleanDate = normalizeDate(appointment_date);

    // 1. Business Rule: Cannot book past dates
    if (isDateInPast(cleanDate)) {
      const err = new Error('Appointments cannot be scheduled for past dates.');
      err.status = 400;
      throw err;
    }

    // 2. Business Rule: Cannot book past time on current date
    if (isDateTimeInPast(cleanDate, start_time)) {
      const err = new Error('The selected appointment time has already passed.');
      err.status = 400;
      throw err;
    }

    // Run within a PostgreSQL transaction with database-level isolation
    return await db.withTransaction(async (client) => {
      // 3. Prevent concurrency races: Acquire transactional advisory lock for provider + date
      // This serializes concurrent booking attempts for the same provider on the same date
      const lockKey = `booking_${provider_id}_${cleanDate}`;
      await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [lockKey]);

      // 4. Verify Service
      const serviceRes = await client.query(
        'SELECT id, name, duration, price, is_active FROM services WHERE id = $1',
        [service_id]
      );
      if (serviceRes.rowCount === 0 || !serviceRes.rows[0].is_active) {
        const err = new Error('Selected service not found or is currently inactive.');
        err.status = 404;
        throw err;
      }
      const service = serviceRes.rows[0];

      // 5. Verify Provider
      const providerRes = await client.query(
        'SELECT id, name, email, specialization, is_active FROM providers WHERE id = $1',
        [provider_id]
      );
      if (providerRes.rowCount === 0 || !providerRes.rows[0].is_active) {
        const err = new Error('Selected provider not found or is currently inactive.');
        err.status = 404;
        throw err;
      }
      const provider = providerRes.rows[0];

      // 6. Calculate end time using service duration
      const endTime = addMinutesToTime(start_time, service.duration);

      // 7. Verify within Provider's Operating Hours for that Day of Week
      const dayOfWeek = getDayOfWeek(cleanDate);
      const availRes = await client.query(
        `SELECT start_time, end_time, is_available
         FROM availability
         WHERE provider_id = $1 AND day_of_week = $2`,
        [provider_id, dayOfWeek]
      );

      if (availRes.rowCount === 0 || !availRes.rows[0].is_available) {
        const err = new Error(`${provider.name} is not available on this day of the week.`);
        err.status = 400;
        throw err;
      }

      const schedule = availRes.rows[0];
      if (start_time < schedule.start_time || endTime > schedule.end_time) {
        const err = new Error(
          `Appointment time (${start_time} - ${endTime}) falls outside provider operating hours (${schedule.start_time} - ${schedule.end_time}).`
        );
        err.status = 400;
        throw err;
      }

      // 8. CRITICAL: Check for overlapping confirmed bookings (Rule 3 & 4)
      // Condition: new_start < existing_end AND new_end > existing_start
      const conflictRes = await client.query(
        `SELECT id, booking_reference, start_time, end_time
         FROM bookings
         WHERE provider_id = $1
           AND appointment_date = $2
           AND status = 'confirmed'
           AND start_time < $4
           AND end_time > $3
         FOR UPDATE`,
        [provider_id, cleanDate, start_time, endTime]
      );

      if (conflictRes.rowCount > 0) {
        const conflict = conflictRes.rows[0];
        const err = new Error(
          `The selected time slot (${formatTime12Hour(start_time)} - ${formatTime12Hour(endTime)}) is no longer available. Please select another slot.`
        );
        err.status = 409; // Conflict
        err.details = {
          conflictingBookingId: conflict.id,
          reference: conflict.booking_reference,
        };
        throw err;
      }

      // 9. Generate unique booking reference
      let bookingReference = generateBookingReference();
      let existsRef = await client.query('SELECT 1 FROM bookings WHERE booking_reference = $1', [bookingReference]);
      while (existsRef.rowCount > 0) {
        bookingReference = generateBookingReference();
        existsRef = await client.query('SELECT 1 FROM bookings WHERE booking_reference = $1', [bookingReference]);
      }

      // Resolve user_id if authenticated or matching a registered customer email
      let resolvedUserId = user_id || null;
      if (!resolvedUserId) {
        const matchedUser = await client.query(
          `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
          [customer_email.trim()]
        );
        if (matchedUser.rowCount > 0) {
          resolvedUserId = matchedUser.rows[0].id;
        }
      }

      // 10. Insert Booking (also store service metadata snapshots for historical integrity)
      const insertRes = await client.query(
        `INSERT INTO bookings (
           booking_reference,
           customer_name,
           customer_email,
           customer_phone,
           service_id,
           service_name_snapshot,
           service_duration_snapshot,
           service_price_snapshot,
           provider_id,
           user_id,
           appointment_date,
           start_time,
           end_time,
           status,
           notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'confirmed', $14)
         RETURNING *`,
        [
          bookingReference,
          customer_name.trim(),
          customer_email.trim().toLowerCase(),
          customer_phone.trim(),
          service_id,
          service.name,
          service.duration,
          service.price,
          provider_id,
          resolvedUserId,
          cleanDate,
          start_time,
          endTime,
          notes || '',
        ]
      );

      const newBooking = insertRes.rows[0];

      // Return enriched booking object
      return {
        ...newBooking,
        service_name: service.name,
        service_duration: service.duration,
        service_price: service.price,
        provider_name: provider.name,
        provider_specialization: provider.specialization,
        formatted_date: cleanDate,
        formatted_start_time: formatTime12Hour(start_time),
        formatted_end_time: formatTime12Hour(endTime),
      };
    });
  },

  /**
   * Get all bookings with flexible filters
   */
  async getAll({
    customer_email,
    user_id,
    booking_reference,
    status,
    date,
    provider_id,
    limit = 100,
    offset = 0,
  } = {}) {
    let sql = `
      SELECT
        b.*,
        COALESCE(s.name, b.service_name_snapshot, 'Archived Service') AS service_name,
        COALESCE(s.duration, b.service_duration_snapshot, 30) AS service_duration,
        COALESCE(s.price, b.service_price_snapshot, 0) AS service_price,
        COALESCE(s.category, 'General') AS service_category,
        p.name AS provider_name,
        p.specialization AS provider_specialization,
        p.email AS provider_email
      FROM bookings b
      LEFT JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    if (user_id && customer_email) {
      sql += ` AND (b.user_id = $${idx++} OR LOWER(b.customer_email) = LOWER($${idx++}))`;
      params.push(user_id, customer_email.trim());
    } else if (customer_email) {
      sql += ` AND LOWER(b.customer_email) = LOWER($${idx++})`;
      params.push(customer_email.trim());
    } else if (user_id) {
      sql += ` AND b.user_id = $${idx++}`;
      params.push(user_id);
    }

    if (booking_reference) {
      sql += ` AND UPPER(b.booking_reference) = UPPER($${idx++})`;
      params.push(booking_reference.trim());
    }

    if (status) {
      sql += ` AND b.status = $${idx++}`;
      params.push(status);
    }

    if (date) {
      sql += ` AND b.appointment_date = $${idx++}`;
      params.push(normalizeDate(date));
    }

    if (provider_id) {
      sql += ` AND b.provider_id = $${idx++}`;
      params.push(provider_id);
    }

    sql += ` ORDER BY b.appointment_date DESC, b.start_time DESC LIMIT $${idx++} OFFSET $${idx++}`;
    params.push(limit, offset);

    const res = await db.query(sql, params);
    return res.rows.map((b) => ({
      ...b,
      formatted_start_time: formatTime12Hour(b.start_time),
      formatted_end_time: formatTime12Hour(b.end_time),
    }));
  },

  /**
   * Get single booking by ID
   */
  async getById(id) {
    if (!id || isNaN(parseInt(id, 10))) return null;
    const sql = `
      SELECT
        b.*,
        COALESCE(s.name, b.service_name_snapshot, 'Archived Service') AS service_name,
        COALESCE(s.duration, b.service_duration_snapshot, 30) AS service_duration,
        COALESCE(s.price, b.service_price_snapshot, 0) AS service_price,
        p.name AS provider_name,
        p.specialization AS provider_specialization,
        p.email AS provider_email
      FROM bookings b
      LEFT JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      WHERE b.id = $1
    `;
    const res = await db.query(sql, [parseInt(id, 10)]);
    if (!res.rows[0]) return null;
    const b = res.rows[0];
    return {
      ...b,
      formatted_start_time: formatTime12Hour(b.start_time),
      formatted_end_time: formatTime12Hour(b.end_time),
    };
  },

  /**
   * Get single booking by Reference
   */
  async getByReference(reference) {
    const sql = `
      SELECT
        b.*,
        COALESCE(s.name, b.service_name_snapshot, 'Archived Service') AS service_name,
        COALESCE(s.duration, b.service_duration_snapshot, 30) AS service_duration,
        COALESCE(s.price, b.service_price_snapshot, 0) AS service_price,
        p.name AS provider_name,
        p.specialization AS provider_specialization,
        p.email AS provider_email
      FROM bookings b
      LEFT JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      WHERE UPPER(b.booking_reference) = UPPER($1)
    `;
    const res = await db.query(sql, [reference.trim()]);
    if (!res.rows[0]) return null;
    const b = res.rows[0];
    return {
      ...b,
      formatted_start_time: formatTime12Hour(b.start_time),
      formatted_end_time: formatTime12Hour(b.end_time),
    };
  },

  /**
   * Cancel an appointment
   */
  async cancelBooking(id, cancellationReason = '') {
    const existing = await this.getById(id);
    if (!existing) {
      const err = new Error('Booking not found.');
      err.status = 404;
      throw err;
    }

    if (existing.status === 'cancelled') {
      const err = new Error('This booking is already cancelled.');
      err.status = 400;
      throw err;
    }

    const noteAppend = cancellationReason ? ` | Cancelled: ${cancellationReason}` : ' | Cancelled by user';

    const res = await db.query(
      `UPDATE bookings
       SET status = 'cancelled',
           notes = CONCAT(COALESCE(notes, ''), $1::text),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [noteAppend, id]
    );

    const updated = res.rows[0];
    return {
      ...updated,
      service_name: existing.service_name,
      provider_name: existing.provider_name,
      formatted_start_time: formatTime12Hour(updated.start_time),
      formatted_end_time: formatTime12Hour(updated.end_time),
    };
  },

  /**
   * Update booking status (e.g. 'completed', 'confirmed')
   */
  async updateStatus(id, status) {
    const validStatuses = ['confirmed', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      const err = new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
      err.status = 400;
      throw err;
    }

    const res = await db.query(
      `UPDATE bookings
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );
    return res.rows[0] || null;
  },

  /**
   * Dashboard statistics
   */
  async getDashboardStats() {
    const statsRes = await db.query(`
      SELECT
        COUNT(*) AS total_bookings,
        COUNT(*) FILTER (WHERE status = 'confirmed') AS confirmed_bookings,
        COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_bookings,
        COUNT(*) FILTER (WHERE status = 'completed') AS completed_bookings,
        COUNT(*) FILTER (WHERE appointment_date >= CURRENT_DATE AND status = 'confirmed') AS upcoming_bookings,
        COUNT(*) FILTER (WHERE appointment_date = CURRENT_DATE AND status = 'confirmed') AS today_bookings
      FROM bookings
    `);

    const servicesCount = await db.query(`SELECT COUNT(*) FROM services WHERE is_active = true`);
    const providersCount = await db.query(`SELECT COUNT(*) FROM providers WHERE is_active = true`);
    const customersCount = await db.query(`SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER'`);

    const upcomingBookingsRes = await db.query(`
      SELECT
        b.*,
        COALESCE(s.name, b.service_name_snapshot, 'Archived Service') AS service_name,
        COALESCE(s.duration, b.service_duration_snapshot, 30) AS service_duration,
        COALESCE(s.price, b.service_price_snapshot, 0) AS service_price,
        p.name AS provider_name
      FROM bookings b
      LEFT JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      WHERE b.appointment_date >= CURRENT_DATE AND b.status = 'confirmed'
      ORDER BY b.appointment_date ASC, b.start_time ASC
      LIMIT 5
    `);

    return {
      total_bookings: parseInt(statsRes.rows[0].total_bookings, 10),
      confirmed_bookings: parseInt(statsRes.rows[0].confirmed_bookings, 10),
      cancelled_bookings: parseInt(statsRes.rows[0].cancelled_bookings, 10),
      completed_bookings: parseInt(statsRes.rows[0].completed_bookings, 10),
      upcoming_bookings: parseInt(statsRes.rows[0].upcoming_bookings, 10),
      today_bookings: parseInt(statsRes.rows[0].today_bookings, 10),
      available_services: parseInt(servicesCount.rows[0].count, 10),
      active_providers: parseInt(providersCount.rows[0].count, 10),
      total_customers: parseInt(customersCount.rows[0].count, 10),
      recent_upcoming: upcomingBookingsRes.rows.map((b) => ({
        ...b,
        formatted_start_time: formatTime12Hour(b.start_time),
        formatted_end_time: formatTime12Hour(b.end_time),
      })),
    };
  },
};

module.exports = BookingModel;
