import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { isOwnGame, OWN_GAME_SKILLS, ownGames } from '../../src/data/own-games';
import { inLocale, OWN_GAME_DESCRIPTIONS_EN } from '../../src/data/own-games-en';
import { searchArcadeGames } from '../../src/lib/searchArcade';
import { cardImageUrl } from '../../src/data/playcombo';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { PLAYCOMBO_ID_PATTERN } from '../../src/lib/gameTarget';
import { gameOrigin, parseSdkMessage } from '../../src/lib/player/playSession';

test('own games are in the catalogue with files that exist', () => {
    for (const g of ownGames) {
        assert.ok(PLAYCOMBO_ID_PATTERN.test(g.id), g.id);
        assert.equal(getPlayComboGame(g.id)?.url, g.url);
        assert.ok(existsSync(`public${g.url}`), g.url);
        assert.ok(existsSync(`public${g.image}`), g.image);
        // Tiles get the WebP copies made by tools/images/cover-webp.mjs: both must exist.
        for (const width of [320, 800]) {
            const tile = cardImageUrl(g.image, width);
            assert.ok(existsSync(`public${tile}`), `${tile} missing: run node tools/images/cover-webp.mjs`);
        }
        assert.ok(OWN_GAME_SKILLS[g.id]?.[0], `${g.id} has no skill`);
    }
    assert.equal(isOwnGame('sycm7cktc'), false);
});

/** A sentence without one accented letter is not Vietnamese. */
const plainAscii = (text: string) => text.split(/(?<=[.!?…])\s+/).filter((s) => /[a-z]/i.test(s) && !/[^\x00-\x7F]/.test(s.replace(/[’“”×→₂]/g, '')));

test('an own game is described in Vietnamese only: no English sentence at the end or anywhere else', () => {
    assert.deepEqual(plainAscii('Vuốt để dồn ô. Classic number merging.'), ['Classic number merging.']);
    for (const g of ownGames) assert.deepEqual(plainAscii(g.description), [], g.id);
});

test('the English words of an own game are kept apart, filled in and in English', () => {
    const vietnamese = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
    for (const g of ownGames) {
        assert.ok(g.searchEn.trim().length > 0, `${g.id}: searchEn is empty`);
        assert.doesNotMatch(g.searchEn, vietnamese, g.id);
        assert.ok(!g.description.includes(g.searchEn), g.id);
        const en = OWN_GAME_DESCRIPTIONS_EN[g.id];
        assert.ok(en && en.length > 40 && en.length < 300, `${g.id}: write its English description in own-games-en.ts (40 to 300 characters)`);
        // Names of people stay as they are ("Bé Su").
        assert.doesNotMatch(en.replace(/Bé Su|Ông Đức/g, ''), vietnamese, g.id);
    }
    assert.deepEqual(Object.keys(OWN_GAME_DESCRIPTIONS_EN).filter((id) => !isOwnGame(id)), [], 'a description of no game');
});

test('the page tells about an own game in English on /en, in Vietnamese elsewhere', () => {
    const g = ownGames.find((x) => x.id === 'g9k-heart-beat')!;
    assert.equal(inLocale(g, 'vi').description, g.description);
    assert.equal(inLocale(g, 'ja').description, g.description);
    assert.equal(inLocale(g, 'en').description, OWN_GAME_DESCRIPTIONS_EN[g.id]);
    const other = { id: 'sycm7cktc', description: 'A publisher’s blurb.' };
    assert.equal(inLocale(other, 'en'), other);
});

test('own games are still found by their English words', () => {
    for (const [q, id] of [['heart and lungs', 'g9k-heart-beat'], ['mental maths', 'g9k-tinh-nham'], ['digestive', 'g9k-meal-journey'], ['mancala', 'g9k-o-an-quan'], ['snowball duel', 'g9k-dau-phao-tuyet']])
        assert.ok(searchArcadeGames(q).some((g) => g.id === id), q);
});

test('a score from an own game is accepted from this site only', () => {
    const origin = gameOrigin(ownGames[0].url, 'https://game9k.test/play/g9k-lat-the')!;
    assert.equal(origin, 'https://game9k.test');
    assert.deepEqual(parseSdkMessage({ type: 'g9k:round_end', score: 900 }, 'https://game9k.test', [origin]), { type: 'round_end', score: 900 });
    assert.equal(parseSdkMessage({ type: 'g9k:round_end', score: 900 }, 'https://evil.test', [origin]), null);
    // A publisher URL keeps its own origin whatever the page.
    assert.equal(gameOrigin('https://play.gamepix.com/x/embed', 'https://game9k.test/'), 'https://play.gamepix.com');
});
