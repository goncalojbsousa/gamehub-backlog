/**
 * Menu của Chip (chủ dự án 20/12/2026, docs/nghiep-vu/61-menu-cua-chip.md).
 *
 *  - "Chip" is a main menu entry, current on every /chip/* page and nowhere else;
 *  - the entries: Chip's pages (English paths), then "Hỏi Chip" and
 *    "Phóng sao", which call the features already there (the chat event, the
 *    9KShip in the corner), no new page;
 *  - the words in all 12 languages, "Chip" in Latin letters;
 *  - light: the dropdown and the menu panel are import()ed, never in a page's first load;
 *  - the tab bar sits on the eleven Chip pages.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { NAV_ITEMS, activeNav } from '../../src/lib/activeNav';
import { CHIP_ACTIONS, CHIP_PAGES, SHIP_PAGES, chipPageOf } from '../../src/lib/chip/menu';

const root = path.resolve(__dirname, '../..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8');
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

test('Chip is a main menu entry, current on every page under /chip and nowhere else', () => {
    assert.ok(NAV_ITEMS.some((i) => i.href === '/chip'));
    for (const p of ['/chip', '/chip/home', '/chip/garage', '/chip/station', '/chip/family', '/chip/bakery', '/chip/holiday-card', '/chip/quiz', '/chip/stickers', '/chip/tv', '/chip/how-far']) assert.equal(activeNav(p), '/chip', p);
    assert.equal(activeNav('/family'), '/family', '/family is the family hub, not Họ nhà Cún');
    assert.equal(activeNav('/chipper'), null);
    assert.equal(chipPageOf('/chip'), '/chip');
    assert.equal(chipPageOf('/chip/garage'), '/chip/garage');
    assert.equal(chipPageOf('/chip/family'), '/chip/family');
    assert.equal(chipPageOf('/chip/holiday-card'), '/chip/holiday-card');
    assert.equal(chipPageOf('/chip/quiz'), '/chip/quiz');
    assert.equal(chipPageOf('/chip/stickers'), '/chip/stickers');
    assert.equal(chipPageOf('/chip/how-far'), '/chip/how-far');
    assert.equal(chipPageOf('/family'), null);
});

test('the entries: eleven Chip pages with English paths, then the two features', () => {
    assert.deepEqual(
        CHIP_PAGES.map((p) => p.href),
        ['/chip', '/chip/home', '/chip/garage', '/chip/station', '/chip/family', '/chip/bakery', '/chip/holiday-card', '/chip/quiz', '/chip/stickers', '/chip/tv', '/chip/how-far'],
    );
    for (const p of CHIP_PAGES) assert.match(p.href, /^\/chip(\/[a-z-]+)?$/);
    assert.deepEqual(
        CHIP_ACTIONS.map((a) => a.id),
        ['ask', 'ship'],
    );
    // Every page has its own route.
    for (const p of CHIP_PAGES) read(`src/app/[lang]${p.href}/page.tsx`);
    assert.deepEqual(SHIP_PAGES, ['/', '/play']);
});

test('the features are the ones on the page: the chat event and the 9KShip, no new page', () => {
    const menu = read('src/components/navbar/chip-menu.tsx');
    assert.match(menu, /CHAT_OPEN_EVENT/);
    assert.match(menu, /CHAT_HIDDEN/);
    // The ship is always there since 21/12/2026: no tucked ship to bring back first.
    assert.doesNotMatch(menu, /chip-ship-untuck/);
    assert.match(menu, /\[data-testid=chip-ship\]/);
    // Fallbacks are existing pages.
    assert.match(menu, /'\/search' : '\/play'/);
    // The ship's corner is the home page and /play, as mounted there.
    assert.match(read('src/app/[lang]/home.tsx'), /<ChipShipCorner \/>/);
    assert.match(read('src/app/[lang]/play/play-arcade.tsx'), /<ChipShipCorner \/>/);
    assert.match(read('src/components/chat/chat-launcher.tsx'), /export const CHAT_HIDDEN/);
});

test('the words exist in all 12 languages and keep "Chip" in Latin letters', () => {
    const keys = ['nav.chip', 'nav.chip.menu', 'nav.chip.pages', ...CHIP_PAGES.map((p) => p.label), ...CHIP_ACTIONS.map((a) => a.label)];
    for (const code of LOCALES) {
        const file = read(`src/constants/i18n/${code}.ts`);
        for (const key of keys) {
            const m = file.match(new RegExp(`"${key.replace(/\./g, '\\.')}":\\s*\\n?\\s*"([^"]+)"`));
            assert.ok(m, `${code}: ${key}`);
            assert.doesNotMatch(m[1], /Chíp/, `${code}: ${key}`);
        }
        assert.match(file, /"nav\.chip":\s*\n?\s*"Chip"/, `${code}: the entry is "Chip"`);
        assert.match(file, /"nav\.chip\.ask":\s*\n?\s*"[^"]*Chip[^"]*"/, `${code}: Hỏi Chip names Chip`);
    }
});

test('light: the dropdown and the menu panel load later, the bar carries no Chip words', () => {
    const links = read('src/components/navbar/navbar-links.tsx');
    assert.doesNotMatch(links, /^import (?!type)[^;]*['"]@\/src\/components\/navbar\/(chip-menu|navbar-menu)['"]/m);
    assert.match(links, /import\("@\/src\/components\/navbar\/navbar-menu"\)/);
    assert.match(links, /import\("@\/src\/components\/navbar\/chip-menu"\)/);
    // No 'nav.chip.*' key in the bar: those words travel with the lazy menu.
    assert.doesNotMatch(links, /nav\.chip\./);
    assert.doesNotMatch(links, /@\/src\/lib\/chip\/menu/);
});

test('keyboard and ARIA of the dropdown', () => {
    const links = read('src/components/navbar/navbar-links.tsx');
    assert.match(links, /aria-haspopup="menu"/);
    assert.match(links, /aria-expanded=\{chipOpen !== null\}/);
    assert.match(links, /'ArrowDown'/);
    const menu = read('src/components/navbar/chip-menu.tsx');
    assert.match(menu, /role="menu"/);
    for (const key of ['Escape', 'Tab', 'ArrowDown', 'ArrowUp', 'Home', 'End']) assert.match(menu, new RegExp(key));
    const panel = read('src/components/navbar/navbar-menu.tsx');
    assert.match(panel, /aria-controls="chip-menu-group"/);
    assert.match(panel, /min-h-12/);
});

test('the tab bar is on the eleven Chip pages', () => {
    for (const p of CHIP_PAGES) {
        const page = read(`src/app/[lang]${p.href}/page.tsx`);
        assert.match(page, new RegExp(`<ChipTabs current="${p.href}"`), p.href);
    }
    const tabs = read('src/components/chip/chip-tabs.tsx');
    assert.match(tabs, /overflow-x-auto/);
    assert.match(tabs, /aria-current=\{on \? 'page' : undefined\}/);
});

test('a lazy navbar part cut short by a page change is caught, not thrown (WebKit ChunkLoadError)', () => {
    const links = read('src/components/navbar/navbar-links.tsx');
    // The idle import of the menu panels: a failure is swallowed and the next press asks again.
    assert.match(links, /load\(\)\.then\(\(c\) => setComp\(\(\) => c\), \(\) => \{\}\)/);
    assert.doesNotMatch(links, /void load\(\)\.then/);
    // The guest age sheet falls back to nothing rather than an error.
    assert.match(links, /import\("@\/src\/components\/age\/guest-age-ask"\)\.catch\(/);
});
