// Replays every Prisma migration in an in-memory Postgres (PGlite), then runs
// the *.test.sql files in this folder. A test raises an exception on the first
// failed expectation. No database server or credentials needed.
//
//   npm run test:db
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const migDir = path.resolve(here, '../../prisma/migrations');

const db = new PGlite({ extensions: { uuid_ossp, pgcrypto } });
await db.exec(`
  create extension if not exists "uuid-ossp";
  create extension if not exists pgcrypto;
  -- Supabase roles the migrations revoke from.
  create role anon; create role authenticated;
`);

let failed = false;
const dirs = fs.readdirSync(migDir).filter((d) => fs.statSync(path.join(migDir, d)).isDirectory()).sort();
for (const d of dirs) {
  try {
    await db.exec(fs.readFileSync(path.join(migDir, d, 'migration.sql'), 'utf8'));
  } catch (e) {
    console.error(`migration ${d} failed: ${e.message}`);
    process.exit(1);
  }
}
console.log(`${dirs.length} migrations applied`);

for (const f of fs.readdirSync(here).filter((f) => f.endsWith('.test.sql')).sort()) {
  // Each file runs in its own transaction and is rolled back: tests never see
  // each other's rows.
  try {
    await db.exec('begin');
    await db.exec(fs.readFileSync(path.join(here, f), 'utf8'));
    console.log(`pass ${f}`);
  } catch (e) {
    failed = true;
    console.error(`FAIL ${f}: ${e.message}`);
  } finally {
    await db.exec('rollback');
  }
}
process.exit(failed ? 1 : 0);
