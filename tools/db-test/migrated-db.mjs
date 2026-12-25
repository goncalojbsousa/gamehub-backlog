// Shared by run.mjs and schema-drift.mjs: an in-memory Postgres (PGlite) with
// every Prisma migration replayed, in order. No server or credentials needed.
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const migDir = path.resolve(here, '../../prisma/migrations');

export async function migratedDb() {
  const db = new PGlite({ extensions: { uuid_ossp, pgcrypto } });
  await db.exec(`
    create extension if not exists "uuid-ossp";
    create extension if not exists pgcrypto;
    -- Supabase roles the migrations revoke from, with Supabase's default grants:
    -- every new table, sequence and function in public is open to them unless a
    -- migration revokes it (db_hardening.test.sql checks that none is left).
    create role anon; create role authenticated;
    grant usage on schema public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on sequences to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
  `);
  const dirs = fs.readdirSync(migDir).filter((d) => fs.statSync(path.join(migDir, d)).isDirectory()).sort();
  for (const d of dirs) {
    try {
      await db.exec(fs.readFileSync(path.join(migDir, d, 'migration.sql'), 'utf8'));
    } catch (e) {
      throw new Error(`migration ${d} failed: ${e.message}`);
    }
  }
  return { db, count: dirs.length };
}
