/** /gamification (docs/nghiep-vu/160-nang-cap-trang-hanh-trinh.md): what comes first, the badge order, the XP list by day. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { computeDataBadges, nearestFirst } from '../../src/lib/player/badges';
import { ledgerDays, type LedgerRow } from '../../src/lib/player/ledger-days';

const read = (p: string) => readFileSync(p, 'utf8');
const VIEW = read('src/app/[lang]/gamification/gamification-view.tsx');

test('the page answers "where am I" and "what now" before the map; reference blocks come last', () => {
    const at = ['<ProgressPanel', '<TodayPanel', '<JourneyMap', '<BadgesPanel', '<GamesPanel', '<RulesPanel', 'id="family"'].map((x) => VIEW.indexOf(x));
    assert.ok(at.every((n) => n > 0));
    assert.deepEqual(at, [...at].sort((a, b) => a - b));
    // The map brings two more pages' words: it must stay out of the first load.
    assert.match(VIEW, /dynamic\(\(\) => import\('\.\/journey-map\/journey-map'\)/);
    // A page left open does not ask the server on a timer.
    assert.doesNotMatch(VIEW, /setInterval/);
});

test('the badge wall is given every number the badges are made of', () => {
    const panel = read('src/components/progress/badges-panel.tsx');
    const metrics = [...read('src/lib/player/badges.ts').matchAll(/metric: '(\w+)'/g)].map((m) => m[1]);
    assert.ok(metrics.length >= 12);
    // "Đêm Giáng Sinh" (loveSeasonChapters) was sent by the server and dropped here until 31/12/2026.
    for (const m of metrics) assert.match(panel, new RegExp(`\\b${m}: progress\\?\\.`), m);
});

test('badges: closest to the next star first, then complete ones, then the ones not started, in their own order', () => {
    const all = computeDataBadges({ gamesPlayed: 14, longestStreak: 6, personalBests: 0, qualifiedReferrals: 0, christmas2026Days: 10, chipCareDays: 0 });
    assert.deepEqual(nearestFirst(all).map((b) => b.id), ['persistent', 'explorer', 'christmas2026', 'recorder', 'guide', 'chipFriend']);
    const fresh = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 });
    assert.deepEqual(nearestFirst(fresh), fresh);
});

test('the XP list: one group per day of the player’s clock, in the order given', () => {
    const now = new Date(2026, 11, 31, 15, 0), row = (id: number, at: Date): LedgerRow => ({ id, eventType: 'ROUND_FINISHED', xp: 2, playComboId: null, createdAt: at.toISOString() });
    const days = ledgerDays([row(5, new Date(2027, 0, 1, 0, 1)), row(4, new Date(2026, 11, 31, 0, 0)), row(3, new Date(2026, 11, 30, 23, 59)), row(2, new Date(2026, 11, 30, 1, 0)), row(1, new Date(2026, 11, 1, 9, 0))], now);
    assert.deepEqual(days.map((d) => [d.ago, d.rows.map((r) => r.id)]), [[0, [5, 4]], [1, [3, 2]], [30, [1]]]);
    assert.deepEqual(ledgerDays([], now), []);
});

test('an error on "Nhiệm vụ hôm nay" is said in words, never with the server’s own text', () => {
    assert.doesNotMatch(read('src/components/progress/today-panel.tsx'), /\{error\}|statusText|body\?\.error/);
});

test('numbers not known yet are never drawn as level 1 and zeros', () => {
    for (const f of ['src/components/progress/progress-panel.tsx', 'src/components/progress/today-panel.tsx', 'src/components/progress/badges-panel.tsx', 'src/app/[lang]/gamification/journey-map/journey-map.tsx'])
        assert.match(read(f), /= useProgressState\(\)/, f);
    // The month's badge is not named "Huy hiệu …" while its month is unknown.
    assert.doesNotMatch(read('src/components/progress/today-panel.tsx'), /'…'/);
});

test('the map’s links open the shelf they name', () => {
    const tabs = /TABS[^=]*= \[([^\]]+)\]/.exec(read('src/lib/chip-items/catalog.ts'))?.[1] ?? '';
    const asked = [...read('src/app/[lang]/gamification/journey-map/journey-map.tsx').matchAll(/\/chip\/garage#(\w+)/g)].map((m) => m[1]);
    assert.deepEqual(asked, ['ship', 'vehicles']);
    for (const id of asked) assert.ok(tabs.includes(`'${id}'`), id);
    assert.match(read('src/app/[lang]/chip/garage/garage-view.tsx'), /window\.location\.hash/);
});
