import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownGames } from '../../src/data/own-games';
import { gameTitle } from '../../src/data/playcombo';
import { translations, type TranslationKey } from '../../src/constants/translations';

const tr = (code: keyof typeof translations) => (key: TranslationKey) => translations[code][key];

test('every own game has its name in all 12 languages', () => {
    for (const g of ownGames) {
        assert.ok(g.id.startsWith('g9k-'), `${g.id}: gameTitle() knows an own game by this prefix`);
        const key = `owngame.${g.id}.title` as TranslationKey;
        for (const code of Object.keys(translations) as (keyof typeof translations)[]) {
            const name = translations[code][key];
            assert.ok(typeof name === 'string' && name.trim().length > 0, `${code}: ${key} missing`);
        }
        // Vietnamese stays the catalogue title, so cards and the play page agree with SEO metadata.
        assert.equal(translations.vi[key], g.title, `${g.id}: vi name differs from own-games.ts`);
    }
});

test('gameTitle translates own games and leaves other games as they are', () => {
    const own = ownGames[0];
    assert.equal(gameTitle(own, tr('vi')), own.title);
    // In the browser the Vietnamese strings hold no own game's name (doc 114): t() answers ''.
    assert.equal(gameTitle(own, () => ''), own.title);
    assert.equal(gameTitle(own, tr('en')), translations.en[`owngame.${own.id}.title` as TranslationKey]);
    assert.equal(gameTitle({ slug: own.id, title: own.title }, tr('ja')), translations.ja[`owngame.${own.id}.title` as TranslationKey]);
    assert.equal(gameTitle({ id: 'some-portal-game', title: 'Some Portal Game' }, tr('en')), 'Some Portal Game');
});
