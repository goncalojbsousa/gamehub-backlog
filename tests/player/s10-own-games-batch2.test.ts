import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath, idFromSlug } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { EXAMPLE_PATH, sdkBlocks } from '../../src/app/[lang]/playground/test-game/example';

// S10: chín game nhà làm đợt 2, và game ví dụ SDK (không lên kệ). docs/nghiep-vu/21-game-tu-lam-dot-2.md
const read = (f: string) => readFileSync(f, 'utf8');
const MIGRATION = 'prisma/migrations/20261226090000_own_games_batch2/migration.sql';

/** id → [page, game script (null: everything is in the page), scoreOrder] */
const GAMES: Record<string, [string, string | null, 'ASC' | 'DESC']> = {
    'g9k-xay-thap': ['tower-stack.html', 'tower-stack.js', 'DESC'],
    'g9k-ban-sao': ['star-raid.html', 'star-raid.js', 'DESC'],
    'g9k-sudoku': ['sudoku.html', 'sudoku.js', 'ASC'],
    'g9k-o-an-quan': ['mandarin-square-capturing.html', 'mandarin-square-capturing.js', 'DESC'],
    'g9k-co-caro': ['gomoku.html', 'gomoku.js', 'DESC'],
    'g9k-xep-bi': ['five-balls.html', 'five-balls.js', 'DESC'],
    'g9k-ran-san-moi': ['snake.html', 'snake.js', 'DESC'],
    'g9k-do-min': ['minesweeper.html', 'minesweeper.js', 'ASC'],
    'g9k-noi-so': ['number-order.html', 'number-order.js', 'ASC'],
};
/** The SDK example for studios: a real game, but not on the shelf (score G under 70, see the doc). */
const EXAMPLE_ID = 'g9k-dap-bong-bong';
const filesOf = (id: string) => {
    const [page, script] = GAMES[id];
    return [`public/g/${page}`, `public/g/${script}`];
};
const GAME_FILES = [...Object.keys(GAMES).flatMap(filesOf), 'public/g/bubble-pop.html', 'public/g/fx.js'];

/** MIT code this batch carries, with the copyright line that must stay at the top. */
const MIT: Array<[string, string]> = [
    ['public/g/tower-stack.js', 'Copyright (c) 2018 BMQB, Inc'],
    ['public/g/star-raid.js', 'Copyright (c) 2014 Jack Rugile'],
    ['public/g/vendor/sudoku.js', 'Copyright (c) 2014 Rob McGuire-Dale'],
];

test('nine new own games are in the catalogue, with page, cover and skills', () => {
    assert.equal(Object.keys(GAMES).length, 9);
    assert.equal(isOwnGame(EXAMPLE_ID), false);
    assert.doesNotMatch(read(MIGRATION), new RegExp(`'${EXAMPLE_ID}'`));
    for (const [id, [page]] of Object.entries(GAMES)) {
        const g = ownGames.find((x) => x.id === id);
        assert.ok(g, `${id} is missing from own-games.ts`);
        assert.match(id, /^g9k-[a-z0-9-]+$/);
        assert.equal(g.url, `/g/${page}`);
        assert.ok(isOwnGame(id));
        assert.equal(getPlayComboGame(id)?.url, g.url);
        assert.match(playPath(id), /^\/play\/g9k-[a-z0-9-]+$/); // English address (doc 46)
        assert.equal(idFromSlug(playPath(id).slice("/play/".length)), id);
        assert.ok(OWN_GAME_SKILLS[id]?.[0], `${id} has no skill`);
        assert.ok(g.description.length > 40 && g.description.length < 300, id);
        for (const f of filesOf(id)) assert.ok(existsSync(f), f);
        assert.ok(existsSync(`public${g.image}`), g.image);
        assert.match(g.image, /^\/g\/covers\/[a-z0-9-]+\.png$/);
        assert.ok(statSync(`public${g.image}`).size < 60_000, `${g.image} is too heavy for a card`);
    }
    assert.equal(ownGames.length, new Set(ownGames.map((g) => g.id)).size);
});

test('scoreOrder agrees between the migration, own-games.ts and the games', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
    for (const [id, [, , order]] of Object.entries(GAMES)) {
        const [primary, secondary] = OWN_GAME_SKILLS[id]!;
        const row = new RegExp(`\\('${id}',\\s*'SHELF', 'ALL', '${primary}',\\s*${secondary ? `'${secondary}'` : 'NULL'},\\s*'${order}',\\s*true\\)`);
        assert.match(sql, row, `${id} row`);
        assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(id), order === 'ASC', id);
    }
    assert.deepEqual([...OWN_GAMES_LOWER_IS_BETTER].filter((id) => !GAMES[id]), ['g9k-chip-zoo'], 'a new timed game has its own test');
});

test('every game reports its rounds through g9k.js', () => {
    for (const id of Object.keys(GAMES)) {
        const [pageFile, script] = GAMES[id];
        const page = read(`public/g/${pageFile}`);
        assert.match(page, /<html lang="vi">/, id);
        assert.match(page, /name="viewport" content="width=device-width, initial-scale=1/, id);
        const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
        // g9k.js first, then the shared shell (whose Round() calls roundStart/roundEnd), the game last.
        assert.equal(scripts[0], 'g9k.js', id);
        assert.equal(scripts[1], 'shell.js', id);
        assert.equal(scripts[scripts.length - 1], script, id);
        const js = read(`public/g/${script}`);
        assert.match(js, /Round\(\{/, id);
        assert.match(js, /round\.end\(/, id);
    }
    assert.deepEqual([...read('public/g/bubble-pop.html').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), ['/g/g9k.js']);
    const shell = read('public/g/shell.js');
    assert.match(shell, /G9K\.roundStart\(\);/);
    assert.match(shell, /G9K\.roundEnd\(has \? score : undefined, o\.stats && \{ stats: o\.stats \}\);/);
});

test('games scored by time send no score for a lost round', () => {
    for (const id of [...OWN_GAMES_LOWER_IS_BETTER].filter((x) => GAMES[x])) {
        const js = read(`public/g/${GAMES[id][1]}`);
        assert.match(js, /round\.end\(sec, \{\s*shown: clockText\(sec\)/, id);
        assert.match(js, /round\.end\(undefined,/, id);
        assert.match(js, /Clock\(/, `${id} must use the clock that stops with the tab`);
    }
});

test('no network, no storage, no outside address in any game file', () => {
    for (const f of GAME_FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /localStorage/, /sessionStorage/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /cdnjs|unpkg|jsdelivr|googleapis|gstatic/i, `${f} calls a CDN`);
        // The example names the SDK's address for games hosted elsewhere, in a comment.
        assert.doesNotMatch(text.replace('https://game9k.com/g/g9k.js', ''), /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
    }
    const vendor = read('public/g/vendor/sudoku.js');
    assert.doesNotMatch(vendor, /(?:https?:|wss?:)\/\/|fetch\s*\(|XMLHttpRequest/);
});

test('MIT code keeps its licence at the top and names its source', () => {
    for (const [file, copyright] of MIT) {
        const head = read(file).slice(0, 2500);
        assert.ok(head.includes(copyright), `${file} lost "${copyright}"`);
        assert.match(head, /Permission is hereby granted, free of charge/, file);
        assert.match(head, /THE SOFTWARE IS PROVIDED "AS IS"/, file);
        assert.match(head, /github\.com\/[\w.-]+\/[\w.-]+ \(commit [0-9a-f]{7}\)/, file);
    }
    const sudokuScripts = [...read('public/g/sudoku.html').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(sudokuScripts.slice(-2), ['vendor/sudoku.js', 'sudoku.js']);
    const doc = read('docs/nghiep-vu/21-game-tu-lam-dot-2.md');
    for (const repo of ['iamkun/tower_game', 'jackrugile/radius-raid-js13k', 'robatron/sudoku.js']) assert.ok(doc.includes(repo), repo);
});

test('no gambling, cards or brand names in the new games', () => {
    for (const id of Object.keys(GAMES)) {
        const g = ownGames.find((x) => x.id === id)!;
        const text = `${g.title} ${g.description} ${filesOf(id).map(read).join(' ')}`;
        assert.doesNotMatch(text, /casino|cá cược|đặt cược|quay thưởng|\bbet\b|jackpot|nft|crypto|lines 98|microsoft/i, id);
    }
});

test('the SDK example is one short file with exactly three SDK spots', () => {
    const html = read(`public${EXAMPLE_PATH}`);
    const lines = html.split('\n');
    assert.ok(lines.length <= 80, `${lines.length} lines`);
    assert.doesNotMatch(html, /shell\.js|shell\.css/);
    const blocks = sdkBlocks(html);
    assert.deepEqual(blocks.map((b) => b.mark), ['①', '②', '③']);
    const inBlock = (re: RegExp) => {
        const at = lines.findIndex((l) => re.test(l)) + 1;
        return blocks.findIndex((b) => at >= b.from && at <= b.to);
    };
    // ① in <head>, ② in start(), ③ in end(): each call once, nowhere else.
    assert.equal(inBlock(/<script src="\/g\/g9k\.js"><\/script>/), 0);
    assert.ok(blocks[0].to < lines.findIndex((l) => l.includes('</head>')) + 1);
    assert.equal(inBlock(/G9K\.roundStart\(\);/), 1);
    assert.equal(inBlock(/G9K\.roundEnd\(score\);/), 2);
    assert.equal((html.match(/G9K\./g) ?? []).length, 2);
    assert.equal((html.match(/<script src=/g) ?? []).length, 1);
    const start = lines.findIndex((l) => l.startsWith('function start()')) + 1;
    const end = lines.findIndex((l) => l.startsWith('function end()')) + 1;
    assert.ok(blocks[1].from > start && blocks[1].from < end);
    assert.ok(blocks[2].from > end);
    assert.throws(() => sdkBlocks(html.replace('③ hết', '')));
});

test('the playground shows the example from the game file itself', () => {
    const page = read('src/app/[lang]/playground/test-game/page.tsx');
    assert.match(page, /readFileSync\(join\(process\.cwd\(\), 'public', EXAMPLE_PATH\)/);
    const view = read('src/app/[lang]/playground/test-game/sdk-example.tsx');
    assert.match(view, /overflow-auto/);
    assert.match(view, /download = EXAMPLE_FILE/);
    assert.match(view, /clipboard/);
    const copy = read('src/app/[lang]/playground/copy.ts');
    assert.equal((copy.match(/mistakesTitle:/g) ?? []).length, 2, 'vi and en');
});

test('studio tester fixes from the indie studio test run', () => {
    // A game that already talks from inside the frame is not "blocked from embedding".
    const scan = read('src/components/studio/game-scan.tsx');
    assert.match(scan, /embedded = false/);
    assert.match(scan, /\(embedded \|\| sameSite\)/);
    assert.match(scan, /SCAN_IDS\.map\(\(id\) =>/, 'every check is listed, not only the count');
    assert.doesNotMatch(scan, /game9khub\.vercel\.app/);
    const view = read('src/app/[lang]/playground/test-game/inspector-view.tsx');
    assert.match(view, /embedded=\{events\.length > 0 \|\| raw\.length > 0\}/);
    assert.match(view, /<Manifesto variant="studio" \/>/);
    assert.match(view, /lg:pb-24/);
    const kit = read('src/app/[lang]/playground/test-game/sdk-kit.tsx');
    assert.match(kit, /G9KRoundStart: function \(\) \{ if \(window\.G9K\) G9K\.roundStart\(\); \}/);
    assert.match(kit, /Godot 3[\s\S]*JavaScript\.eval\("if \(window\.G9K\)/);
    assert.match(kit, /Thread Support OFF/);
    assert.doesNotMatch(kit, /vercel\.app/);
    const copy = read('src/app/[lang]/playground/copy.ts');
    assert.equal((copy.match(/G9K\.score\(/g) ?? []).length, 2, 'automatic mode explains G9K.score in vi and en');
    assert.doesNotMatch(copy, /vercel\.app/);
});
