// DB-4: prisma/schema.prisma must describe exactly the database the migrations
// build. Otherwise `prisma migrate dev` or `prisma db push` would "fix" the
// difference and drop tables or foreign keys on Supabase.
//
// Replays every migration in PGlite, serves it on a local socket, and asks
// Prisma for the SQL that would turn that database into schema.prisma. Any
// SQL at all is a failure. No database server or credentials needed.
//
//   npm run test:schema
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migratedDb } from './migrated-db.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const port = Number(process.env.SCHEMA_DRIFT_PORT || 55439);

const { db, count } = await migratedDb();
const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' });
await server.start();

const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
// Async spawn: the socket server lives on this event loop, so it must not block.
const r = await new Promise((resolve) => {
  const p = spawn(
    'npx',
    ['prisma', 'migrate', 'diff', '--from-url', url, '--to-schema-datamodel', 'prisma/schema.prisma', '--script'],
    { cwd: root },
  );
  let stdout = '';
  let stderr = '';
  p.stdout.on('data', (d) => (stdout += d));
  p.stderr.on('data', (d) => (stderr += d));
  p.on('close', (status) => resolve({ status, stdout, stderr }));
});
await server.stop();
await db.close();

if (r.status !== 0) {
  console.error(r.stdout, r.stderr);
  console.error('schema-drift: prisma migrate diff failed');
  process.exit(1);
}
const sql = r.stdout.split('\n').filter((l) => l.trim() && !l.startsWith('--')).join('\n');
if (sql) {
  console.error(r.stdout);
  console.error(
    `schema-drift: prisma/schema.prisma lệch so với ${count} migration. ` +
      'Sửa schema cho khớp (SQL ở trên là thứ Prisma sẽ chạy nếu ai đó dùng migrate dev hay db push).',
  );
  process.exit(1);
}
console.log(`schema-drift: schema.prisma khớp ${count} migration`);
