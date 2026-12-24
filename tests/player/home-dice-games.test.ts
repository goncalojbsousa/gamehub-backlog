/** Rule A2 (docs/quy-tac/02): games won mostly by a throw of dice are playable but never offered on the home page. */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { EDUCATION_GAMES } from '../../src/data/education';
import { getPlayComboGame, openPlayComboGames } from '../../src/data/playcombo-games';
import { isStudioSlug } from '../../src/lib/catalog/shared';
import { SEASONAL_EVENTS } from '../../src/lib/events/seasonal';
import { assembleShelves, withGames } from '../../src/lib/shelves/home';
import { HOME_EXCLUDED, buildLobby, homeOnly, onHome } from '../../src/lib/shelves/lobby';
import { verifiedRow } from '../../src/lib/shelves/verified';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
/** Studio games on the list live in the database, not in the bundled catalogue. */
const dice = [...HOME_EXCLUDED].filter((id) => !isStudioSlug(id));
const none = (ids: string[], where: string) => assert.deepEqual(ids.filter((id) => HOME_EXCLUDED.has(id)), [], where);

test('every id on the list is a real game that still opens from its own link', () => {
    for (const id of dice) assert.ok(getPlayComboGame(id), id);
});

test('every race game of the catalogue moved by dice is on the list', () => {
    const race = /\b(ludo|senet|backgammon|tavla|nardi|pachisi|parcheesi|parch[ií]s|mensch|monopoly|yahtzee|yatzy|snakes? (and|&) ladders?)\b/i;
    // Boxes of 8 and 27 games where Ludo is one of many (chess, checkers, connect 4…).
    const boxes = new Set(['mindgamesfor', 'mind-games-for-2-3-4-player']);
    const missing = openPlayComboGames.filter((g) => race.test(`${g.title} ${g.description}`) && !boxes.has(g.id) && !HOME_EXCLUDED.has(g.id));
    assert.deepEqual(missing.map((g) => g.id), []);
});

test('billboard, tiles, top 10, "together" and the category rows, on every day of two months', () => {
    for (let i = 0; i < 61; i++) {
        const day = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
        const lobby = buildLobby(day);
        none([lobby.pick, ...lobby.featured, ...lobby.top, ...lobby.together, ...lobby.rows.flatMap((r) => r.games)].flatMap((g) => g?.id ?? []), day);
    }
});

test('need shelves, and "because you played": even when an admin features every dice game', () => {
    const now = new Date('2026-12-23T12:00:00Z');
    const rows = dice.map((gameSlug) => ({ gameSlug, shelf: 'FEATURED', ageRating: 'ALL', primarySkill: 'LOGIC', secondarySkill: null, hasResultSdk: true, updatedAt: now }));
    const signals = { q: new Map(), rounds: new Map(), medianRoundMs: new Map(dice.map((id) => [id, 60_000])) };
    // Whole shelves, not the first 48: our own games alone now nearly fill one, and a dice game cut off there would not test the filter.
    const all = withGames({ generatedAt: now.toISOString(), source: 'db', shelves: assembleShelves(rows, signals, now, '12+', [], true) });
    // They do come in, so the filter below has something to take out.
    for (const id of dice) assert.ok(all.games.some((g) => g.id === id), id);
    const home = homeOnly(all);
    none(home.shelves.flatMap((s) => s.games.map((g) => g.slug)), 'need shelves');
    none(home.games.map((g) => g.id), 'pool of "because you played"');
    assert.equal(home.games.length, all.games.length - dice.length);
});

test('verified, education and season rows', () => {
    const games = onHome(openPlayComboGames);
    none(verifiedRow(dice, games).map((g) => g.id), 'verified');
    none(Object.values(EDUCATION_GAMES).flat(), 'education');
    none(onHome(SEASONAL_EVENTS.flatMap((e) => e.picks.map((id) => ({ id })))).map((g) => g.id), 'season');
});

test('the home page and the lists it loads later all go through the filter', () => {
    const page = read('src/app/[lang]/page.tsx');
    assert.match(page, /homeOnly\(allShelves\)/);
    assert.doesNotMatch(page, /allShelves\.(games|shelves)/);
    assert.match(page, /onHome\(e\.picks/);
    assert.match(page, /verifiedRow\(verified, onHome\(games\)/);
    assert.match(page, /education=\{onHome\(education\)\}/);
    for (const file of ['src/lib/daily/server.ts', 'src/lib/friends/top-games.ts', 'src/lib/shelves/updated-for-you.ts']) assert.match(read(file), /HOME_EXCLUDED\.has\(/, file);
});

test('"Chơi tiếp", the day\'s challenge card and the jam winners leave dice games out of the home page', () => {
    const shelves = read('src/components/home/home-shelves.tsx');
    assert.match(shelves.slice(shelves.indexOf('const continueGames')), /^[\s\S]{0,300}!HOME_EXCLUDED\.has\(g\.id\)/);
    // Only on the home page: /chip and /daily still show a challenge that was scheduled before the rule.
    assert.match(read('src/components/chip-ask/ask-cards.tsx'), /where === 'home' && today\?\.challenge && HOME_EXCLUDED\.has\(today\.challenge\.gameSlug\) \? null : today/);
    assert.doesNotMatch(read('src/components/daily/daily-card.tsx'), /HOME_EXCLUDED/);
    assert.match(read('src/components/jams/home-jam-card.tsx'), /prizes\.filter\(\(p\) => !HOME_EXCLUDED\.has\(p\.winner\.gameSlug\)/);
    // The player's own history keeps every game.
    assert.doesNotMatch(read('src/lib/player/record.ts') + read('src/components/play/recently-played.tsx'), /HOME_EXCLUDED/);
});

test('browser code takes the list from its own small module, never the catalogue', () => {
    assert.doesNotMatch(read('src/lib/shelves/home-excluded.ts'), /^import /m);
    for (const file of ['src/components/home/home-shelves.tsx', 'src/components/chip-ask/ask-cards.tsx']) assert.match(read(file), /from ["']@\/src\/lib\/shelves\/home-excluded["']/, file);
});

test('an admin cannot schedule a dice game, and is told why', () => {
    const route = read('src/app/api/admin/daily-challenge/route.ts');
    assert.match(route, /HOME_EXCLUDED\.has\(gameSlug\)\) return NextResponse\.json\(\{ error: 'Game gieo xúc xắc không được đặt ở trang chủ \(luật A2\)'/);
    assert.ok(route.indexOf('HOME_EXCLUDED.has(gameSlug)') < route.indexOf('dailyChallenge.upsert'));
});

test('family gifts: a dice game cannot be sent; one sent before shows on the family page only', async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket');
    const db = (await migratedDb()).db;
    const port = await new Promise<number>((resolve) => {
        const s = createServer();
        s.listen(0, '127.0.0.1', () => {
            const at = (s.address() as AddressInfo).port;
            s.close(() => resolve(at));
        });
    });
    const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    const { prisma } = await import('../../src/lib/prisma');
    try {
        const { familyInbox, familyView, sendGift } = await import('../../src/lib/friends/family');
        const [groupId, from, to] = [randomUUID(), randomUUID(), randomUUID()];
        for (const id of [from, to]) await db.query(`insert into "Player"(id, status, "secretHash") values ($1, 'GUEST', repeat('a', 64))`, [id]);
        await prisma.friendGroup.create({ data: { id: groupId, name: 'Nhà mình', kind: 'FAMILY', ownerPlayerId: from } });
        await prisma.friendGroupMember.createMany({ data: [{ groupId, playerId: from, nickname: 'Mẹ', role: 'OWNER' }, { groupId, playerId: to, nickname: 'Con' }] });

        for (const gameSlug of HOME_EXCLUDED) await assert.rejects(sendGift(from, { groupId, to, gameSlug, note: 'TRY' }), { code: 'family.dice_game' }, gameSlug);
        assert.equal(await prisma.familyGameGift.count(), 0);

        // One from before the rule, and an ordinary one.
        await prisma.familyGameGift.create({ data: { groupId, fromPlayerId: from, toPlayerId: to, gameSlug: 'ludo-legend', note: 'TRY' } });
        await sendGift(from, { groupId, to, gameSlug: 'g9k-2048', note: 'TRY' });
        assert.deepEqual((await familyInbox(to)).gifts.map((g) => g.game?.id), ['g9k-2048']);
        assert.deepEqual((await familyView(groupId, to)).gifts.map((g) => g.game?.id).sort(), ['g9k-2048', 'ludo-legend']);
    } finally {
        await prisma.$disconnect();
        await server.stop();
        await db.close();
    }
});

test('the refusal of a dice gift is worded in all 12 languages', () => {
    const own = read('src/app/[lang]/family/copy.ts').match(/'family\.dice_game': '[^']+'/g) ?? [];
    assert.equal(new Set(own).size, 2);
    for (const l of ['es', 'zh', 'it', 'ja', 'ko', 'ru', 'hi', 'fr', 'ar', 'pt']) assert.match(read(`src/app/[lang]/family/copy-locales/${l}.ts`), /'family\.dice_game': '[^']+'/, l);
});
