const path = require('path');
const backendNodeModules = path.resolve(__dirname, '../backend/node_modules');
const dotenv = require(path.join(backendNodeModules, 'dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const fs = require('fs');
const { Client } = require(path.join(backendNodeModules, 'pg'));
const bcrypt = require(path.join(backendNodeModules, 'bcryptjs'));
const { start: startPg, isPortOpen } = require('./db-runner');

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = parseInt(process.env.DB_PORT || '5433', 10);
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'appointment_booking_db';

async function seedDefaultUsers(appClient) {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@appointment.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@appointment.com';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@123';

  const demoUsers = [
    {
      name: 'Studio Administrator',
      email: adminEmail,
      phone: '+1 (555) 234-2665',
      password: adminPassword,
      role: 'ADMIN',
    },
    {
      name: 'Demo Customer',
      email: customerEmail,
      phone: '+1 (555) 234-5678',
      password: customerPassword,
      role: 'CUSTOMER',
    },
    {
      name: 'Alex Morgan',
      email: 'alex.morgan@example.com',
      phone: '+1 (555) 234-5678',
      password: customerPassword,
      role: 'CUSTOMER',
    },
    {
      name: 'Jordan Reed',
      email: 'jordan.reed@example.com',
      phone: '+1 (555) 345-6789',
      password: customerPassword,
      role: 'CUSTOMER',
    },
  ];

  for (const user of demoUsers) {
    const normalizedEmail = user.email.trim().toLowerCase();
    const existing = await appClient.query(
      `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [normalizedEmail]
    );
    if (existing.rowCount === 0) {
      const hash = await bcrypt.hash(user.password, 10);
      await appClient.query(
        `INSERT INTO users (name, email, phone, password_hash, role, is_active)
         VALUES ($1, $2, $3, $4, $5, true)
         ON CONFLICT (email) DO NOTHING`,
        [user.name, normalizedEmail, user.phone, hash, user.role]
      );
      console.log(`Created ${user.role} account: ${normalizedEmail}`);
    } else {
      console.log(`Account already exists (skipped): ${normalizedEmail}`);
    }
  }
}

async function setup() {
  console.log('====================================================');
  console.log('   APPOINTMENT BOOKING SYSTEM - DATABASE SETUP      ');
  console.log('====================================================');
  console.log(`Target: postgres://${DB_USER}:***@${DB_HOST}:${DB_PORT}/${DB_NAME}`);

  // 1. Ensure server is running
  const open = await isPortOpen(DB_PORT, DB_HOST);
  if (!open) {
    console.log(`Port ${DB_PORT} is not responding. Attempting to start local PostgreSQL...`);
    await startPg();
  } else {
    console.log(`PostgreSQL server is reachable on ${DB_HOST}:${DB_PORT}.`);
  }

  // 2. Connect to maintenance database ('postgres')
  const rootClient = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await rootClient.connect();
    console.log('Connected to maintenance database.');

    const checkRes = await rootClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [DB_NAME]
    );

    if (checkRes.rowCount === 0) {
      console.log(`Database "${DB_NAME}" does not exist. Creating...`);
      await rootClient.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`Database "${DB_NAME}" created successfully.`);
    } else {
      console.log(`Database "${DB_NAME}" already exists.`);
    }
  } catch (err) {
    console.error('Error connecting to root postgres db:', err.message);
    throw err;
  } finally {
    await rootClient.end();
  }

  // 3. Connect to the application database
  const appClient = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  });

  try {
    await appClient.connect();
    console.log(`Connected to target database "${DB_NAME}".`);

    // 4. Run all SQL migrations in sorted order
    const migrationsDir = path.resolve(__dirname, 'migrations');
    if (fs.existsSync(migrationsDir)) {
      const migrationFiles = fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.sql'))
        .sort();

      for (const file of migrationFiles) {
        console.log(`Running migration: ${file}...`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        await appClient.query(sql);
        console.log(`Migration ${file} completed successfully.`);
      }
    }

    // 5. Run all SQL seeds in sorted order
    const seedDir = path.resolve(__dirname, 'seed');
    if (fs.existsSync(seedDir)) {
      const seedFiles = fs
        .readdirSync(seedDir)
        .filter((f) => f.endsWith('.sql'))
        .sort();

      for (const file of seedFiles) {
        console.log(`Running seed data: ${file}...`);
        const seedSql = fs.readFileSync(path.join(seedDir, file), 'utf8');
        await appClient.query(seedSql);
        console.log(`Seed ${file} inserted successfully.`);
      }
    }

    // 6. Seed default user accounts with bcrypt password hashes
    console.log('Seeding hashed user accounts...');
    await seedDefaultUsers(appClient);

    // Verify row counts
    const servicesCount = await appClient.query('SELECT COUNT(*) FROM services');
    const providersCount = await appClient.query('SELECT COUNT(*) FROM providers');
    const availabilityCount = await appClient.query('SELECT COUNT(*) FROM availability');
    const bookingsCount = await appClient.query('SELECT COUNT(*) FROM bookings');
    const usersCount = await appClient.query('SELECT COUNT(*) FROM users');

    console.log('----------------------------------------------------');
    console.log('DATABASE INITIALIZATION SUMMARY:');
    console.log(`- Services in DB:     ${servicesCount.rows[0].count}`);
    console.log(`- Providers in DB:    ${providersCount.rows[0].count}`);
    console.log(`- Availability rows:  ${availabilityCount.rows[0].count}`);
    console.log(`- Bookings in DB:     ${bookingsCount.rows[0].count}`);
    console.log(`- Users in DB:        ${usersCount.rows[0].count}`);
    console.log('----------------------------------------------------');
    console.log('Database setup successfully completed!');
  } catch (err) {
    console.error('Database setup failed:', err);
    process.exit(1);
  } finally {
    await appClient.end();
  }
}

if (require.main === module) {
  setup().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = setup;
