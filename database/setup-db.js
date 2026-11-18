const path = require('path');
const backendNodeModules = path.resolve(__dirname, '../backend/node_modules');
const dotenv = require(path.join(backendNodeModules, 'dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const fs = require('fs');
const { Client } = require(path.join(backendNodeModules, 'pg'));
const { start: startPg, isPortOpen } = require('./db-runner');

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = parseInt(process.env.DB_PORT || '5433', 10);
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'appointment_booking_db';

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
    database: 'postgres'
  });

  try {
    await rootClient.connect();
    console.log('Connected to maintenance database.');

    // Check if target database exists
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
    database: DB_NAME
  });

  try {
    await appClient.connect();
    console.log(`Connected to target database "${DB_NAME}".`);

    // 4. Run Migrations
    const migrationFile = path.resolve(__dirname, 'migrations/001_init.sql');
    if (fs.existsSync(migrationFile)) {
      console.log('Running migration: 001_init.sql...');
      const sql = fs.readFileSync(migrationFile, 'utf8');
      await appClient.query(sql);
      console.log('Migration completed successfully.');
    }

    // 5. Run Seeds
    const seedFile = path.resolve(__dirname, 'seed/001_seed.sql');
    if (fs.existsSync(seedFile)) {
      console.log('Running seed data: 001_seed.sql...');
      const seedSql = fs.readFileSync(seedFile, 'utf8');
      await appClient.query(seedSql);
      console.log('Seed data inserted successfully.');
    }

    // Verify row counts
    const servicesCount = await appClient.query('SELECT COUNT(*) FROM services');
    const providersCount = await appClient.query('SELECT COUNT(*) FROM providers');
    const availabilityCount = await appClient.query('SELECT COUNT(*) FROM availability');
    const bookingsCount = await appClient.query('SELECT COUNT(*) FROM bookings');

    console.log('----------------------------------------------------');
    console.log('DATABASE INITIALIZATION SUMMARY:');
    console.log(`- Services in DB:     ${servicesCount.rows[0].count}`);
    console.log(`- Providers in DB:    ${providersCount.rows[0].count}`);
    console.log(`- Availability rows:  ${availabilityCount.rows[0].count}`);
    console.log(`- Bookings in DB:     ${bookingsCount.rows[0].count}`);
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
