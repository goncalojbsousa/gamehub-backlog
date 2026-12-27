/**
 * Kệ "Mới lên kệ" và nhãn "Mới" trên ô game chỉ đọc đúng một ô: `added`
 * (`src/lib/shelves/home.ts` `FRESH_DAYS`, `isNewGame` trong `src/lib/shelves/shared.ts`).
 *
 * Ngày 27/12/2026 chủ dự án đo thật trên game9k.com: Ngọc Lục Giác đã lên production
 * (PR #495) mà không có mặt ở rail nào, kể cả rail "Mới lên kệ", vì 61 game tự làm đều
 * để trống ô đó — `added` thiếu thì mốc thành 0 và game không bao giờ được coi là mới.
 * docs/nghiep-vu/147-khung-lam-game-tu-mau-nguon-mo.md, mục 10.
 */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { catalogueLists } from '../../src/lib/shelves/home';
import { vnDay } from '../../src/lib/player/ids';
import { RAIL_NEW_DAYS, SELECTION_OPENED, isNewGame } from '../../src/lib/shelves/shared';

/** Ngày chủ dự án báo lỗi: kệ được tính tại ngày này. */
const DAY = '2026-12-27';

test('every own game says the day it went on the shelf', () => {
    assert.ok(ownGames.length > 0);
    for (const g of ownGames) {
        assert.match(g.added ?? '', /^\d{4}-\d{2}-\d{2}$/, `${g.id}: added must be a YYYY-MM-DD day`);
        // Earlier than the opening batch or later than today: a typo, not a launch day.
        assert.ok(g.added >= SELECTION_OPENED, `${g.id}: added ${g.added} is before the selection opened`);
        assert.ok(g.added <= vnDay(), `${g.id}: added ${g.added} is in the future`);
    }
});

test('the shelf reads the date through the catalogue, not just the own-game file', () => {
    // playComboGames takes own games first, so a date only works if it survives into the catalogue.
    for (const g of ownGames) {
        assert.equal(getPlayComboGame(g.id)?.added, g.added, `${g.id}: added lost on the way to the catalogue`);
    }
});

test('own games reach the "Mới lên kệ" shelf while they are still new', () => {
    const fresh = catalogueLists('ALL', new Date(`${DAY}T12:00:00Z`)).fresh ?? [];
    const own = new Set(ownGames.map((g) => g.id));
    const onShelf = fresh.filter((id) => own.has(id));
    assert.ok(onShelf.length >= 50, `only ${onShelf.length} own games on the shelf`);
    assert.ok(onShelf.includes('g9k-hex-gems'), 'Ngọc Lục Giác still missing from the shelf');
    // The five games of the opening batch are the catalogue, not news (SELECTION_OPENED).
    assert.equal(ownGames.filter((g) => g.added <= SELECTION_OPENED).length, 5);
});

test('a date older than 30 days takes an own game off the shelf again', () => {
    const own = new Set(ownGames.map((g) => g.id));
    const newest = Math.max(...ownGames.map((g) => Date.parse(g.added)));
    const later = (catalogueLists('ALL', new Date(newest + 31 * 86_400_000)).fresh ?? []).filter((id) => own.has(id));
    assert.deepEqual(later, [], 'every own game stayed "new" too long');
});

test('"Mới lên kệ" reads newest first', () => {
    const fresh = catalogueLists('ALL', new Date(`${DAY}T12:00:00Z`)).fresh ?? [];
    const days = fresh.map((id) => getPlayComboGame(id)!).filter((g) => !g.url.includes('htmlgames')).map((g) => g.added!);
    assert.deepEqual(days, [...days].sort().reverse());
});

test('a rail tile says "Mới" for 14 days', () => {
    const game = { added: '2026-12-27' };
    assert.equal(isNewGame(game, '2027-01-09', RAIL_NEW_DAYS), true);
    assert.equal(isNewGame(game, '2027-01-10', RAIL_NEW_DAYS), false);
});
