const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const net = require('net');

const PG_BIN_CANDIDATES = [
  'C:\\Program Files\\PostgreSQL\\14\\bin',
  'C:\\Program Files\\PostgreSQL\\18\\bin',
  'C:\\Program Files\\PostgreSQL\\16\\bin',
  'C:\\Program Files\\PostgreSQL\\15\\bin',
  'C:\\Program Files\\PostgreSQL\\17\\bin'
];

function getPgBinDir() {
  for (const dir of PG_BIN_CANDIDATES) {
    if (fs.existsSync(path.join(dir, 'pg_ctl.exe')) || fs.existsSync(path.join(dir, 'pg_ctl'))) {
      return dir;
    }
  }
  // Try PATH
  try {
    const which = process.platform === 'win32' ? 'where pg_ctl' : 'which pg_ctl';
    const out = execSync(which, { encoding: 'utf8' }).trim().split('\n')[0];
    if (out) return path.dirname(out);
  } catch (e) {}
  return null;
}

const pgBinDir = getPgBinDir();
const dataDir = path.resolve(__dirname, 'pgdata');
const logFile = path.resolve(dataDir, 'server.log');
const port = process.env.DB_PORT || 5433;

function isPortOpen(port, host = '127.0.0.1', timeout = 1000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let status = false;
    socket.setTimeout(timeout);
    socket.once('connect', () => {
      status = true;
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function start() {
  if (await isPortOpen(port)) {
    console.log(`[DB Runner] PostgreSQL is already running and accessible on port ${port}.`);
    return;
  }

  if (!pgBinDir) {
    console.error('[DB Runner] Could not find PostgreSQL binaries. Please ensure PostgreSQL is installed.');
    process.exit(1);
  }

  const initdb = path.join(pgBinDir, 'initdb.exe');
  const pg_ctl = path.join(pgBinDir, 'pg_ctl.exe');

  if (!fs.existsSync(dataDir)) {
    console.log(`[DB Runner] Initializing PostgreSQL cluster in ${dataDir}...`);
    execSync(`"${initdb}" -D "${dataDir}" -U postgres -A trust -E UTF8`, { stdio: 'inherit' });
  }

  console.log(`[DB Runner] Starting PostgreSQL server on port ${port}...`);
  try {
    execSync(`"${pg_ctl}" -D "${dataDir}" -o "-p ${port}" -l "${logFile}" start`, { stdio: 'inherit' });
  } catch (err) {
    console.error('[DB Runner] Warning starting server via pg_ctl:', err.message);
  }

  // Wait for port to become active
  let attempts = 0;
  while (attempts < 15) {
    if (await isPortOpen(port)) {
      console.log(`[DB Runner] PostgreSQL is ready and accepting connections on port ${port}.`);
      return;
    }
    await new Promise((r) => setTimeout(r, 600));
    attempts++;
  }

  console.error(`[DB Runner] Server failed to start on port ${port} after waiting. Check log: ${logFile}`);
  process.exit(1);
}

function stop() {
  if (!pgBinDir) {
    console.error('[DB Runner] Could not find PostgreSQL binaries.');
    return;
  }
  const pg_ctl = path.join(pgBinDir, 'pg_ctl.exe');
  console.log(`[DB Runner] Stopping PostgreSQL server in ${dataDir}...`);
  try {
    execSync(`"${pg_ctl}" -D "${dataDir}" stop -m fast`, { stdio: 'inherit' });
    console.log('[DB Runner] PostgreSQL server stopped.');
  } catch (err) {
    console.log('[DB Runner] Server was not running or stop failed:', err.message);
  }
}

function status() {
  if (!pgBinDir) return console.log('PostgreSQL binaries not found.');
  const pg_ctl = path.join(pgBinDir, 'pg_ctl.exe');
  try {
    execSync(`"${pg_ctl}" -D "${dataDir}" status`, { stdio: 'inherit' });
  } catch (err) {
    console.log('PostgreSQL is stopped or status error.');
  }
}

const action = process.argv[2] || 'start';
if (action === 'start') {
  start();
} else if (action === 'stop') {
  stop();
} else if (action === 'status') {
  status();
} else {
  console.log('Usage: node db-runner.js [start|stop|status]');
}

module.exports = { start, stop, isPortOpen };
