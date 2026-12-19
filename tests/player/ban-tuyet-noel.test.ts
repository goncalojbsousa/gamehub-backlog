import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { SEASONAL_EVENTS } from '../../src/lib/events/seasonal';

// Đấu pháo tuyết: game Noel chuyển từ TopoTanks. docs/nghiep-vu/24-game-ban-tuyet-noel.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-dau-phao-tuyet';
const PAGE = 'public/g/snow-duel.html';
const SCRIPT = 'public/g/snow-duel.js';
const DOC = 'docs/nghiep-vu/24-game-ban-tuyet-noel.md';
/** The files without their source notes, which must name what was replaced. */
const code = (f: string) => {
    const text = read(f);
    return f.endsWith('.js') ? text.slice(text.indexOf('(function () {')) : text.replace(/<!--[\s\S]*?-->/g, '');
};

test('Đấu pháo tuyết is on the shelf, with page, cover and skills', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g, 'missing from own-games.ts');
    assert.equal(g.title, 'Đấu pháo tuyết');
    assert.equal(g.url, '/g/snow-duel.html');
    assert.ok(isOwnGame(ID));
    assert.ok(!RETIRED_OWN_GAMES.has(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-snow-duel'); // English address, stored id kept (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    assert.ok(!OWN_GAMES_LOWER_IS_BETTER.has(ID), 'a higher score is better');
    assert.ok(g.description.length > 40 && g.description.length < 300);
    assert.match(g.description, /\. [A-Z][\w -]+\.$/, 'ends with a short English sentence');
    for (const f of [PAGE, SCRIPT]) assert.ok(existsSync(f), f);
    assert.equal(g.image, '/g/covers/snow-duel.png');
    assert.ok(statSync(`public${g.image}`).size < 60_000, 'cover is too heavy for a card');
});

test('it sits on the Christmas shelf right after the snow plow', () => {
    const xmas = SEASONAL_EVENTS.find((e) => e.season === 'christmas')!;
    const at = xmas.picks.indexOf('g9k-xe-ui-tuyet');
    assert.ok(at >= 0);
    assert.equal(xmas.picks[at + 1], ID);
    assert.equal(xmas.featured?.id, 'g9k-xe-ui-tuyet', 'the featured game stays');
});

test('rounds go through g9k.js: one start, one end with a number', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    assert.match(page, /name="viewport" content="width=device-width, initial-scale=1/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'snow-duel.js']);
    const js = read(SCRIPT);
    assert.equal((js.match(/Round\(\{/g) ?? []).length, 1);
    // round.end only in finish(), which runs once per match (round.playing() guards it).
    assert.equal((js.match(/round\.end\(/g) ?? []).length, 2, 'vs CPU with a score, two players without');
    assert.match(js, /round\.end\(score, \{/);
    assert.match(js, /round\.end\(undefined, \{/);
    assert.match(js, /if \(G\.overT > 1\.6 && round\.playing\(\)\) finish\(\);/);
    // The score: a win always beats a loss (a loss scores at most 99).
    assert.match(js, /score = L\.base \+ 5 \* p1\.health \+ 30 \* Math\.max\(0, 15 - p1\.shots\);/);
    assert.match(js, /score = Math\.min\(99, p1\.dealt\);/);
    assert.match(js, /base: 500[\s\S]*base: 1000[\s\S]*base: 1500/);
    assert.doesNotMatch(code(SCRIPT), /G9K\./, 'the shell sends the round');
});

test('pauses with the tab, draws for the pixel ratio, sound can be muted', () => {
    const js = read(SCRIPT);
    assert.match(js, /if \(document\.hidden\) return;/);
    assert.match(js, /visibilitychange/);
    assert.match(js, /devicePixelRatio/);
    assert.match(js, /FX\.soundButton\(/);
    assert.match(js, /FX\.soundOn\(\)/);
    assert.match(js, /prefers-reduced-motion/);
    const page = read(PAGE);
    // Thumb targets and readable text.
    for (const m of page.matchAll(/min-height: (\d+)px/g)) assert.ok(Number(m[1]) >= 44, m[0]);
    for (const m of page.matchAll(/font-size: (\d+)px/g)) assert.ok(Number(m[1]) >= 11, m[0]);
});

test('no Google Maps, no key, no network, no storage, no outside address', () => {
    for (const f of [PAGE, SCRIPT]) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /localStorage/, /sessionStorage/, /import\s*\(/, /google\.maps/, /API_KEY|apiKey|AIza/, /satellite/i]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /cdnjs|unpkg|jsdelivr|googleapis|gstatic/i, `${f} calls a CDN`);
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        assert.doesNotMatch(code(f), /react|vite|tailwind/i, `${f} still uses the old stack`);
    }
});

test('family friendly: no war weapons, blood, gambling or brands', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    const js = read(SCRIPT);
    // Only the source notes may name what was replaced.
    const text = `${g.title} ${g.description} ${code(PAGE)} ${code(SCRIPT)}`;
    assert.doesNotMatch(text, /HE Shell|MIRV|Mountain Digger|Dirt Bomb|Tectonic|Nuke|Bouncer|tank|xe tăng|bom|đạn pháo|máu|blood|kill|giết/i);
    assert.doesNotMatch(text, /casino|cá cược|đặt cược|quay thưởng|\bbet\b|jackpot|nft|crypto/i);
    assert.doesNotMatch(text, /worms|coca|santa|ông già noel/i);
    for (const name of ['Bóng tuyết', 'Chùm bông', 'Tuyết lăn', 'Đắp tường', 'Nhũ băng', 'Khổng lồ']) assert.ok(js.includes(name), name);
    for (const hill of ['Đồi Thông', 'Khe Tuần Lộc', 'Hồ Băng', 'Đỉnh Gió Bấc']) assert.ok(js.includes(hill), hill);
});

test('source and the owner’s permission are written in the files and the doc', () => {
    for (const f of [PAGE, SCRIPT]) {
        const head = read(f).slice(0, 1500);
        assert.match(head, /github\.com\/syntblockchain\/TopoTanks/, f);
        assert.match(head, /17\/12\/2026/, f);
        assert.match(head, /chủ dự án Game9K xác nhận/, f);
        assert.match(head, /Google AI Studio/, f);
        assert.match(head, /không có file LICENSE/, f);
    }
    assert.match(read(SCRIPT).slice(0, 400), /\(commit [0-9a-f]{7}\)/);
    const doc = read(DOC);
    for (const s of ['syntblockchain/TopoTanks', '17/12/2026', 'Google AI Studio', 'không có file LICENSE', 'Vì sao làm game này', 'round_end']) assert.ok(doc.includes(s), s);
    assert.match(doc, /\*\*G = \d+\*\*/);
});
