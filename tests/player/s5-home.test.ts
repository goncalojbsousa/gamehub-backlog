/** S5 · Trang chủ N1 (docs/nghiep-vu/19-trang-chu-n1.md): group strip, verified row, verified marks. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { PlayComboGame } from '../../src/data/playcombo';
import { verifiedRow, VERIFIED_ROW_SIZE } from '../../src/lib/shelves/verified';
import { pickStripGroup, stripHref, weekPercent, type ApiGroup } from '../../src/components/home/group-strip-model';
import vi from '../../src/constants/i18n/vi';

const ROOT = path.resolve(__dirname, '../..');
const read = (p: string) => readFileSync(path.join(ROOT, p), 'utf8');
const game = (id: string, category: PlayComboGame['category'] = 'puzzle'): PlayComboGame => ({ id, title: id, url: `https://x/${id}`, image: '', description: '', category });

test('verified row: newest verification first, only games on the shelf, no duplicates', () => {
    const games = [game('a'), game('b'), game('c')];
    assert.deepEqual(verifiedRow(['c', 'gone', 'a', 'c'], games).map((g) => g.id), ['c', 'a']);
});

test('verified row: nothing verified, or nothing playable, is an empty row (the row is left out)', () => {
    assert.deepEqual(verifiedRow([], [game('a')]), []);
    assert.deepEqual(verifiedRow(['hidden'], [game('a')]), []);
});

test('verified row: games above the home page age are left out, size capped', () => {
    assert.deepEqual(verifiedRow(['a', 'b'], [game('a'), game('b')], { b: '18+' }).map((g) => g.id), ['a']);
    const many = Array.from({ length: 30 }, (_, i) => game(`g${i}`));
    assert.equal(verifiedRow(many.map((g) => g.id), many).length, VERIFIED_ROW_SIZE);
});

const planet = (xp: number, goal: number, reached = false) => ({ level: 2, pos: { x: 12, y: -4, z: 7 }, theme: 'autumn', week: { xp, goal, reached, daysLeft: 4 } });
const group = (id: string, p: ApiGroup['planet'], kind = 'FRIENDS'): ApiGroup => ({ id, name: `Nhóm ${id}`, kind, members: 8, planet: p });

test('group strip: no groups, or no planet, shows nothing', () => {
    assert.equal(pickStripGroup([], []), null);
    assert.equal(pickStripGroup(undefined, undefined), null);
    assert.equal(pickStripGroup([group('a', null)], []), null);
});

test('group strip: the first group still short of its weekly goal, with its streak', () => {
    const g = pickStripGroup([group('a', planet(500, 500, true)), group('b', planet(1240, 2000)), group('c', planet(0, 500))], [
        { groupId: 'b', streak: { days: 12 } },
    ]);
    assert.equal(g?.id, 'b');
    assert.equal(g?.streak, 12);
    // A1: old random coordinates are no longer shown; the place is the stage's real body (AU).
    assert.equal(g?.pos, null);
    assert.equal(g?.place, null);
    assert.equal(weekPercent(g!), 62);
});

test('group strip: every goal reached falls back to the first group; missing streak is 0', () => {
    const g = pickStripGroup([group('a', planet(600, 500, true)), group('b', planet(700, 500, true))], undefined);
    assert.equal(g?.id, 'a');
    assert.equal(g?.streak, 0);
    assert.equal(weekPercent(g!), 100);
});

test('group strip: family groups open /family/[id], friend groups /friends/[id]', () => {
    assert.equal(stripHref({ id: 'f1', family: true }), '/family/f1');
    assert.equal(stripHref({ id: 'g1', family: false }), '/friends/g1');
    assert.equal(pickStripGroup([group('x', planet(1, 2), 'FAMILY')], [])?.family, true);
});

test('group strip: the bar stays within 0..100', () => {
    assert.equal(weekPercent({ xp: 5000, goal: 500, reached: false }), 100);
    assert.equal(weekPercent({ xp: 10, goal: 0, reached: false }), 0);
});

test('group strip keeps no member names (privacy) and is at most 80px tall', () => {
    const model = read('src/components/home/group-strip-model.ts');
    assert.doesNotMatch(model, /nickname|email/);
    const view = read('src/components/home/group-strip.tsx');
    assert.match(view, /h-\[72px\]/);
    assert.match(view, /sm:h-20/); // 80px
    assert.doesNotMatch(view, /\bh-(2[1-9]|[3-9]\d)\b/);
});

test('guests download and request nothing for the strip; it loads lazily', () => {
    const loader = read('src/components/home/group-strip-loader.tsx');
    assert.match(loader, /dynamic\(\(\) => import\('\.\/group-strip'\)/);
    assert.match(loader, /ssr: false/);
    assert.match(loader, /if \(!isAuthenticated\)/);
    assert.match(loader, /requestIdleCallback/);
    const home = read('src/app/[lang]/home.tsx');
    assert.doesNotMatch(home, /from "@\/src\/components\/home\/group-strip"/);
});

test('verified marks come from one server list, no request per card', () => {
    const page = read('src/app/[lang]/page.tsx');
    assert.match(page, /expertVerifiedSlugs\(\)/);
    for (const f of ['src/components/home/verified.tsx', 'src/components/home/game-rail.tsx', 'src/components/home/rail.tsx', 'src/components/play/game-tile.tsx', 'src/components/home/verified-rail.tsx']) {
        assert.doesNotMatch(read(f), /fetch\(/, f);
    }
    // The row comes after the event row.
    const home = read('src/app/[lang]/home.tsx');
    assert.ok(home.indexOf('<SeasonRail') < home.indexOf('<VerifiedRail'));
    assert.ok(home.indexOf('<FeaturedMosaic') < home.indexOf('<GroupStripLoader'));
});

test('S5 keys exist in all 12 languages', () => {
    for (const k of ['s5.verifiedRow', 's5.verifiedSub', 's5.stripFriends', 's5.stripFamily'] as const) {
        assert.ok(vi[k], k);
    }
    for (const lang of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const src = read(`src/constants/i18n/${lang}.ts`);
        for (const k of ['s5.verifiedRow', 's5.verifiedSub', 's5.stripFriends', 's5.stripFamily']) assert.ok(src.includes(`"${k}"`), `${lang} ${k}`);
        assert.ok(src.includes('{days}'), lang);
    }
});
