const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

function getFutureWeekday(daysAhead = 14) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

describe('Separate Admin & Customer Login + RBAC + Service Cleanup Tests', () => {
  const customerAEmail = `rbac.custA.${Date.now()}@example.com`;
  const customerBEmail = `rbac.custB.${Date.now()}@example.com`;
  const customerPassword = 'CustomerPass@123';
  const updatedPassword = 'NewCustomerPass@456';
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@appointment.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const demoCustomerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@appointment.com';
  const demoCustomerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@123';
  const dottedEmail = `dotted.user.${Date.now()}@gmail.com`;
  const createdAdminEmail = `extra.admin.${Date.now()}@appointment.com`;

  let customerAToken;
  let customerBToken;
  let adminToken;
  let customerBBookingId;
  let customerABookingId;
  const futureDate = getFutureWeekday(14);

  afterAll(async () => {
    await db.query('DELETE FROM bookings WHERE customer_email IN ($1, $2)', [
      customerAEmail.toLowerCase(),
      customerBEmail.toLowerCase(),
    ]);
    await db.query('DELETE FROM users WHERE email IN ($1, $2, $3, $4)', [
      customerAEmail.toLowerCase(),
      customerBEmail.toLowerCase(),
      dottedEmail.toLowerCase(),
      createdAdminEmail.toLowerCase(),
    ]);
    await db.pool.end();
  });

  test('1. Unauthenticated users cannot access protected Admin, Customer, or Auth APIs (401)', async () => {
    await request(app).get('/api/auth/me').expect(401);
    await request(app).get('/api/admin/dashboard').expect(401);
    await request(app).get('/api/admin/customers').expect(401);
    await request(app).get('/api/admin/appointments').expect(401);
    await request(app).post('/api/admin/services').send({ name: 'X', duration: 30, price: 20 }).expect(401);
    await request(app).get('/api/customer/profile').expect(401);
    await request(app).get('/api/customer/appointments').expect(401);
    await request(app).get('/api/dashboard/stats').expect(401);
    await request(app).get('/api/bookings/my').expect(401);
  });

  test('2. Customer registration hashes password and prevents role escalation', async () => {
    const resA = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Customer Alpha',
        email: customerAEmail,
        phone: '+1 555-321-1000',
        password: customerPassword,
        role: 'ADMIN', // Attempted escalation must be ignored
      })
      .expect(201);

    expect(resA.body.data.user.role).toBe('CUSTOMER');
    expect(resA.body.data.user.password_hash).toBeUndefined();

    const dbUser = await db.query('SELECT role, password_hash FROM users WHERE email = $1', [
      customerAEmail.toLowerCase(),
    ]);
    expect(dbUser.rows[0].role).toBe('CUSTOMER');
    expect(dbUser.rows[0].password_hash).not.toBe(customerPassword);
    expect(dbUser.rows[0].password_hash.startsWith('$2')).toBe(true);

    // Register Customer B as well for cross-customer isolation tests
    const resB = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Customer Beta',
        email: customerBEmail,
        phone: '+1 555-321-2000',
        password: customerPassword,
      })
      .expect(201);
    customerBToken = resB.body.data.token;
  });

  test('3. Admin can log in through Admin Login and access Admin Dashboard & Customers', async () => {
    const res = await request(app)
      .post('/api/auth/admin/login')
      .send({ email: adminEmail, password: adminPassword })
      .expect(200);

    adminToken = res.body.data.token;
    expect(res.body.data.user.role).toBe('ADMIN');

    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(dashRes.body.data).toHaveProperty('total_bookings');
    expect(dashRes.body.data).toHaveProperty('total_customers');

    const custListRes = await request(app)
      .get('/api/admin/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(custListRes.body.data.some((c) => c.email === customerAEmail.toLowerCase())).toBe(true);
    expect(custListRes.body.data.every((c) => c.password_hash === undefined)).toBe(true);

    // Admin is also not treated as a customer on customer-only endpoints (403)
    await request(app)
      .get('/api/customer/profile')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);
  });

  test('4. Customer can log in through Customer Login and access Customer Dashboard', async () => {
    const res = await request(app)
      .post('/api/auth/customer/login')
      .send({ email: customerAEmail, password: customerPassword })
      .expect(200);

    customerAToken = res.body.data.token;
    expect(res.body.data.user.role).toBe('CUSTOMER');

    const profileRes = await request(app)
      .get('/api/customer/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
    expect(profileRes.body.data.user.email).toBe(customerAEmail.toLowerCase());
  });

  test('5. Portal separation: Customer blocked from Admin Login, Admin blocked from Customer Login (403)', async () => {
    const custOnAdmin = await request(app)
      .post('/api/auth/admin/login')
      .send({ email: customerAEmail, password: customerPassword })
      .expect(403);
    expect(custOnAdmin.body.success).toBe(false);

    const adminOnCust = await request(app)
      .post('/api/auth/customer/login')
      .send({ email: adminEmail, password: adminPassword })
      .expect(403);
    expect(adminOnCust.body.success).toBe(false);
  });

  test('6. Customer cannot access Admin Dashboard or Admin APIs (403)', async () => {
    await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(403);

    await request(app)
      .get('/api/admin/customers')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(403);

    await request(app)
      .get('/api/admin/appointments')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(403);

    await request(app)
      .post('/api/admin/services')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ name: 'Unauthorized', duration: 30, price: 25 })
      .expect(403);
  });

  test('7. Customer cannot modify their role via profile update', async () => {
    const res = await request(app)
      .put('/api/customer/profile')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        name: 'Customer Alpha Updated',
        phone: '+1 555-321-9999',
        role: 'ADMIN', // Must be ignored
      })
      .expect(200);

    expect(res.body.data.user.name).toBe('Customer Alpha Updated');
    expect(res.body.data.user.role).toBe('CUSTOMER');
  });

  test('8. Customer booking isolation: Customer A cannot view or cancel Customer B appointments', async () => {
    // Customer B creates an appointment
    const createB = await request(app)
      .post('/api/customer/appointments')
      .set('Authorization', `Bearer ${customerBToken}`)
      .send({
        customer_name: 'Customer Beta',
        customer_email: customerBEmail,
        customer_phone: '+1 555-321-2000',
        service_id: 1,
        provider_id: 1,
        appointment_date: futureDate,
        start_time: '13:00:00',
      })
      .expect(201);
    customerBBookingId = createB.body.data.id;

    // Customer A creates an appointment
    const createA = await request(app)
      .post('/api/customer/appointments')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        customer_name: 'Customer Alpha',
        customer_email: customerAEmail,
        customer_phone: '+1 555-321-1000',
        service_id: 1,
        provider_id: 1,
        appointment_date: futureDate,
        start_time: '14:00:00',
      })
      .expect(201);
    customerABookingId = createA.body.data.id;

    // Customer A queries /api/customer/appointments -> only sees Customer A's booking
    const listA = await request(app)
      .get('/api/customer/appointments')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
    expect(listA.body.data.every((b) => b.customer_email === customerAEmail.toLowerCase())).toBe(true);
    expect(listA.body.data.some((b) => b.id === customerBBookingId)).toBe(false);

    // Customer A tries /api/bookings?customer_email=CustomerB -> still scoped strictly to Customer A
    const sneakList = await request(app)
      .get(`/api/bookings?customer_email=${encodeURIComponent(customerBEmail)}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
    expect(sneakList.body.data.some((b) => b.id === customerBBookingId)).toBe(false);

    // Customer A tries to inspect or cancel Customer B's booking directly -> 403 Forbidden
    await request(app)
      .get(`/api/bookings/${customerBBookingId}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(403);

    await request(app)
      .patch(`/api/customer/appointments/${customerBBookingId}/cancel`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ reason: 'Unauthorized cancel attempt' })
      .expect(403);

    // Customer A CAN cancel their own booking and reopen the slot
    await request(app)
      .patch(`/api/customer/appointments/${customerABookingId}/cancel`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ reason: 'Self cancel' })
      .expect(200);
  });

  test('9. Logout invalidates the JWT on the server so it cannot be reused', async () => {
    const loginRes = await request(app)
      .post('/api/auth/customer/login')
      .send({ email: customerAEmail, password: customerPassword })
      .expect(200);
    const ephemeralToken = loginRes.body.data.token;

    // Works before logout
    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${ephemeralToken}`)
      .expect(200);

    // Logout revokes token jti
    await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${ephemeralToken}`)
      .expect(200);

    // Same token must now be rejected with 401
    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${ephemeralToken}`)
      .expect(401);

    await request(app)
      .get('/api/customer/appointments')
      .set('Authorization', `Bearer ${ephemeralToken}`)
      .expect(401);
  });

  test('10. Forgot & Reset Password workflow + Aromatherapy Stress Relief Massage removal check', async () => {
    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: customerAEmail })
      .expect(200);
    expect(forgotRes.body.demo_reset_token).toBeDefined();

    await request(app)
      .post('/api/auth/reset-password')
      .send({ token: forgotRes.body.demo_reset_token, password: updatedPassword })
      .expect(200);

    await request(app)
      .post('/api/auth/customer/login')
      .send({ email: customerAEmail, password: updatedPassword })
      .expect(200);

    // Verify removed service never appears
    const srvRes = await request(app).get('/api/services?active_only=false').expect(200);
    expect(
      srvRes.body.data.some((s) => s.name.toLowerCase().includes('aromatherapy stress relief massage'))
    ).toBe(false);
  });

  test('11. Demo customer credentials, duplicate registration block, dotted Gmail preservation, and protected admin creation', async () => {
    // Demo customer login works
    const demoCustRes = await request(app)
      .post('/api/auth/customer/login')
      .send({ email: demoCustomerEmail, password: demoCustomerPassword })
      .expect(200);
    expect(demoCustRes.body.data.user.role).toBe('CUSTOMER');

    // Incorrect password & unknown email rejected
    await request(app)
      .post('/api/auth/customer/login')
      .send({ email: demoCustomerEmail, password: 'WrongPassword!' })
      .expect(401);

    await request(app)
      .post('/api/auth/admin/login')
      .send({ email: 'unknown.admin@appointment.com', password: adminPassword })
      .expect(401);

    // Duplicate email registration prevented (409)
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Duplicate', email: demoCustomerEmail, password: 'Password@123' })
      .expect(409);

    // Dotted Gmail address preserved identically across register & login
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dotted Gmail', email: dottedEmail, password: customerPassword })
      .expect(201);

    const dottedLogin = await request(app)
      .post('/api/auth/customer/login')
      .send({ email: dottedEmail, password: customerPassword })
      .expect(200);
    expect(dottedLogin.body.data.user.email).toBe(dottedEmail.toLowerCase());

    // Customer cannot create an admin account (403)
    await request(app)
      .post('/api/admin/admins')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ name: 'Rogue Admin', email: createdAdminEmail, password: 'AdminPass@123' })
      .expect(403);

    // Existing Admin CAN create an additional admin account (201) and new admin can log in
    const newAdmRes = await request(app)
      .post('/api/admin/admins')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Secondary Admin', email: createdAdminEmail, password: 'AdminPass@123' })
      .expect(201);
    expect(newAdmRes.body.data.user.role).toBe('ADMIN');

    await request(app)
      .post('/api/auth/admin/login')
      .send({ email: createdAdminEmail, password: 'AdminPass@123' })
      .expect(200);
  });
});
