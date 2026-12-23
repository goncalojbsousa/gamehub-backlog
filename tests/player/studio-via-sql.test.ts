/**
 * Link riêng của studio và hồ sơ ra mắt, chạy qua Prisma trên database đã áp mọi
 * migration: Prisma gửi số JavaScript dưới dạng bigint, còn hàm SQL nhận int, nên
 * thiếu `::int` thì Postgres báo "function … does not exist" và trang mất số liệu.
 */
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const STUDIO = 'f5800000-0000-4000-8000-000000000001';
const SLUG = 'st-viasql01';
const NOW = new Date('2026-12-22T05:00:00Z');

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    await db.exec(`
        insert into "Studio"(id, name, "contactEmail") values ('${STUDIO}', 'Via SQL', 'via@example.com');
        insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialStartedAt", "trialEndsAt")
        values ('${SLUG}', '${STUDIO}', 'Via SQL Game', 'https://example.com/a', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', '2026-12-01', '2027-01-01');
        insert into "StudioViaCode"("studioId", code) values ('${STUDIO}', 'viasql01');
        insert into "StudioViaDay"("studioId", "gameSlug", day, opens, sessions, "playMs")
        values ('${STUDIO}', '${SLUG}', '2026-12-20', 40, 25, ${25 * 180_000});
    `);
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

test('the studio link section loads its numbers', async () => {
    const { studioVia } = await import('../../src/lib/studio/via');
    const view = await studioVia([STUDIO], NOW);
    assert.equal(view.available, true);
    const game = view.studios[0].games[0];
    assert.deepEqual([game.slug, game.opens, game.sessions, game.playMin, game.minPerSession], [SLUG, 40, 25, 75, 3]);
});

test('the dossier reads one game’s link totals', async () => {
    const { gameViaTotals } = await import('../../src/lib/studio/via');
    assert.deepEqual(await gameViaTotals(STUDIO, SLUG, '2026-12-01', '2026-12-21'), { opens: 40, sessions: 25, playMin: 75 });
});

test('the launch dossier loads', async () => {
    const { gameDossier } = await import('../../src/lib/studio/dossier');
    assert.equal((await gameDossier(SLUG, NOW))?.via?.opens, 40);
});
