/** Game9K for AI search (docs/nghiep-vu/124-seo-cho-ai.md): /llms.txt, /en/llms.txt and the JSON-LD of a game page. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playHref } from '@/src/components/play/play-extras';
import { RETIRED_OWN_GAMES, ownGames } from '@/src/data/own-games';
import type { PlayComboGame } from '@/src/data/playcombo';
import { allPlayComboGames, isSelectedGame, openPlayComboGames } from '@/src/data/playcombo-games';
import { gameJsonLd } from '@/src/lib/catalog/jsonld';
import { NEWS } from '@/src/lib/news/articles';
import { llmsText, type LlmsLang } from '@/src/lib/seo/llms';
import { namesOtherPortal, withoutPortals } from '@/src/lib/seo/other-portals';
import { indexableGames } from '@/src/lib/seo/sitemap-data';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import { SITE_URL } from '@/src/lib/site';
import { wrongChipNames } from '../../tools/i18n/chip-name.mjs';

const LANGS: LlmsLang[] = ['vi', 'en'];
const prefix = { vi: SITE_URL, en: `${SITE_URL}/en` };
const live = ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id));
/** Words docs/quy-tac keeps off public pages, in both languages. */
const BANNED = /ung thư|\bcancer|nobel|theo chương trình của bộ|ngoài hành tinh|\baliens?\b|\bufos?\b|(?<!\p{L})lễ (?:giáng sinh|phục sinh|noel)|(?<!\p{L})chúa(?!\p{L})|kinh thánh|\bbible\b|casino|poker|crypto|\bnft\b/iu;

test('llms.txt follows the format: one H1, a summary, then sections of links on this site', async () => {
    const games = await indexableGames();
    for (const lang of LANGS) {
        const text = llmsText(lang, games);
        const lines = text.split('\n');
        assert.equal(lines[0], '# Game9K');
        assert.match(lines[2], /^> Game9K \(game9k\.com\) \S/);
        assert.equal(lines.filter((l) => l.startsWith('# ')).length, 1);
        assert.equal(lines.filter((l) => l.startsWith('## ')).length, 7);
        const list = lines.slice(lines.findIndex((l) => l.startsWith('## '))).filter((l) => l && !l.startsWith('## '));
        for (const line of list) assert.match(line, /^- \[(?:[^[\]\\]|\\.)+\]\(https?:\/\/[^\s()]+\)(?:: \S.*)?$/, line);
        const urls = list.map((l) => l.match(/\]\(([^)]+)\)/)![1]);
        assert.equal(new Set(urls).size, urls.length, 'no address twice');
        for (const url of urls) assert.equal(new URL(url).origin, SITE_URL);
        for (const path of ['/play', '/wiki', '/news', '/about', '/privacy', '/games/education']) assert.ok(urls.includes(`${prefix[lang]}${path}`), `${lang} ${path}`);
        assert.doesNotMatch(text, /\{\w+\}|undefined|owngame\.|seo\./, 'every text is filled in');
    }
});

test('llms.txt has every own game on the shelf and every article, by itself', async () => {
    const games = await indexableGames();
    assert.ok(live.length > 30);
    for (const lang of LANGS) {
        const text = llmsText(lang, games);
        for (const g of live) assert.match(text, new RegExp(`\\]\\(${prefix[lang]}${playHref(g.id, g.title)}\\): \\S`), g.id);
        for (const n of NEWS) assert.ok(text.includes(`(${prefix[lang]}/news/${n.slug})`), n.slug);
    }
    assert.ok(llmsText('vi', games).includes('[Xe ủi tuyết]'));
    assert.ok(llmsText('en', games).includes('[Snow Plow]'), 'English names on the English file');
});

test('llms.txt never lists a hidden, retired, removed, unselected or dice game', async () => {
    const games = await indexableGames();
    const hidden = live.find((g) => NEWS.some((n) => n.game === g.id))!;
    const guide = NEWS.find((n) => n.game === hidden.id)!;
    const dice = allPlayComboGames.filter((g) => HOME_EXCLUDED.has(g.id));
    assert.ok(dice.length > 0);
    for (const lang of LANGS) {
        const text = llmsText(lang, games);
        const out = allPlayComboGames.filter((g) => RETIRED_OWN_GAMES.has(g.id) || HOME_EXCLUDED.has(g.id) || !isSelectedGame(g.id));
        for (const g of out) assert.equal(text.includes(`${playHref(g.id, g.title)})`), false, g.id);
        // An admin hides a game: it is no longer in the list the file gets, and its guide leaves too.
        const without = llmsText(lang, games.filter((g) => g.id !== hidden.id));
        assert.equal(without.includes(`${playHref(hidden.id, hidden.title)})`), false);
        assert.equal(without.includes(`/news/${guide.slug})`), false);
        // A dice game made by a studio or by us would not get in either.
        assert.equal(llmsText(lang, dice).includes('/play/'), false);
    }
});

test('llms.txt names no other game site and keeps to the content rules', async () => {
    const games = await indexableGames();
    for (const lang of LANGS) {
        for (const line of llmsText(lang, games).split('\n')) {
            assert.equal(namesOtherPortal(line), false, line);
            assert.doesNotMatch(line, BANNED);
            assert.deepEqual(wrongChipNames(line), [], line);
        }
    }
});

test('the data of every own game: VideoGame, free, made by Game9K, no rating, safe in its script tag', () => {
    for (const g of live) {
        const out = gameJsonLd(g, 0, 'Giải đố');
        assert.equal(out.includes('<'), false);
        const data = JSON.parse(out);
        assert.ok(data['@type'].includes('VideoGame'));
        assert.equal(data.name, g.title);
        assert.equal(data.url, `${SITE_URL}${playHref(g.id, g.title)}`);
        assert.equal(data.author.name, 'Game9K');
        assert.equal(data.publisher.name, 'Game9K');
        assert.equal(data.isAccessibleForFree, true);
        assert.equal(data.offers.price, 0);
        assert.equal(data.gamePlatform, 'Web browser');
        assert.ok(data.image.startsWith(`${SITE_URL}/g/covers/`), data.image);
        assert.equal(data.typicalAgeRange, undefined);
        for (const fake of ['aggregateRating', 'review']) assert.equal(fake in data, false);
    }
    const plow = live.find((g) => g.id === 'g9k-xe-ui-tuyet')!;
    const en = JSON.parse(gameJsonLd(plow, 12, 'Arcade', 'en'));
    assert.notEqual(en.name, plow.title);
    assert.equal(en.alternateName, plow.title);
    assert.equal(en.inLanguage, 'en');
    assert.equal(en.url, `${SITE_URL}/en${playHref(plow.id, plow.title)}`);
    assert.equal(en.typicalAgeRange, '12-');
});

test("a game made elsewhere: no other site's name in its words, a maker only when a studio is known", () => {
    for (const g of openPlayComboGames) {
        const data = JSON.parse(gameJsonLd(g, 0, 'Arcade'));
        // Addresses may hold a host's name (the cover is served there); the words may not.
        assert.equal(namesOtherPortal(`${data.name} ${data.description ?? ''}`), false, g.id);
        if (!ownGames.some((o) => o.id === g.id)) assert.equal('author' in data || 'publisher' in data, false, g.id);
    }
    const studio: PlayComboGame = { id: 'st-abcd1234', title: 'X', url: 'https://example.com', image: '', description: 'd', category: 'puzzle', studio: 'Studio Mây' };
    const data = JSON.parse(gameJsonLd(studio, 0, 'Giải đố'));
    assert.equal(data.author.name, 'Studio Mây');
    assert.equal('publisher' in data, false);
    assert.equal('author' in JSON.parse(gameJsonLd({ ...studio, studio: 'GamePix' }, 0, 'Giải đố')), false);
});

test('sentences that name another game site are dropped, the others stay', () => {
    assert.equal(withoutPortals('Roll the dice. Fun for all—only on GamePix! Play again.'), 'Roll the dice. Play again.');
    assert.equal(withoutPortals("Jump far. Web Dev <a href='https://www.y8.org.es/'>https://www.y8.org.es/</a>"), 'Jump far.');
    assert.equal(withoutPortals('Press <b>jump</b>.'), 'Press jump .');
    assert.equal(withoutPortals('An HTML5 game of pokies? No: Pokémon-like pets.'), 'An HTML5 game of pokies? No: Pokémon-like pets.');
});
