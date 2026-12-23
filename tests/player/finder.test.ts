import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { askValues, nextValues, readAsk, without } from '../../src/lib/search/ask';
import { answerQuestion, answerRead, readQuestion } from '../../src/lib/search/finder';
import { OWN_TOGETHER_IDS, TOGETHER_IDS } from '../../src/lib/shelves/lobby';
import { minAge } from '../../src/data/age-ratings';
import { getPlayComboGame } from '../../src/data/playcombo-games';

test('the finder reads mood, time, company, skill and plan from a sentence', () => {
    assert.deepEqual(askValues(readAsk('Mình có 5 phút, muốn chơi gì nhẹ nhàng')), ['mood.chill', 'time.short']);
    assert.deepEqual(askValues(readAsk('Game 2 người chơi chung một máy')), ['company.two']);
    const kid = readAsk('Rèn trí nhớ cho bé 6 tuổi');
    assert.deepEqual(askValues(kid), ['company.kid', 'skill.MEMORY']);
    assert.equal(kid.age, 6);
    assert.deepEqual(askValues(readAsk('thử thách trí não 30p')), ['time.long', 'skill.LOGIC']);
    assert.deepEqual(askValues(readAsk('lộ trình học tiếng Anh')), ['skill.LANGUAGE', 'path.on']);
    // A title stays a title.
    assert.deepEqual(askValues(readAsk('candy crush')), []);
    assert.equal(readAsk('candy crush').rest, 'candy crush');
    // The topic keeps the player's own spelling.
    assert.equal(readAsk('game mèo con kịch tính').rest, 'mèo');
});

test('a chip tapped in another language reads back', () => {
    assert.deepEqual(askValues(readQuestion('5分だけ')), ['time.short']);
    assert.deepEqual(askValues(readQuestion('Un truc relaxant')), ['mood.chill']);
});

test('dropping an understood point gives the question back without it', () => {
    const read = readAsk('Mình có 5 phút, muốn chơi gì nhẹ nhàng');
    assert.equal(without(read, 'time.short'), 'Mình có muốn chơi gì nhẹ nhàng');
    assert.equal(without(read, 'mood.chill'), 'Mình có 5 phút muốn chơi gì');
});

test('asking for two players or a child is a hard rule', () => {
    const two = answerQuestion('Game 2 người chơi chung một máy');
    assert.ok(two.picks.length > 0);
    for (const p of two.picks) assert.ok([...TOGETHER_IDS, ...OWN_TOGETHER_IDS].includes(p.game.id) || /\b(2|two)[ -]?players?\b/i.test(p.game.title), p.game.title);
    const kid = answerQuestion('trò chơi cho bé 6 tuổi');
    assert.ok(kid.picks.length > 0);
    for (const p of kid.picks) assert.ok(minAge(getPlayComboGame(p.game.id)!) <= 6, p.game.title);
});

test('every pick says why, and the best fit comes first', () => {
    const a = answerQuestion('Mình có 5 phút, muốn chơi gì nhẹ nhàng');
    assert.equal(a.picks.length, 8);
    for (const p of a.picks) assert.ok(p.why.length > 0);
    assert.ok(a.picks[0].why.length >= a.picks[a.picks.length - 1].why.length);
    // Hidden games never come back.
    const hidden = a.picks[0].game.id;
    assert.ok(!answerQuestion('Mình có 5 phút, muốn chơi gì nhẹ nhàng', { hidden: [hidden] }).picks.some((p) => p.game.id === hidden));
    // A reading from the model is answered the same way.
    const read = { mood: 'thrill', time: null, company: null, age: null, skill: null, path: false, rest: 'soccer' } as const;
    const soccer = answerRead({ ...read, genres: [], notGenres: [] });
    assert.ok(soccer.picks.length > 0 && soccer.picks.every((p) => p.why.includes('topic')));
});

test('the next questions add what is missing, a plan once a skill is set', () => {
    assert.deepEqual(nextValues(['company.two']), ['time.short', 'mood.chill', 'skill.LOGIC']);
    assert.equal(nextValues(['skill.MEMORY'])[0], 'path.on');
    assert.ok(!nextValues(['mood.chill']).some((v) => v.startsWith('mood.')));
});
