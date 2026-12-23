/** "Game giáo dục" beside a game and "Bài khác của Chip" above every footer (owner, 23/12/2026; doc 94 §4). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { minAge } from '@/src/data/age-ratings';
import { EDUCATION_GAMES, EDU_SUBJECTS, eduFor, eduPath } from '@/src/data/education';
import { RETIRED_OWN_GAMES } from '@/src/data/own-games';
import { isRemovedGame } from '@/src/data/playcombo';
import { translations } from '@/src/constants/translations';
import { playableGames } from '@/src/lib/catalog/studio';
import { sitemapEntries } from '@/src/lib/seo/sitemap-data';
import { educationGames } from '@/src/lib/shelves/education';
import { NEWS, guideOf, stripNews } from '@/src/lib/news/articles';

const ROOT = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

test('the learning games are real, playable, safe, and each has one subject', async () => {
    const all = Object.values(EDUCATION_GAMES).flat();
    assert.equal(new Set(all).size, all.length, 'one subject per game');
    const playable = new Map((await playableGames()).map((g) => [g.id, g]));
    for (const id of all) {
        const game = playable.get(id);
        assert.ok(game, `${id} is in the catalogue`);
        assert.ok(!RETIRED_OWN_GAMES.has(id) && !isRemovedGame(game), `${id} is on the shelf`);
        assert.equal(minAge(game), 0, `${id} is for everyone`);
    }
    // Physics opened on 23/12/2026 with one game; the next two are on their way (doc 113). Back to 2 when one of them lands.
    for (const subject of EDU_SUBJECTS) assert.ok(EDUCATION_GAMES[subject].length >= (subject === 'physics' ? 1 : 2), subject);
    assert.ok(all.some((id) => !id.startsWith('g9k-')), 'the portal selects: not only our own games');
    const pages = (await sitemapEntries('pages')).map((e) => new URL(e.loc).pathname);
    for (const s of [null, ...EDU_SUBJECTS]) assert.ok(pages.includes(eduPath(s)), eduPath(s));
});

test('the side column: the subject of the game on the page first, never that game; else the subjects in turn', async () => {
    const games = await educationGames();
    const body = eduFor(games, 'g9k-chip-runner', 6);
    assert.deepEqual([...new Set(body.map((g) => g.subject))], ['health']);
    assert.ok(!body.some((g) => g.id === 'g9k-chip-runner'));
    const chem = eduFor(games, 'g9k-molecule-lab', 6);
    assert.equal(chem[0].id, 'g9k-carbon-chain');
    assert.equal(chem.length, 6);
    assert.deepEqual(eduFor(games, null, EDU_SUBJECTS.length).map((g) => g.subject), [...EDU_SUBJECTS]);
    assert.ok(games.every((g) => g.description === ''), 'no description reaches the page');
});

test('the section is called "Bài Viết từ Chip", "News" in English, at the same address', () => {
    assert.equal(translations.vi['nav.chip.news'], 'Bài Viết từ Chip');
    assert.equal(translations.vi['news.all'], 'Xem tất cả Bài Viết từ Chip');
    assert.equal(translations.en['nav.chip.news'], 'News');
    assert.equal(translations.en['news.all'], 'All News');
    for (const text of [...Object.values(translations.vi), ...NEWS.flatMap((n) => [n.vi.title, n.vi.dek, n.vi.dare])]) assert.doesNotMatch(text, /Tin của Chip|tạp chí|thông tấn|to[àa] soạn|phóng viên|thời sự/i);
});

test('the articles at the end of a page: the guide of the game first, no article twice', () => {
    for (const id of [...EDUCATION_GAMES.health, 'g9k-2048']) {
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
    for (const file of ['src/components/news/news-strip.tsx', 'src/components/play/education-games.tsx']) assert.doesNotMatch(read(file), /^['"]use client/m, file);
});

test('loading screens leave the articles out, so they do not flash before the page', () => {
    const files = readdirSync(path.join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter((f) => /(^|\/)(loading|[\w-]*skeleton)\.tsx$/.test(f));
    const withFooter = files.filter((f) => read(`src/${f}`).includes('<Footer'));
    assert.ok(withFooter.length >= 5);
    for (const f of withFooter) assert.match(read(`src/${f}`), /<Footer news=\{null\} \/>/, f);
});
