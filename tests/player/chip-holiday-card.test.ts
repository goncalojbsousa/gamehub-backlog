/**
 * Thiệp Giáng sinh 3D của Chip (chủ dự án 25/12/2026, docs/nghiep-vu/141-thiep-giang-sinh-cua-chip.md).
 *
 * The card is the standalone app in public/g/holiday-card/, framed by
 * /chip/holiday-card (the newest tab of Chip's menu). What is checked here:
 *  - the credit reads "Built by: Game9K" and names nobody else;
 *  - no Claude-artifact machinery survives (window.claude, publish-the-HTML,
 *    the template link): cards are sealed per card, kept in this browser's
 *    localStorage, and the share link carries the sealed card in its
 *    fragment (#c.<token>) so a friend's device can open it;
 *  - nothing comes from a CDN: three/postprocessing/n8ao and the fonts are
 *    vendored next to the page, like the other /g/ games;
 *  - the /chip page exists, sits in the tab bar, in the sitemap and in SEO.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { SITEMAP_PAGES } from '../../src/lib/seo/sitemap';
import { SEO_PATHS, seoPageOf } from '../../src/lib/seo/pages';
import { CHIP_PAGES } from '../../src/lib/chip/menu';
import { excludedPath } from '../../src/lib/clarity/policy';
import { languagePaths } from '../../src/lib/seo/alternates';
import { localeAction } from '../../src/lib/i18n/locale-route';

const root = path.resolve(__dirname, '../..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8');
const card = read('public/g/holiday-card/index.html');

test('the credit is Built by: Game9K, and names nobody else', () => {
    assert.match(card, /<p class="credit">Built by: Game9K<\/p>/);
    assert.doesNotMatch(card, /Peter\s*Yang|PeterYangYT|Built by:<\/b>|By:\s*<a[^>]*youtube/i);
});

test('no Claude artifact machinery: no claude host, no publish, no template link', () => {
    assert.doesNotMatch(card, /claude\.ai|window\.claude|claude\.use\(|art\.publish|TEMPLATE_URL|TEMPLATE_FP|buildDoc|shareUrl/);
});

test('cards live in this browser and travel sealed in the link fragment', () => {
    assert.match(card, /g9k-holiday-card-v1/);
    assert.doesNotMatch(card, /hc-store/);
    assert.match(card, /'#c\.' \+/);
    assert.match(card, /cardFromToken/);
    assert.match(card, /async function seal\(/, 'the per-card AES-GCM seal is kept');
    assert.match(card, /async function unseal\(/);
});

test('self-contained like the other /g/ games: vendored three, effects and fonts, no CDN', () => {
    assert.doesNotMatch(card, /cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/);
    assert.match(card, /"three":"\.\.\/vendor\/holiday-card\/three\.module\.min\.js"/);
    assert.match(card, /"postprocessing":"\.\.\/vendor\/holiday-card\/postprocessing\.js"/);
    assert.match(card, /"n8ao":"\.\.\/vendor\/holiday-card\/N8AO\.js"/);
    assert.match(card, /url\(\.\.\/vendor\/holiday-card\/fonts\/baloo-2-vietnamese-700-normal\.woff2\)/);
    assert.match(card, /url\(\.\.\/vendor\/holiday-card\/fonts\/patrick-hand-vietnamese-400-normal\.woff2\)/);
    assert.match(card, /url\(\.\.\/vendor\/holiday-card\/fonts\/be-vietnam-pro-vietnamese-600-normal\.woff2\)/);
    for (const f of [
        'three.module.min.js',
        'postprocessing.js',
        'N8AO.js',
        'addons/environments/RoomEnvironment.js',
        'addons/postprocessing/Pass.js',
        'three.LICENSE.txt',
        'fonts/baloo-2-vietnamese-700-normal.woff2',
        'fonts/patrick-hand-vietnamese-400-normal.woff2',
        'fonts/be-vietnam-pro-vietnamese-600-normal.woff2',
        'fonts/baloo-2.LICENSE.txt',
    ]) {
        assert.ok(existsSync(path.join(root, 'public/g/vendor/holiday-card', f)), f);
    }
});

test('the page: Chip tab, framed app, hash of a friend link forwarded into the frame', () => {
    const page = read('src/app/[lang]/chip/holiday-card/page.tsx');
    assert.match(page, /<ChipTabs current="\/chip\/holiday-card"/);
    const frame = read('src/app/[lang]/chip/holiday-card/holiday-card-frame.tsx');
    assert.match(frame, /\/g\/holiday-card\/index\.html/);
    assert.match(frame, /window\.location\.hash/);
    assert.match(frame, /hashchange/);
});

test('in Chip\u2019s menu, the sitemap and SEO', () => {
    assert.ok(CHIP_PAGES.some((p) => p.href === '/chip/holiday-card' && p.label === 'nav.chip.holidayCard'));
    assert.ok((SITEMAP_PAGES as readonly string[]).includes('/chip/holiday-card'));
    assert.equal(SEO_PATHS.chipHolidayCard, '/chip/holiday-card');
    assert.equal(seoPageOf('/chip/holiday-card'), 'chipHolidayCard');
});

test('review round: no photo upload, sealed cards never trust the JSON inside', () => {
    // No personal-photo box in the maker: a photo in a link would need
    // server storage and moderation, and a 235 KB photo made a ~427k-char link.
    assert.doesNotMatch(card, /f-photo|takePhoto|syncPhoto|Thêm ảnh/);
    // unseal coerces every field and takes a photo only from the sealed
    // byte section — never a URL from the JSON (a crafted token once made
    // the recipient's browser load an attacker's tracker).
    assert.match(card, /const str = \(v, max\) => typeof v === 'string'/);
    assert.match(card, /raw\.msg/);
    assert.doesNotMatch(card, /raw\.photo/);
    assert.match(card, /card\.photo = 'data:image\/jpeg;base64,'/, 'a photo comes only from the sealed bytes');
    assert.match(card, /!card\.photo\.startsWith\('data:image\/'\)/, 'photoFor refuses anything but the sample or a data: image');
});

test('review round: the card speaks Vietnamese only', () => {
    assert.doesNotMatch(card, /Dear |Tap anywhere to go back|Your message will appear|Make another card|Happy Holidays'|Happy New Year'|Merry Christmas/);
});

test('review round: Vietnamese-only page, 3D behind the Mở thiệp button, Clarity out', () => {
    assert.deepEqual(
        localeAction({ pathname: '/en/chip/holiday-card', search: '?tpl=holidays' }),
        { type: 'redirect', status: 308, to: '/chip/holiday-card?tpl=holidays', once: false },
        'another language\u2019s address is sent to the Vietnamese page before anything streams',
    );
    assert.equal(localeAction({ pathname: '/en/games', search: '' }).type, 'next', 'other pages keep their languages');
    const frame = read('src/app/[lang]/chip/holiday-card/holiday-card-frame.tsx');
    assert.match(frame, /Mở thiệp/, 'a cover with the open button comes first');
    assert.match(frame, /\[opened, setOpened\]/, 'the frame mounts only on the press, so three.js waits (rule 06)');
    assert.equal(excludedPath('/chip/holiday-card'), true, 'Clarity never records a sealed card link');
    assert.deepEqual(Object.keys(languagePaths('/chip/holiday-card', ['vi'])), ['vi', 'x-default'], 'hreflang lists only the Vietnamese version');
});

test('second review round: ready-made greetings only, 44px targets, Vietnamese date and names', () => {
    assert.doesNotMatch(card, /<textarea id="f-msg"/, 'no free-text message box (rule N9)');
    assert.match(card, /const PRESET_MSGS = \{/);
    assert.match(card, /ALL_PRESET_MSGS\.includes\(cand\)/, 'unseal accepts only a ready-made greeting, a crafted token cannot speak freely');
    assert.match(card, /msg: presetMsgFor\(draft\.tpl, draft\.msg\)/, 'saving takes a ready-made greeting too');
    assert.match(card, /safeFromName\(cleanName\(str\(raw\.from, 60\)\)\)/, 'a crafted signature cannot impersonate Game9K or Chip');
    assert.match(card, /\.lnk\{[^}]*min-height:44px/, 'text links are 44px tall (rule 06)');
    assert.match(card, /\.btn\.sm\{min-height:44px/, '"Sao chép link" is 44px tall');
    assert.match(card, /toLocaleDateString\('vi-VN'/, 'the saved date is Vietnamese, not "Dec 25"');
    assert.match(card, /placeholder="An"/);
    assert.doesNotMatch(card, /Họ nhà Chip/);
    assert.match(card, /label: 'Họ nhà Cún'/, 'the family\u2019s name in rule 03');
    const frame = read('src/app/[lang]/chip/holiday-card/holiday-card-frame.tsx');
    assert.match(frame, /bg-color_accent/, 'the primary button uses the house colour');
    assert.match(frame, /text-white dark:text-background/);
    assert.doesNotMatch(frame, /bg-\[#f97316\] px-6/);
    const page = read('src/app/[lang]/chip/holiday-card/page.tsx');
    assert.match(page, /<h1 className="sr-only">Thiệp Giáng sinh 3D của Chip<\/h1>/, 'the outer page has its h1');
    assert.doesNotMatch(read('src/constants/i18n/ar.ts'), /تشيب/, 'P12: Chip stays Latin in Arabic');
    assert.doesNotMatch(read('src/constants/i18n/ko.ts'), /칩의/, 'P12: Chip stays Latin in Korean');
    assert.doesNotMatch(read('src/constants/i18n/ru.ts'), /Чипа/, 'P12: Chip stays Latin in Russian');
    assert.match(read('docs/quy-tac/README.md'), /25\/12\/2026 \(file 05: giấy phép OFL/, 'the OFL line of rule 05 is dated where the rules are indexed');
});
