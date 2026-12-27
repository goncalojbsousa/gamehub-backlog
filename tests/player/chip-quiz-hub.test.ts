import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { nextUnsolved, parseSolved } from '../../src/lib/quiz/solved';
import { quizGames, quizSlug } from '../../src/lib/quiz/catalog';
import { coverThumb } from '../../src/lib/quiz/cover';
import { quizGameIds } from '../../src/lib/quiz/daily';
import { addRound, earnedBadges, parseScores } from '../../src/lib/quiz/scores';
import { parseRound, summary } from '../../src/lib/quiz/stats';

test('every quiz has a card: a game, a unique English address and a small cover', () => {
    const games = quizGames();
    assert.deepEqual(games.map((g) => g.id), [...quizGameIds]);
    assert.equal(new Set(games.map((g) => quizSlug(g.id))).size, games.length);
    for (const g of games) {
        assert.match(quizSlug(g.id), /^g9k-[a-z0-9-]+$/);
        assert.ok(existsSync(path.join('public', coverThumb(g.image))), `${g.id}: no small cover`);
    }
});

test('finished quizzes survive a broken store, and the next one is an unfinished one', () => {
    assert.deepEqual(parseSolved('not json'), []);
    assert.deepEqual(parseSolved('{"a":1}'), []);
    assert.deepEqual(parseSolved('["a","a",3]'), ['a']);
    assert.equal(nextUnsolved(['a', 'b', 'c'], 'b', ['b']), 'c');
    assert.equal(nextUnsolved(['a', 'b', 'c'], 'c', ['b', 'c']), 'a');
    assert.equal(nextUnsolved(['a', 'b'], 'a', ['a', 'b']), undefined);
});

test('a round scores once per finish, and badges come only from what was done', () => {
    assert.deepEqual(parseScores('nope'), {});
    assert.deepEqual(parseScores('{"a":{"best":2,"tries":1},"b":{"best":-1,"tries":1},"c":null}'), { a: { best: 2, tries: 1 } });
    const twice = addRound(addRound({}, 'a', 3), 'a', 1);
    assert.deepEqual(twice.a, { best: 3, tries: 2 });
    const cards = [{ id: 'a', group: 'puzzle', count: 3 }, { id: 'b', group: 'arcade', count: 3 }];
    assert.deepEqual(earnedBadges(cards, [], {}), []);
    assert.deepEqual(earnedBadges(cards, ['a'], twice), ['first', 'perfect', 'puzzle']);
    assert.deepEqual(earnedBadges(cards, ['a', 'b'], twice), ['first', 'all', 'perfect', 'puzzle', 'arcade']);
});

test('the shared numbers take only real quizzes and possible scores', () => {
    const id = quizGameIds[0];
    assert.deepEqual(parseRound({ quizId: id, score: 3 }), { quizId: id, score: 3 });
    for (const bad of [null, {}, { quizId: 'nope', score: 1 }, { quizId: id, score: 4 }, { quizId: id, score: -1 }, { quizId: id, score: 1.5 }, { quizId: id, score: '2' }]) {
        assert.equal(parseRound(bad), null);
    }
    assert.equal(summary([]), null);
    assert.deepEqual(summary([{ attempts: 2, points: 5 }, { attempts: 1, points: 0 }]), { attempts: 3, average: 1.7 });
});
