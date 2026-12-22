/**
 * Bản tin Hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.2): a page per finished stage, from the
 * history alone; one look of paper for the site and the games; shared by the card that exists already.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { newsPages } from '../../src/lib/chip/news';
import type { FirstLine } from '../../src/lib/chip/firsts';
import { CHIP_ASK_COPY_EN, CHIP_ASK_COPY_VI } from '../../src/components/chip-ask/copy';

const read = (f: string) => readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
const first = (id: string, at: string): FirstLine => ({ kind: 'game', id, gameSlug: id, title: id, at });

test('each finished stage has its own first times and records, none counted twice', () => {
    const pages = newsPages(
        [{ stage: 2, completedAt: '2027-02-20T00:00:00.000Z' }, { stage: 1, completedAt: '2027-01-20T00:00:00.000Z' }],
        [first('puzzle', '2026-12-20T00:00:00.000Z'), first('racing', '2027-01-20T00:00:00.000Z'), first('sports', '2027-02-01T00:00:00.000Z'), first('quiz', '2027-03-01T00:00:00.000Z')],
        [
            { at: '2026-12-21T00:00:00.000Z', gameSlug: 'a', title: 'A' },
            { at: '2026-12-22T00:00:00.000Z', gameSlug: 'a', title: 'A' },
            { at: '2027-02-02T00:00:00.000Z', gameSlug: 'gone', title: null },
        ]
    );
    assert.deepEqual(pages.map((p) => p.stage), [1, 2]);
    assert.deepEqual(pages[0].firsts.map((f) => f.id), ['puzzle', 'racing'], 'the moment of arrival belongs to the stage');
    assert.deepEqual(pages[1].firsts.map((f) => f.id), ['sports'], 'what comes after waits for the next page');
    assert.deepEqual([pages[0].bests, pages[0].bestGames], [2, [{ gameSlug: 'a', title: 'A' }]]);
    assert.deepEqual([pages[1].bests, pages[1].bestGames], [1, []], 'a game taken off the site is counted, not named');
    assert.deepEqual(newsPages([], [first('puzzle', '2026-12-20T00:00:00.000Z')], []), []);
});

test('one paper: the React page uses the games’ stylesheet and every class of news-page.js', () => {
    const js = read('public/g/news-page.js');
    const tsx = read('src/components/newspaper/newspaper.tsx');
    const classes = new Set([...js.matchAll(/'(news[A-Z]\w+)'/g)].map((m) => m[1]));
    assert.ok(classes.size >= 6);
    for (const c of classes) assert.ok(tsx.includes(`"${c}"`), c);
    assert.match(tsx, /newsPage level\$\{/);
    assert.match(tsx, /href="\/g\/news-page\.css"/);
    for (const tag of ['header', 'time', 'h2', 'figure', 'figcaption', 'section', 'h3', 'ol', 'footer']) assert.match(tsx, new RegExp(`<${tag}[ >]`), tag);
    assert.doesNotMatch(tsx, /dangerouslySetInnerHTML|https?:/);
});

test('shared by the stage card that exists already, with nothing of the page in it', () => {
    const view = read('src/components/chip-ask/journey-news.tsx');
    assert.match(view, /<JourneyShare ship=\{journey\.ship\} stamp=\{stamp\}/);
    assert.doesNotMatch(view, /fetch\(|\.record\(|setInterval|Countdown/);
    assert.doesNotMatch(JSON.stringify([CHIP_ASK_COPY_VI.news, CHIP_ASK_COPY_EN.news]), /hurry|kẻo|đừng bỏ lỡ|chỉ còn|don't miss/i);
});

test('Trước / Sau: one shared slider with its keys and values, no timer, no request, no library', () => {
    const src = read('src/components/before-after/before-after.tsx');
    for (const a of ['role="slider"', 'aria-valuenow={at}', 'aria-valuemin={0}', 'aria-valuemax={100}', 'tabIndex={0}', 'touch-pan-y', 'useState(50)']) assert.ok(src.includes(a), a);
    assert.doesNotMatch(src.replace(/\/\*[\s\S]*?\*\//g, ''), /fetch\(|setTimeout|setInterval|requestAnimationFrame/);
    assert.deepEqual([...src.matchAll(/from '([^']+)'/g)].map((m) => m[1]), ['react']);
});
