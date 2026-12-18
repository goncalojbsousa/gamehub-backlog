import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { isOwnGame, OWN_GAME_SKILLS, ownGames } from '../../src/data/own-games';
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

test('a score from an own game is accepted from this site only', () => {
    const origin = gameOrigin(ownGames[0].url, 'https://game9k.test/play/g9k-lat-the')!;
    assert.equal(origin, 'https://game9k.test');
    assert.deepEqual(parseSdkMessage({ type: 'g9k:round_end', score: 900 }, 'https://game9k.test', [origin]), { type: 'round_end', score: 900 });
    assert.equal(parseSdkMessage({ type: 'g9k:round_end', score: 900 }, 'https://evil.test', [origin]), null);
    // A publisher URL keeps its own origin whatever the page.
    assert.equal(gameOrigin('https://play.gamepix.com/x/embed', 'https://game9k.test/'), 'https://play.gamepix.com');
});
