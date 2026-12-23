/**
 * G5 link riêng của studio: studioVia() and gameViaTotals() as Prisma sends them, on a
 * Postgres with every migration replayed. Prisma binds a JS number as bigint and
 * app_private.studio_via_stats takes p_k int, so VIA_K must be cast (bug: the studio's
 * "Link riêng" panel showed no numbers at all).
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { vnDay } from '../../src/lib/player/ids';

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let via: typeof import('../../src/lib/studio/via');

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
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    via = await import('../../src/lib/studio/via');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

test('studio link totals load through Prisma: VIA_K reaches studio_via_stats as int', async () => {
    const { rows } = await db.query<{ id: string }>(`insert into "Studio"(name, "contactEmail") values ('Via DB', 'via@example.com') returning id`);
    const studioId = rows[0].id;
    await db.query(
        `insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt")
         values ('st-viadb001', $1, 'Via DB Game', 'https://example.com/g', 'x', 'puzzle', now() + interval '30 days')`,
        [studioId],
    );
    const now = new Date();
    const yesterday = new Date(`${vnDay(now)}T00:00:00.000Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const day = yesterday.toISOString().slice(0, 10);
    await db.query(
        `insert into "StudioViaDay"("studioId", "gameSlug", day, opens, sessions, "playMs") values ($1, 'st-viadb001', $2::date, 40, 25, 25 * 180000)`,
        [studioId, day],
    );

    const view = await via.studioVia([studioId], now);
    assert.equal(view.available, true, 'the studio link panel fell back to "no numbers yet"');
    const game = view.studios[0]?.games.find((g) => g.slug === 'st-viadb001');
    assert.deepEqual(
        game && { opens: game.opens, sessions: game.sessions, playMin: game.playMin, minPerSession: game.minPerSession },
        { opens: 40, sessions: 25, playMin: 75, minPerSession: 3 },
    );

    assert.deepEqual(await via.gameViaTotals(studioId, 'st-viadb001', day, day), { opens: 40, sessions: 25, playMin: 75 });
});
