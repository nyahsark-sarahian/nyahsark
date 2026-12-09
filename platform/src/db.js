import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';

export function openDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

export function migrate(db) {
  for (const name of ['0001_part_i.sql', '0002_part_ii.sql']) {
    db.exec(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
  }
}
