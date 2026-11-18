const app = require('./app');
const { testConnection, pool } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log('Starting Appointment Booking System Backend...');

  const dbOk = await testConnection();
  if (!dbOk) {
    console.warn('[Warning] Could not connect to PostgreSQL immediately. Ensure PostgreSQL is started.');
  }

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` Appointment Booking Backend Server Live`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(` Health: http://localhost:${PORT}/api/health`);
    console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(`====================================================`);
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Gracefully shutting down...`);
    server.close(async () => {
      console.log('HTTP server closed.');
      await pool.end();
      console.log('PostgreSQL pool disconnected.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
