// Soát logic 23/12/2026 (docs/bao-cao/test-logic-2026-12-23.md): pure rules and the device outbox.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { IDBFactory } from 'fake-indexeddb';
import { chosenUsername, neutralUsername, safeUsername } from '../../src/lib/auth/public-username';
import { nameStatus } from '../../src/lib/leaderboard/names';
import { liveStreak } from '../../src/lib/player/streak';
import { storableText, syncEventSchema } from '../../src/lib/player/schema';
import { setIndexedDBFactory } from '../../src/lib/player/db';
import { getOrCreateGuest } from '../../src/lib/player/identity';
import { recordEvent } from '../../src/lib/player/record';
import { flushOutbox } from '../../src/lib/player/sync';
import { viaFromReferer } from '../../src/lib/studio/via-rules';
import { secondsToQuiet } from '../../src/lib/push/rules';
import { addedOrder, allPlayComboGames } from '../../src/data/playcombo-games';
import { ownGames } from '../../src/data/own-games';

const read = (f: string) => readFileSync(f, 'utf8');

test('a new account gets a neutral username, never its email or real name', () => {
    assert.match(neutralUsername(), /^player-[a-z0-9]{8}$/);
    assert.notEqual(neutralUsername(), neutralUsername());
    const signUp = read('src/lib/auth/authConfig.ts').split('async createUser(')[1].split('async linkAccount(')[0];
    assert.doesNotMatch(signUp, /user\.(name|email)/);
});

test('strangers never see an email or a name-made username', () => {
    // The old sign-up kept the whole address: slugify leaves "@" and dots.
    assert.equal(safeUsername('be.lan@gmail.com'), null);
    assert.equal(safeUsername(''), null);
    assert.equal(chosenUsername({ username: 'be.lan@gmail.com', name: null }), null);
    assert.equal(chosenUsername({ username: 'nguyen-van-an', name: 'Nguyễn Văn An' }), null);
    assert.equal(chosenUsername({ username: 'nguyen-van-an12', name: 'Nguyễn Văn An' }), null);
    assert.equal(chosenUsername({ username: neutralUsername(), name: 'An' }), null);
    assert.equal(chosenUsername({ username: 'SaoBang_9', name: 'Nguyễn Văn An' }), 'SaoBang_9');
    assert.equal(chosenUsername(null), null);
    const shown = { signedIn: true, birthYear: 1990, isProfilePublic: true, leaderboardName: true, inFamilyGroup: false };
    assert.equal(nameStatus({ ...shown, username: 'be.lan@gmail.com' }, 2026), 'noUsername');
    assert.equal(nameStatus({ ...shown, username: 'SaoBang_9' }, 2026), 'shown');
});

test('a streak ends for readers after two days without play, before any sync', () => {
    assert.equal(liveStreak(11, '2026-12-23', '2026-12-23'), 11);
    assert.equal(liveStreak(11, '2026-12-22', '2026-12-23'), 11);
    assert.equal(liveStreak(11, '2026-12-21', '2026-12-23'), 11, 'one missed day may be the rest day');
    assert.equal(liveStreak(11, '2026-12-20', '2026-12-23'), 0);
    assert.equal(liveStreak(11, new Date('2026-12-30T00:00:00Z'), '2027-01-02'), 0, 'across the new year');
    assert.equal(liveStreak(11, null, '2026-12-23'), 0);
});

test('text Postgres refuses in jsonb is cleaned, the event is kept', () => {
    assert.equal(storableText('a\u0000b'), 'ab');
    assert.equal(storableText('vui 😀'), 'vui 😀');
    assert.equal(storableText('vui 😀'.slice(0, 5)), 'vui ');
    const event = { clientEventId: randomUUID(), originPlayerId: randomUUID(), occurredAt: new Date().toISOString(), kind: 'track', name: 'plan_stage_done' };
    const parsed = syncEventSchema.parse({ ...event, props: { term: `${'a'.repeat(199)}😀`.slice(0, 200), stage: 1 } });
    assert.deepEqual('props' in parsed && parsed.props, { term: 'a'.repeat(199), stage: 1 });
    assert.equal(syncEventSchema.safeParse({ ...event, props: { 'a\u0000': 1 } }).success, false);
});

test('a long offline outbox drains in one go under the 500 ms limit per player, each event once', async () => {
    setIndexedDBFactory(new IDBFactory());
    const guest = await getOrCreateGuest();
    for (let i = 0; i < 230; i++) await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: i });
    let last = 0;
    let refused = 0;
    const got: string[] = [];
    const server = (async (url: string, init: RequestInit) => {
        const now = Date.now();
        const early = now - last < 500; // throttlePlayer
        if (!early) last = now;
        if (url === '/api/player/register') return new Response('{}', { status: 201 });
        if (early) {
            refused++;
            return new Response('{}', { status: 429 });
        }
        const ids = JSON.parse(String(init.body)).events.map((e: { clientEventId: string }) => e.clientEventId);
        got.push(...ids);
        return new Response(JSON.stringify({ accepted: ids, rejected: [] }), { status: 200 });
    }) as unknown as typeof fetch;
    const result = await flushOutbox({ kind: 'guest', playerId: guest.playerId, secret: guest.secret, registered: false, ephemeral: false }, { fetchImpl: server });
    assert.deepEqual({ refused, sent: result.sent, remaining: result.remaining }, { refused: 0, sent: 230, remaining: 0 });
    assert.equal(new Set(got).size, 230);
    assert.equal(got.length, 230);
});

test('a studio link counts play in every language, as it counts opens', () => {
    const at = (path: string) => viaFromReferer(`https://game9k.com${path}`, 'https://game9k.com/api/player/sync')?.slugs;
    for (const lang of ['', '/en', '/ja']) assert.deepEqual(at(`${lang}/play/st-1a2b3c4d?via=ab12cd34`), ['st-1a2b3c4d'], lang);
    assert.equal(at('/xx/play/st-1a2b3c4d?via=ab12cd34'), undefined);
});

test('a median needs three games that have that number', async () => {
    const { peerMedians } = await import('../../src/lib/studio/stats');
    const peer = (d1Pct: number | null) => ({ loads: 1, fastPct: null, players: 5, rounds: 1, minutesPerPlayer: null, over3Pct: null, d1Pct, shares: 0 });
    assert.equal(peerMedians([peer(37), peer(null), peer(null)]).d1Pct, null);
    assert.equal(peerMedians([peer(37), peer(10), peer(20), peer(null)]).d1Pct, 20);
});

test('a reminder to an under-18 phone does not outlive 22:00', () => {
    assert.equal(secondsToQuiet(new Date('2026-12-23T12:00:00Z')), 3 * 3600);
    assert.equal(secondsToQuiet(new Date('2026-12-23T14:59:30Z')), 30);
    assert.equal(secondsToQuiet(new Date('2026-12-23T15:30:00Z')), 0);
    assert.match(read('src/app/api/cron/daily-push/route.ts'), /isMinor\(s\.birthYear\) \? Math\.min\(PUSH_TTL_S, secondsToQuiet\(\)\)/);
    assert.match(read('src/lib/push/server.ts'), /timeout: PUSH_TIMEOUT_MS/);
});

test('"Mới nhất": own games come after the catalogue file, before studio games', () => {
    const own = new Set(ownGames.map((g) => g.id));
    const file = allPlayComboGames.filter((g) => !own.has(g.id)).map((g) => addedOrder(g.id));
    const mine = allPlayComboGames.filter((g) => own.has(g.id)).map((g) => addedOrder(g.id));
    assert.ok(Math.min(...mine) > Math.max(...file));
    assert.ok(addedOrder('st-12345678') > Math.max(...mine));
});

test('small guards the audit added stay in place', () => {
    for (const f of ['src/app/api/game/status/route.ts', 'src/app/api/game/user-has-games/route.ts']) {
        const s = read(f);
        assert.ok(s.indexOf('canViewProfileOf(') > 0 && s.indexOf('canViewProfileOf(userId)') < s.indexOf('prisma.userGameStatus'), f);
    }
    assert.match(read('src/lib/auth/authConfig.ts'), /email: profile\.verified === true \? profile\.email : null/);
    assert.doesNotMatch(read('src/lib/auth/authConfig.ts'), /trigger === ["']update["']/);
    for (const f of ['src/app/api/user/ban-status/route.ts', 'src/lib/auth/checkUserBannedServerAction.ts']) assert.doesNotMatch(read(f), /session\.user\.email/, f);
    assert.match(read('src/app/[lang]/admin/review/[id]/page.tsx'), /role !== 'ADMIN'/);
    assert.match(read('src/app/api/studio/games/[slug]/builds/route.ts'), /report\.ownDomain/);
    assert.match(read('src/lib/daily/server.ts'), /!HOME_EXCLUDED\.has\(g\.gameSlug\)/);
});
