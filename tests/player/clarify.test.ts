import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { askValues, emptyAsk, readAsk } from '../../src/lib/search/ask';
import { CLARIFY_OPTIONS, MAX_CARDS, clarify, withAnswer } from '../../src/lib/search/clarify';
import { answerQuestion, answerRead, readQuestion } from '../../src/lib/search/finder';
import { translations } from '../../src/constants/translations';

/** Doc 37 · Hỏi lại cho rõ. */
const facetsOf = (q: string, skip = false) => clarify(readQuestion(q), { skip }).cards.map((c) => c.facet);

test('a question with nothing understood asks two short questions: who, then mood', () => {
    assert.deepEqual(facetsOf('chơi gì'), ['company', 'mood']);
    assert.deepEqual(facetsOf('có game gì hay không'), ['company', 'mood']);
    assert.deepEqual(facetsOf('chán quá, chơi gì giờ'), ['company', 'mood']);
});

test('one value known asks one more question, about the first facet still open', () => {
    assert.deepEqual(facetsOf('game nhẹ nhàng'), ['company']);
    assert.deepEqual(facetsOf('game 2 người'), ['mood']);
    assert.deepEqual(facetsOf('có 5 phút'), ['company']);
    assert.deepEqual(facetsOf('game cho bé'), ['mood']);
});

test('a concrete question is answered straight away', () => {
    assert.deepEqual(facetsOf('Mình có 5 phút, muốn chơi gì nhẹ nhàng'), []);
    assert.deepEqual(facetsOf('đua xe'), []);
    assert.deepEqual(facetsOf('rèn trí nhớ'), []);
    assert.deepEqual(facetsOf('lộ trình học tiếng Anh'), []);
    // A title or a topic is a search, not a vague wish.
    assert.deepEqual(facetsOf('candy crush'), []);
    assert.deepEqual(facetsOf('game mèo'), []);
});

test('"Bỏ qua, gợi ý luôn" always wins', () => {
    assert.deepEqual(facetsOf('chơi gì', true), []);
    assert.deepEqual(facetsOf('game nhẹ nhàng', true), []);
});

test('never more than two questions in a whole search, even answering one by one', () => {
    let q = 'chơi gì';
    let asked = 0;
    for (let step = 0; step < 5; step++) {
        const plan = clarify(readQuestion(q));
        assert.ok(plan.cards.length <= MAX_CARDS);
        if (!plan.cards.length) break;
        asked = Math.max(asked, plan.cards.length + step);
        // The player taps the first answer of the first card (in Vietnamese).
        const pick = plan.cards[0].options[0];
        q = withAnswer(q, translations.vi[`finder.say.${pick}` as keyof typeof translations.vi]);
    }
    assert.ok(asked <= MAX_CARDS, `asked ${asked}`);
    assert.deepEqual(clarify(readQuestion(q)).cards, []);
});

test('every answer reads back in every language, so a tapped card is understood', () => {
    for (const [code, table] of Object.entries(translations)) {
        for (const options of Object.values(CLARIFY_OPTIONS)) {
            for (const v of options) {
                const phrase = (table as Record<string, string>)[`finder.say.${v}`];
                assert.ok(phrase, `${code} finder.say.${v}`);
                assert.ok(askValues(readQuestion(withAnswer('chơi gì', phrase))).includes(v), `${code}: "${phrase}" → ${v}`);
            }
        }
    }
});

test('playing alone is understood and does not empty the answer', () => {
    assert.equal(readAsk('chơi một mình').company, 'solo');
    assert.equal(readAsk('game 1 người').company, 'solo');
    assert.equal(readAsk('single player games').company, 'solo');
    // "chung một máy" is still two players.
    assert.equal(readAsk('chơi chung một máy').company, 'two');
    const solo = answerQuestion('chơi gì, Một mình');
    assert.ok(solo.picks.length > 0, 'solo alone still suggests games');
    const soloChill = answerQuestion('chơi gì, Một mình, Thư giãn nhẹ nhàng');
    assert.ok(soloChill.picks.length > 0);
    for (const p of soloChill.picks) assert.ok(p.why.includes('mood.chill'));
});

test('the plan lists what is known and what is still open', () => {
    const plan = clarify(readQuestion('game nhẹ nhàng'));
    assert.deepEqual(plan.known, ['mood.chill']);
    assert.deepEqual(plan.missing, ['company', 'time']);
    const empty = clarify(emptyAsk());
    assert.deepEqual(empty.known, []);
    assert.deepEqual(empty.missing, ['company', 'mood', 'time']);
});

test('withAnswer adds the answer the way a player would type it', () => {
    assert.equal(withAnswer('chơi gì', 'Một mình'), 'chơi gì, Một mình');
    assert.equal(withAnswer('chơi gì, ', 'Một mình'), 'chơi gì, Một mình');
    assert.equal(withAnswer('', 'Một mình'), 'Một mình');
});

test('asking back stays on the device and the model only reads', () => {
    const src = readFileSync(new URL('../../src/lib/search/clarify.ts', import.meta.url), 'utf8');
    assert.doesNotMatch(src, /fetch\(|ai-reader|anthropic|groq/i);
    // The cards never ask for a name, an e-mail or an exact age.
    for (const key of ['finder.ask.company', 'finder.ask.mood', 'finder.ask.time'] as const) {
        assert.doesNotMatch(translations.vi[key], /tên|email|tuổi/i);
    }
});

test('skipping with nothing understood still suggests games from the selection', () => {
    const read = readQuestion('chơi gì');
    assert.equal(answerRead(read).picks.length, 0);
    const anyway = answerRead(read, { anyway: true });
    assert.ok(anyway.picks.length > 0);
    // A topic is never overridden: "anyway" only answers an empty question.
    assert.equal(answerRead(readQuestion('zzqx'), { anyway: true }).picks.length, 0);
});
