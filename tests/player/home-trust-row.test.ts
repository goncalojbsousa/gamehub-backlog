/** The four promises on the home page (src/components/home/trust-row.tsx) must hold for every game. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import type { LocaleCode } from '../../src/constants/locales';
import { translations } from '../../src/constants/translations';
import { ownGames } from '../../src/data/own-games';
import { openPlayComboGames, playComboGames } from '../../src/data/playcombo-games';
import { REMOVED_CATEGORIES } from '../../src/data/playcombo';
import { REASON_IDS } from '../../src/app/[lang]/(legal)/about/reason-ids';
import selection from '../../src/data/selection.json';

const KEYS = ['home.trust.label', 'home.trust.picked', 'home.trust.noGambling', 'home.trust.noInstall', 'home.trust.free'] as const;
const read = (p: string) => readFileSync(p, 'utf8');

test('every language has its own words, and none promises "no ads"', () => {
    const codes = Object.keys(translations) as LocaleCode[];
    assert.equal(codes.length, 12);
    for (const code of codes) {
        for (const key of KEYS) {
            const text = translations[code][key];
            assert.ok(text, `${code} ${key}`);
            if (code !== 'vi') assert.notEqual(text, translations.vi[key], `${code} ${key}`);
            assert.doesNotMatch(text!, /quảng cáo|\bads?\b|advert|广告|anunci|publicidad|विज्ञापन|إعلان|publicité|pubs?\b|реклам|広告|광고|pubblicit/i, `${code} ${key}`);
        }
    }
});

test('picked: the shelf is the selection list and our own games, nothing else', () => {
    const chosen = new Set([...(selection as string[]), ...ownGames.map((g) => g.id)]);
    // The one extra is the owner's own 3D campus.
    assert.deepEqual(playComboGames.filter((g) => !chosen.has(g.id)).map((g) => g.id), ['studio-dda3ef34-52d8-4447-b0f4-9536d464b522']);
});

test('no gambling: no game that opens, listed or not, is a gambling or betting game', () => {
    const words = /\b(casino|poker|blackjack|slot machines?|slots|roulette|baccarat|craps|jackpot|lottery|lotto|bingo|pachinko|plinko|gambl\w*|bet|bets|betting|wagers?|lucky wheel|prize wheel|wheel of fortune|loot ?box(es)?|gacha|solitaire|mah-?\s?jong)\b/i;
    assert.ok(openPlayComboGames.length > 1900);
    assert.deepEqual(openPlayComboGames.filter((g) => REMOVED_CATEGORIES.has(g.category) || words.test(`${g.title} ${g.description}`)).map((g) => g.id), []);
});

test('no install: every game is a web address shown in the play page frame', () => {
    for (const g of openPlayComboGames) assert.match(g.url, /^(https:\/\/|\/g\/)/, g.id);
    assert.doesNotMatch(openPlayComboGames.map((g) => g.url).join('\n'), /\.(apk|exe|zip|ipa|dmg)\b|play\.google\.com|apps\.apple\.com/i);
});

test('no account: nothing on the play page makes the game wait for a sign-in', () => {
    const frame = read('src/app/[lang]/play/[id]/play-game-frame.tsx');
    // The whole condition for the game to show: age and play-time limits, never the session.
    assert.match(frame, /\{mounted && !stopped && !waiting && !kidBlocked && !ageUnknown && \(\s*<iframe/);
    const page = read('src/app/[lang]/play/[id]/page.tsx');
    assert.doesNotMatch(page, /getUserId|auth\(\)|sign-in/);
});

test('each promise opens a reason that exists on /about', () => {
    const row = read('src/components/home/trust-row.tsx');
    assert.doesNotMatch(row, /'use client'/);
    assert.ok(existsSync('src/app/[lang]/(legal)/about/about.tsx'));
    for (const n of Object.keys(REASON_IDS)) assert.match(row, new RegExp(`REASON_IDS\\[${n}\\]`));
});
