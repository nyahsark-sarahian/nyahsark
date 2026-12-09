import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';

const migrationUrl = new URL('../migrations/0001_marketplace.sql', import.meta.url);
const rollbackUrl = new URL('../migrations/0001_marketplace_rollback.sql', import.meta.url);

export function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  return sqlite;
}

export function migrationSql() {
  return readFileSync(migrationUrl, 'utf8');
}

export function migrate(sqlite) {
  sqlite.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)');
  const existing = sqlite.prepare('SELECT version FROM schema_migrations WHERE version=?').get('0001');
  if (existing) return {applied: false, version: '0001'};
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    sqlite.exec(migrationSql());
    sqlite.prepare('INSERT INTO schema_migrations(version, applied_at) VALUES (?, ?)').run('0001', 0);
    sqlite.exec('COMMIT');
  } catch (error) {
    try { sqlite.exec('ROLLBACK'); } catch { /* already closed */ }
    throw error;
  }
  return {applied: true, version: '0001'};
}

export function rollback(sqlite) {
  sqlite.exec(readFileSync(rollbackUrl, 'utf8'));
}

export function transaction(sqlite, fn) {
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const value = fn();
    sqlite.exec('COMMIT');
    return value;
  } catch (error) {
    try { sqlite.exec('ROLLBACK'); } catch { /* already closed */ }
    throw error;
  }
}

export function migrationPath() {
  return fileURLToPath(migrationUrl);
}
