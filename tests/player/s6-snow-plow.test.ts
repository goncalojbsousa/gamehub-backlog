import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isOwnGame, OWN_GAME_SKILLS, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';

// S6: "Xe ủi tuyết", game 3D một người chơi trong kho game nhà làm.
// docs/nghiep-vu/18-game-xe-ui-tuyet.md
const ID = 'g9k-xe-ui-tuyet';
const FILES = ['public/g/snow-plow.html', 'public/g/snow-plow.js', 'public/g/snow-plow.css'];
const read = (f: string) => readFileSync(f, 'utf8');

test('the snow plow files exist, with three.js r128 and its licence kept on the site', () => {
    for (const f of [...FILES, 'public/g/vendor/three-r128.min.js', 'public/g/vendor/three-r128.LICENSE.txt', 'public/g/covers/snow-plow.png']) {
        assert.ok(existsSync(f), f);
    }
    const three = read('public/g/vendor/three-r128.min.js');
    assert.match(three.slice(0, 400), /Three\.js Authors/);
    assert.match(three, /REVISION="128"|REVISION = "128"|"128"/);
    assert.match(read('public/g/vendor/three-r128.LICENSE.txt'), /MIT License/);
    // The app keeps its own three.js for the group planet; r128 is not a dependency.
    const pkg = JSON.parse(read('package.json'));
    assert.notEqual(pkg.dependencies.three, '0.128.0');
    // A cover the size of a card, not a full screenshot.
    assert.ok(statSync('public/g/covers/snow-plow.png').size < 400_000);
});

test('the page loads only files from this site, in order: g9k.js, three.js, the game', () => {
    const html = read('public/g/snow-plow.html');
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'vendor/three-r128.min.js', 'snow-plow.js']);
    assert.match(html, /<link rel="preload" href="vendor\/three-r128\.min\.js" as="script"/);
    assert.match(html, /<html lang="vi">/);
    for (const f of FILES) {
        const text = read(f);
        assert.doesNotMatch(text, /cdnjs|unpkg|jsdelivr|googleapis|gstatic/i, `${f} calls a CDN`);
        // Every absolute URL in a game file would be a request to someone else's server.
        assert.doesNotMatch(text.replace(/github\.com\/xuankhanh1612\/3D-Cozy-Snow-Plow-Game/g, ''), /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
    }
});

test('no multiplayer, server, storage or AI code came along', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /localStorage/, /sessionStorage/, /\bmpSend/, /gemini|genai/i, /\/src\/qr\.ts/, /join code|room code|mp-modal/i]) {
            assert.doesNotMatch(text, banned, `${f} still has ${banned}`);
        }
    }
});

test('the game reports each round and its score to Game9K', () => {
    const js = read('public/g/snow-plow.js');
    assert.match(js, /window\.G9K/);
    assert.match(js, /g9k\.roundStart\(\)/);
    assert.match(js, /g9k\.roundEnd\(score\)/);
    assert.match(js, /g9k\.score\(/);
    // Three minutes a round; stopping early still divides by the full round.
    assert.match(js, /const ROUND_SEC = 180;/);
    assert.match(js, /Math\.round\(\(snow \* ROUND_SEC\) \/ Math\.max\(sec, ROUND_SEC\)\)/);
    // Lower quality on slow phones.
    assert.match(js, /const QUALITY = /);
    assert.match(js, /function degradeOnce\(\)/);
    assert.match(js, /webglcontextlost/);
});

test('the own-games entry is valid and has skills', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g, 'missing own game');
    assert.equal(g.url, '/g/snow-plow.html');
    assert.equal(g.image, '/g/covers/snow-plow.png');
    assert.equal(g.category, 'arcade');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'LOGIC']);
    assert.equal(playPath(ID), `/play/${ID}`);
    assert.ok(g.description.length > 40 && g.description.length < 300);
    // The migration that puts it on the shelf.
    const sql = read('prisma/migrations/20261224090000_own_game_snow_plow/migration.sql');
    assert.match(sql, /'g9k-xe-ui-tuyet', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});
