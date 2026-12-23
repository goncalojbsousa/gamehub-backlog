/** "Game sức khoẻ" beside a game and "Bài khác của Chip" above every footer (owner, 23/12/2026; doc 94 §4). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { HEALTH_GAMES, RETIRED_OWN_GAMES, ownGames } from '@/src/data/own-games';
import { NEWS, guideOf, stripNews } from '@/src/lib/news/articles';

const ROOT = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

test('the health games are live own games with a small cover', () => {
    assert.ok(HEALTH_GAMES.length >= 6);
    assert.equal(new Set(HEALTH_GAMES).size, HEALTH_GAMES.length);
    for (const id of HEALTH_GAMES) {
        const game = ownGames.find((g) => g.id === id);
        assert.ok(game, id);
        assert.ok(!RETIRED_OWN_GAMES.has(id), `${id} is retired`);
        assert.ok(existsSync(path.join(ROOT, 'public', game.image.replace(/\.png$/, '-320.webp'))), `${id}: small cover`);
    }
});

test('the articles at the end of a page: the guide of the game first, no article twice', () => {
    for (const id of [...HEALTH_GAMES, 'g9k-2048']) {
        const list = stripNews(id, 4);
        assert.equal(list[0], guideOf(id), `${id}: its guide first`);
        assert.equal(new Set(list.map((n) => n.slug)).size, 4);
    }
    // A game without a guide, and every other page: published articles about different things.
    for (const id of ['no-such-game', null]) {
        const list = stripNews(id, 4);
        assert.equal(new Set(list.map((n) => n.topic)).size, 4);
        assert.equal(list[0], NEWS[0], 'the newest first');
        assert.ok(list.every((n) => !n.draft));
    }
});

test('the articles stay on the server: the slot and the footer import no article', () => {
    for (const file of ['src/components/news/news-slot.tsx', 'src/components/footer.tsx']) assert.doesNotMatch(read(file), /from ['"][^'"]*(lib\/news|news-strip)/, file);
    for (const file of ['src/components/news/news-strip.tsx', 'src/components/play/health-games.tsx']) assert.doesNotMatch(read(file), /^['"]use client/m, file);
});

test('loading screens leave the articles out, so they do not flash before the page', () => {
    const files = readdirSync(path.join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter((f) => /(^|\/)(loading|[\w-]*skeleton)\.tsx$/.test(f));
    const withFooter = files.filter((f) => read(`src/${f}`).includes('<Footer'));
    assert.ok(withFooter.length >= 5);
    for (const f of withFooter) assert.match(read(`src/${f}`), /<Footer news=\{null\} \/>/, f);
});
