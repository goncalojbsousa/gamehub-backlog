/**
 * Chip Giao Hàng (g9k-chip-courier): game giao hàng 3D tự làm, build từ games/chip-courier/
 * ra public/g/chip-courier/ (docs/nghiep-vu/59-chip-giao-hang.md).
 * Test chạy không cần mạng: đọc tệp đã build, gọi SDK của game với một G9K giả.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { ownGames, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, playPath } from '../../src/data/own-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

const OUT = 'public/g/chip-courier';
const SRC = 'games/chip-courier/src';

function filesUnder(dir: string): string[] {
    return readdirSync(dir).flatMap((n) => {
        const f = path.join(dir, n);
        return statSync(f).isDirectory() ? filesUnder(f) : [f];
    });
}

test('chip courier is an own game with an English address, a cover and higher-is-better scores', () => {
    const g = ownGames.find((x) => x.id === 'g9k-chip-courier');
    assert.ok(g, 'g9k-chip-courier missing from own-games.ts');
    assert.equal(g.title, 'Chip Giao Hàng');
    assert.equal(g.url, '/g/chip-courier/index.html');
    assert.equal(playPath(g.id), '/play/g9k-chip-courier');
    assert.ok(existsSync(`public${g.image}`));
    assert.ok(OWN_GAME_SKILLS[g.id]?.[0]);
    assert.ok(OWN_GAME_PLAY[g.id]?.controls.includes('touch'), 'phones drive with the touch pedals');
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(g.id), false);
});

test('the built game is self-contained: no CDN, no outside request, fonts on the site', () => {
    const html = readFileSync(`${OUT}/index.html`, 'utf8');
    assert.match(html, /<script src="\.\.\/g9k\.js"><\/script>/, 'loads the Game9K SDK from the same site');
    assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|<link[^>]+https?:/i);
    for (const f of filesUnder(OUT).filter((x) => /\.(js|css|html)$/.test(x))) {
        const text = readFileSync(f, 'utf8');
        // Namespace names (SVG, XHTML, MathML) are not requests; the source credit is a comment.
        const urls = (text.match(/https?:\/\/[^\s"'`)<>]+/g) ?? []).filter(
            (u) => !u.startsWith('http://www.w3.org/') && u !== 'https://github.com/khanhlegood11/CourierFieldGiaoHang',
        );
        assert.deepEqual(urls, [], f);
        assert.doesNotMatch(text, /\bfetch\(|XMLHttpRequest|new WebSocket|sendBeacon/, f);
        assert.doesNotMatch(text, /generativelanguage|@google\/genai|GEMINI_API_KEY/, f);
    }
    const fonts = readdirSync(`${OUT}/fonts`);
    assert.ok(fonts.length > 0 && fonts.every((f) => f.endsWith('.woff2')), fonts.join(', '));
    assert.ok(fonts.some((f) => f.includes('vietnamese')), 'Vietnamese letters have their own font subset');
});

test('no lucky spin, no coins, no Poko, Chip is always "Chip"', () => {
    const shipped = filesUnder(OUT).filter((f) => /\.(js|css|html)$/.test(f));
    const source = filesUnder(SRC).filter((f) => /\.(ts|tsx|css)$/.test(f));
    for (const f of [...shipped, ...source]) {
        const text = readFileSync(f, 'utf8');
        assert.doesNotMatch(text, /lucky ?spin|spin ?wheel|spinToken|jackpot|loot ?box|gacha/i, f);
        assert.doesNotMatch(text, /\bcoins?\b|[a-z]Coin|coin[A-Z_]/i, f);
        assert.doesNotMatch(text, /poko/i, f);
        assert.doesNotMatch(text, /Chíp/, f);
        assert.doesNotMatch(text, /\balien|\bufo\b|\bblood|\bgore\b/i, f);
    }
});

test('rewards are earned and fixed: a run gives the same stamps and stars every time', async () => {
    const { computeRunRewards, createDefaultProgression, purchaseOrSelectVehicle, VEHICLE_SPECS } = await import(
        '../../games/chip-courier/src/game/progression'
    );
    const { OutcomeKind, VehicleId } = await import('../../games/chip-courier/src/game/types');
    const a = computeRunRewards(OutcomeKind.Victory, 1800, 5, 0, 18);
    const b = computeRunRewards(OutcomeKind.Victory, 1800, 5, 0, 18);
    assert.deepEqual(a, b);
    assert.equal(a.starsEarned, 3);
    assert.deepEqual(Object.keys(a).sort(), ['stampsEarned', 'starsEarned']);
    const prog = createDefaultProgression();
    assert.deepEqual(Object.keys(prog).filter((k) => /spin|token/i.test(k)), []);
    // A van costs a fixed, known number of stamps.
    const rich = { ...prog, stamps: 10_000 };
    const out = purchaseOrSelectVehicle(rich, VehicleId.KeiTruck);
    assert.equal(out.next.stamps, 10_000 - VEHICLE_SPECS[VehicleId.KeiTruck].costStamps);
});

test('SDK: one round_start and one round_end with a whole score per run; an abandoned run has no score', async () => {
    const sent: Array<[string, number | undefined]> = [];
    const g = globalThis as unknown as { window?: unknown };
    const hadWindow = 'window' in g;
    g.window = {
        location: { search: '' },
        G9K: {
            roundStart: () => sent.push(['start', undefined]),
            roundEnd: (score?: number) => sent.push(['end', score]),
            ready: () => sent.push(['ready', undefined]),
            loading: () => undefined,
        },
    };
    try {
        const sdk = await import('../../games/chip-courier/src/sdk');
        sdk.sdkReady();
        sdk.sdkRoundStart();
        sdk.sdkRoundEnd(1234.6);
        sdk.sdkRoundEnd(99); // a second end for the same run is ignored
        sdk.sdkRoundStart();
        sdk.sdkRoundStart(); // restart mid-run: the first run ends without a score
        sdk.sdkRoundAbandon(); // back to the title screen
        sdk.sdkRoundAbandon();
        assert.deepEqual(sent, [
            ['ready', undefined],
            ['start', undefined],
            ['end', 1235],
            ['start', undefined],
            ['end', undefined],
            ['start', undefined],
            ['end', undefined],
        ]);
    } finally {
        if (!hadWindow) delete g.window;
    }
});

test('the game wires the SDK into its runs, pauses with the tab and keeps the source credit', () => {
    const app = readFileSync(`${SRC}/App.tsx`, 'utf8');
    assert.match(app, /sdkRoundStart\(\)/);
    assert.match(app, /sdkRoundEnd\(snap\.score\)/);
    assert.match(app, /sdkRoundAbandon\(\)/);
    assert.match(app, /visibilitychange/);
    const notice = readFileSync(`${OUT}/licenses.txt`, 'utf8');
    assert.match(notice, /khanhlegood11\/CourierFieldGiaoHang/);
    assert.match(notice, /Repo của chủ dự án Game9K, dùng với sự\s+đồng ý của chủ dự án ngày 20\/12\/2026/);
    for (const lib of ['three.js', 'Preact', 'Baloo 2', 'Plus Jakarta Sans']) assert.ok(notice.includes(lib), lib);
});

test('the first load stays light: game.js under 260 kB gzip', async () => {
    const { gzipSync } = await import('node:zlib');
    const js = readFileSync(`${OUT}/game.js`);
    const kb = gzipSync(js).length / 1024;
    assert.ok(kb < 260, `game.js is ${kb.toFixed(1)} kB gzip`);
});
