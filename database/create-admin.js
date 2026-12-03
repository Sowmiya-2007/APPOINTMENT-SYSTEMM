const path = require('path');
const backendNodeModules = path.resolve(__dirname, '../backend/node_modules');
const dotenv = require(path.join(backendNodeModules, 'dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const { Client } = require(path.join(backendNodeModules, 'pg'));
const bcrypt = require(path.join(backendNodeModules, 'bcryptjs'));

async function createAdminAccount() {
  const [, , nameArg, emailArg, passwordArg, phoneArg] = process.argv;

  if (!nameArg || !emailArg || !passwordArg) {
    console.error('Usage: node database/create-admin.js "<Full Name>" "<email>" "<password>" ["<phone>"]');
    process.exit(1);
  }

  if (passwordArg.length < 6) {
    console.error('Error: Password must be at least 6 characters long.');
    process.exit(1);
  }

  const email = emailArg.trim().toLowerCase();
  const client = new Client({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '5433', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'appointment_booking_db',
  });

  try {
    await client.connect();
    const existing = await client.query(
      `SELECT id, role FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email]
    );

    if (existing.rowCount > 0) {
      console.error(`Error: Account with email "${email}" already exists (role: ${existing.rows[0].role}).`);
      process.exit(1);
    }

    const hash = await bcrypt.hash(passwordArg, 10);
    const res = await client.query(
      `INSERT INTO users (name, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'ADMIN', true)
       RETURNING id, name, email, role, created_at`,
      [nameArg.trim(), email, (phoneArg || '').trim(), hash]
    );

    console.log('Successfully created new ADMIN account:');
    console.log(res.rows[0]);
  } finally {
    await client.end();
  }
}

createAdminAccount().catch((err) => {
  console.error('Failed to create admin account:', err.message);
  process.exit(1);
});
