// Replays every Prisma migration in an in-memory Postgres (PGlite), then runs
// the *.test.sql files in this folder. A test raises an exception on the first
// failed expectation. No database server or credentials needed.
//
//   npm run test:db
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migratedDb } from './migrated-db.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

let db;
try {
  const r = await migratedDb();
  db = r.db;
  console.log(`${r.count} migrations applied`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

let failed = false;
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
