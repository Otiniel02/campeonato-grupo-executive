import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './env.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, 'database');
export const sqliteDbPath = path.join(dbDir, 'championship.db');

let driver = 'sqlite';
let sqliteDb = null;
let mysqlPool = null;
let initialized = false;

function resolveDriver() {
  const explicit = String(process.env.DB_DRIVER || '').trim().toLowerCase();
  if (explicit === 'mysql' || explicit === 'mariadb' || explicit === 'mysqli') {
    return 'mysql';
  }
  if (explicit === 'sqlite') {
    return 'sqlite';
  }
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('mysql')) {
    return 'mysql';
  }
  if (process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER) {
    return 'mysql';
  }
  return 'sqlite';
}

export function isMysql() {
  return driver === 'mysql';
}

export function getDriverName() {
  return driver === 'mysql' ? 'MySQL' : 'SQLite';
}

export function getDatabaseDescriptor() {
  if (driver === 'mysql') {
    const host = process.env.DB_HOST || 'localhost';
    const name = process.env.DB_NAME || '(DATABASE_URL)';
    return `${host}/${name}`;
  }
  return 'server/database/championship.db';
}

export async function initAdapter() {
  if (initialized) return;

  driver = resolveDriver();

  if (driver === 'mysql') {
    let mysql;
    try {
      mysql = await import('mysql2/promise');
    } catch {
      mysql = await import('./vendor/node_modules/mysql2/promise.js');
    }
    const createPool = mysql.createPool || mysql.default?.createPool;

    if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('mysql')) {
      mysqlPool = createPool({
        uri: process.env.DATABASE_URL,
        waitForConnections: true,
        connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
        queueLimit: 0,
        charset: 'utf8mb4',
      });
    } else {
      mysqlPool = createPool({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME,
        waitForConnections: true,
        connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
        queueLimit: 0,
        charset: 'utf8mb4',
        ...(process.env.DB_SOCKET ? { socketPath: process.env.DB_SOCKET } : {}),
        ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
      });
    }

    // Valida a ligação imediatamente no arranque
    const conn = await mysqlPool.getConnection();
    await conn.ping();
    conn.release();
    initialized = true;
    return;
  }

  // Fallback local: SQLite nativo (Node 22.5+ / Node 24+)
  fs.mkdirSync(dbDir, { recursive: true });
  const { DatabaseSync } = await import('node:sqlite');
  sqliteDb = new DatabaseSync(sqliteDbPath);
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  initialized = true;
}

export async function queryAll(sql, params = []) {
  if (!initialized) await initAdapter();
  if (driver === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, params);
    return Array.isArray(rows) ? rows : [];
  }
  return sqliteDb.prepare(sql).all(...params);
}

export async function queryOne(sql, params = []) {
  const rows = await queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function execute(sql, params = []) {
  if (!initialized) await initAdapter();
  if (driver === 'mysql') {
    const [result] = await mysqlPool.execute(sql, params);
    return { changes: Number(result?.affectedRows ?? 0) };
  }
  const result = sqliteDb.prepare(sql).run(...params);
  return { changes: Number(result?.changes ?? 0) };
}

export async function execStatements(statements) {
  if (!initialized) await initAdapter();
  for (const stmt of statements) {
    const trimmed = stmt.trim();
    if (!trimmed) continue;
    if (driver === 'mysql') {
      await mysqlPool.query(trimmed);
    } else {
      sqliteDb.exec(trimmed);
    }
  }
}

export async function closeAdapter() {
  if (mysqlPool) {
    await mysqlPool.end();
    mysqlPool = null;
  }
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
  }
  initialized = false;
}
