const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

// Helper to get future date in YYYY-MM-DD
function getFutureDate(daysAhead = 7) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  // Ensure it lands on Monday (1) through Friday (5)
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

describe('Appointment Booking System - Business Rules & Integrity Tests', () => {
  let testDate;
  let createdBookingId;
  let createdBookingRef;

  beforeAll(async () => {
    testDate = getFutureDate(10);
    // Clean any leftover test bookings for provider 1 on testDate
    await db.query(
      `DELETE FROM bookings WHERE provider_id = 1 AND appointment_date = $1`,
      [testDate]
    );
  });

  afterAll(async () => {
    // Clean up test bookings
    if (testDate) {
      await db.query(
        `DELETE FROM bookings WHERE provider_id = 1 AND appointment_date = $1`,
        [testDate]
      );
    }
    await db.pool.end();
  });

  // Scenario 1: Successfully create an appointment
  test('1. Successfully create an appointment with valid details', async () => {
    const payload = {
      customer_name: 'John Doe',
      customer_email: 'john.doe@test.com',
      customer_phone: '+1 555-444-5555',
      service_id: 1, // Haircut (30 min)
      provider_id: 1, // Sophia Martinez
      appointment_date: testDate,
      start_time: '10:00:00',
      notes: 'Test haircut booking',
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(payload)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data).toHaveProperty('booking_reference');
    expect(res.body.data.customer_name).toBe('John Doe');
    expect(res.body.data.customer_email).toBe('john.doe@test.com');
    expect(res.body.data.start_time).toMatch(/^10:00/);
    expect(res.body.data.end_time).toMatch(/^10:30/); // 30 min duration added!
    expect(res.body.data.status).toBe('confirmed');

    createdBookingId = res.body.data.id;
    createdBookingRef = res.body.data.booking_reference;
  });

  // Scenario 2: Prevent booking an already occupied time slot
  test('2. Prevent booking an exactly occupied time slot (Double Booking Conflict)', async () => {
    const payload = {
      customer_name: 'Jane Smith',
      customer_email: 'jane.smith@test.com',
      customer_phone: '+1 555-666-7777',
      service_id: 1, // Haircut (30 min)
      provider_id: 1, // Sophia Martinez
      appointment_date: testDate,
      start_time: '10:00:00', // EXACT SAME SLOT AS SCENARIO 1
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(payload)
      .expect(409); // Conflict

    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('is no longer available');
  });

  // Scenario 3: Prevent booking in the past
  test('3. Prevent booking for past dates', async () => {
    const payload = {
      customer_name: 'Time Traveler',
      customer_email: 'traveler@test.com',
      customer_phone: '+1 555-111-2222',
      service_id: 1,
      provider_id: 1,
      appointment_date: '2020-01-01', // Date in the past
      start_time: '10:00:00',
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(payload)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('past dates');
  });

  // Scenario 4: Prevent overlapping appointments
  test('4. Prevent overlapping appointments (e.g. 60 min service starting at 09:45 or 10:15)', async () => {
    // Existing is 10:00 - 10:30.
    // Trying to book 60-min service (service_id 2 Hair Spa) from 09:45 to 10:45
    // Overlaps from 10:00 to 10:30!
    const payload = {
      customer_name: 'Bob Overlap',
      customer_email: 'bob.overlap@test.com',
      customer_phone: '+1 555-888-9999',
      service_id: 2, // Hair Spa (60 min)
      provider_id: 1,
      appointment_date: testDate,
      start_time: '09:45:00',
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(payload)
      .expect(409);

    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('is no longer available');
  });

  // Scenario 5: Successfully cancel an appointment
  test('5. Successfully cancel an appointment', async () => {
    const res = await request(app)
      .patch(`/api/bookings/${createdBookingId}/cancel`)
      .send({ reason: 'Customer requested schedule change' })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdBookingId);
    expect(res.body.data.status).toBe('cancelled');

    // Confirm in DB
    const dbCheck = await db.query('SELECT status FROM bookings WHERE id = $1', [createdBookingId]);
    expect(dbCheck.rows[0].status).toBe('cancelled');
  });

  // Scenario 6: Make the cancelled slot available again
  test('6. Make the cancelled slot available again for booking', async () => {
    // 10:00:00 slot was previously occupied and cancelled.
    // Booking it now must succeed!
    const payload = {
      customer_name: 'New Client',
      customer_email: 'new.client@test.com',
      customer_phone: '+1 555-333-2222',
      service_id: 1,
      provider_id: 1,
      appointment_date: testDate,
      start_time: '10:00:00',
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(payload)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('confirmed');
    expect(res.body.data.start_time).toMatch(/^10:00/);
  });

  // Scenario 7: Verify that bookings persist in PostgreSQL
  test('7. Verify that bookings persist directly in the PostgreSQL database', async () => {
    const res = await request(app)
      .get(`/api/bookings?date=${testDate}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);

    const found = res.body.data.find((b) => b.customer_email === 'new.client@test.com');
    expect(found).toBeDefined();
    expect(found.status).toBe('confirmed');
  });

  // Scenario 8: Validate missing and incorrect customer details
  test('8. Validate missing and malformed customer details', async () => {
    const invalidPayload = {
      customer_name: '', // Empty name
      customer_email: 'not-an-email', // Malformed email
      customer_phone: '123', // Invalid phone
      service_id: 999999, // Non-existent service
      provider_id: 1,
      appointment_date: testDate,
      start_time: '14:00:00',
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(invalidPayload)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.some((e) => e.field === 'customer_name')).toBe(true);
    expect(res.body.errors.some((e) => e.field === 'customer_email')).toBe(true);
    expect(res.body.errors.some((e) => e.field === 'customer_phone')).toBe(true);
  });
});
