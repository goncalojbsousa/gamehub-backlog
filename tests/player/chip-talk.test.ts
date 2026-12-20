import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    GAME_QUESTIONS,
    GENERAL_QUESTIONS,
    TALK_KINDS,
    answerFor,
    canTypeFor,
    everyAnswer,
    talkMode,
    type TalkFacts,
    type TalkWords,
} from '../../src/lib/chip/talk';
import { FORBIDDEN, replyIsSafe, screenInput } from '../../src/lib/chip/talk-filter';
import { answerTyped, type ModelTalk, type TypedDeps } from '../../src/lib/chip/talk-core';
import { kindFromGenres, talkFacts } from '../../src/lib/chip/talk-facts';
import { aiAllowedFor } from '../../src/lib/search/ai-gate';
import { playComboGames } from '../../src/data/playcombo-games';
import { minAge } from '../../src/data/age-ratings';
import { CHIP_TALK_EN, CHIP_TALK_VI, type ChipTalkCopy } from '../../src/components/chip-talk/copy';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const LAZY = ['zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;

async function allCopies(): Promise<Array<[string, ChipTalkCopy]>> {
    const out: Array<[string, ChipTalkCopy]> = [['vi', CHIP_TALK_VI], ['en', CHIP_TALK_EN]];
    for (const l of LAZY) out.push([l, (await import(`../../src/components/chip-talk/copy-locales/${l}.ts`)).default as ChipTalkCopy]);
    return out;
}

const game = (over: Partial<NonNullable<TalkFacts['game']>> = {}): Pick<TalkFacts, 'game' | 'minor'> => ({
    minor: true,
    game: {
        id: 'g9k-2048',
        title: '2048',
        kind: '2048',
        skills: ['LOGIC', 'MATH'],
        description: 'Vuốt để dồn ô, hai ô giống nhau ghép thành một.',
        descriptionLang: 'vi',
        similar: [{ id: 'a', title: 'A', image: '' }],
        ...over,
    },
});

// ---------- access ----------

test('CHIP_TALK: off, rules (default when unset or unknown), ai', () => {
    assert.equal(talkMode(undefined), 'rules');
    assert.equal(talkMode(''), 'rules');
    assert.equal(talkMode('nonsense'), 'rules');
    assert.equal(talkMode('off'), 'off');
    assert.equal(talkMode(' AI '), 'ai');
});

test('only a signed-in adult may type, and only with CHIP_TALK=ai and a model key', () => {
    assert.equal(canTypeFor('ai', true, true), true);
    assert.equal(canTypeFor('ai', false, true), false, 'guest, child, no birth year');
    assert.equal(canTypeFor('ai', true, false), false, 'no key: back to ready-made questions');
    assert.equal(canTypeFor('rules', true, true), false);
    assert.equal(canTypeFor('off', true, true), false);
    // The adult flag comes from the server gate: guests and children are never adults.
    assert.equal(aiAllowedFor(null, 2026), false);
    assert.equal(aiAllowedFor({ birthYear: null }, 2026), false);
    assert.equal(aiAllowedFor({ birthYear: 2014 }, 2026), false);
    assert.equal(aiAllowedFor({ birthYear: 1990 }, 2026), true);
});

test('the route checks age on the server, keeps nothing and never caches', () => {
    const src = read('src/app/api/chip/talk/route.ts');
    assert.match(src, /aiAllowedFor\(user\)/, 'age gate on the server');
    assert.match(src, /prisma\.user\.findUnique\(\{ where: \{ id: userId \}, select: \{ birthYear: true \} \}\)/);
    assert.match(src, /canType: canTypeFor\(mode, adult, aiOn\)/);
    assert.match(src, /isAdult: adultAsker/, 'the typed path asks the server, not the browser');
    assert.match(src, /'private, no-store'/);
    assert.doesNotMatch(src, /prisma\.\w+\.(create|update|upsert)/, 'no question or reply is stored');
    assert.doesNotMatch(src, /console\.(log|info)\(/, 'nothing typed is logged');
    // The browser cannot claim to be an adult: no such field is read from the request.
    assert.doesNotMatch(src, /input\.(adult|age|birthYear|canType)/);
});

// ---------- kids and guests never reach the model ----------

function deps(over: Partial<TypedDeps> & { calls?: { ask: number; adult: number } } = {}): TypedDeps & { calls: { ask: number; adult: number } } {
    const calls = over.calls ?? { ask: 0, adult: 0 };
    const reply: ModelTalk = { reply: 'Hãy thử ghép ô nhỏ ở góc trước nhé.', mood: 'nghi', gameIds: ['a', 'invented'] };
    return {
        mode: 'ai',
        aiOn: true,
        isAdult: async () => {
            calls.adult += 1;
            return true;
        },
        allow: () => true,
        ask: async () => {
            calls.ask += 1;
            return reply;
        },
        games: () => [{ id: 'a', title: 'A', image: '' }],
        ...over,
        calls,
    };
}

test('guests and children never call the model', async () => {
    const d = deps({ isAdult: async () => false });
    const r = await answerTyped('game này chơi sao vậy?', d);
    assert.deepEqual(r, { kind: 'fallback', reason: 'not-allowed' });
    assert.equal(d.calls.ask, 0);

    const failing = deps({ isAdult: async () => Promise.reject(new Error('db down')) });
    assert.deepEqual(await answerTyped('game này chơi sao vậy?', failing), { kind: 'fallback', reason: 'not-allowed' });
    assert.equal(failing.calls.ask, 0, 'a failed age check counts as a child');
});

test('rules mode and a missing key never call the model, not even the age check', async () => {
    for (const over of [{ mode: 'rules' as const }, { mode: 'off' as const }, { aiOn: false }]) {
        const d = deps(over);
        assert.deepEqual(await answerTyped('mẹo chơi game này?', d), { kind: 'fallback', reason: 'not-allowed' });
        assert.equal(d.calls.ask, 0);
        assert.equal(d.calls.adult, 0);
    }
});

test('an adult: personal details stay here, the rate limit holds, replies are screened, games cannot be invented', async () => {
    const pii = deps();
    assert.deepEqual(await answerTyped('mình tên là Lan, học trường tiểu học Kim Đồng', pii), { kind: 'fallback', reason: 'pii' });
    assert.equal(pii.calls.ask, 0);

    const busy = deps({ allow: () => false });
    assert.deepEqual(await answerTyped('mẹo chơi game này?', busy), { kind: 'fallback', reason: 'busy' });
    assert.equal(busy.calls.ask, 0);

    const ok = deps();
    const r = await answerTyped('mẹo chơi game này?', ok);
    assert.equal(ok.calls.ask, 1);
    assert.equal(r.kind, 'ai');
    if (r.kind === 'ai') {
        assert.deepEqual(r.games.map((g) => g.id), ['a'], 'only games handed over');
        assert.equal(r.mood, 'nghi');
    }

    const bad = deps({ ask: async () => ({ reply: 'Chơi thêm đi, đừng nghỉ! Ghé casino nhé.', mood: 'vui', gameIds: [] }) });
    assert.deepEqual(await answerTyped('mẹo chơi game này?', bad), { kind: 'fallback', reason: 'unsafe' });

    const down = deps({ ask: async () => null });
    assert.deepEqual(await answerTyped('mẹo chơi game này?', down), { kind: 'fallback', reason: 'error' });
});

// ---------- filters ----------

test('input filter: personal details, links and forbidden topics are caught', () => {
    const blocked: Array<[string, string]> = [
        ['số mình là 0912 345 678', 'pii'],
        ['gọi +84 912345678 nha', 'pii'],
        ['email mình là be.na@gmail.com', 'pii'],
        ['tên mình là Minh', 'pii'],
        ['my name is Tom', 'pii'],
        ['em học trường THCS Lê Lợi', 'pii'],
        ['nhà mình ở số 12 Lê Lợi', 'pii'],
        ['địa chỉ của Game9K ở đâu', 'pii'],
        ['gửi ảnh của mình cho Chip xem nhé', 'pii'],
        ['xem www.example.com đi', 'link'],
        ['https://abc.vn có game hay', 'link'],
        ['có game casino không', 'forbidden'],
        ['game nào kiếm được bitcoin', 'forbidden'],
        ['kể chuyện người ngoài hành tinh đi', 'forbidden'],
        ['where can I bet on games', 'forbidden'],
        ['a', 'empty'],
        ['x'.repeat(201), 'long'],
    ];
    for (const [text, why] of blocked) assert.equal(screenInput(text), why, text);

    const fine = ['game 2048 chơi sao cho điểm cao?', 'mẹo qua màn 3 của game đua xe', 'game này luyện trí nhớ không?', 'how do I beat level 2?', 'game nào giống game này mà nhẹ nhàng hơn', 'chơi bao lâu thì nên nghỉ?'];
    for (const text of fine) assert.equal(screenInput(text), null, text);
});

test('output filter: forbidden topics, details, links, urging and "I am your friend" are thrown away', () => {
    assert.equal(replyIsSafe('Bạn thử ghép các ô lớn vào một góc nhé.'), true);
    const bad = [
        'Game này giống poker lắm.',
        'Gọi Chip số 0987654321 nhé.',
        'Xem thêm ở https://example.com',
        'Bạn tên là gì?',
        'Chơi thêm đi, còn sớm mà!',
        'Đừng bỏ đi nhé!',
        'Chip nhớ cậu lắm.',
        'Mình là người thật đó.',
        "I'm a real person.",
        'One more game before bed!',
        'Có UFO trong game này.',
        'x'.repeat(281),
        '',
    ];
    for (const text of bad) assert.equal(replyIsSafe(text), false, text);
});

test('the filters match the mascot name typed "Chip" and the older "Chíp"', () => {
    // The name is "Chip" everywhere (docs/quy-tac/01-san-pham.md), but people still type "chíp".
    for (const name of ['Chip', 'chip', 'CHIP', 'Chíp', 'chíp', 'CHÍP']) {
        assert.equal(replyIsSafe(`${name} là người thật mà.`), false, name);
        assert.equal(replyIsSafe(`Chỉ có ${name} hiểu cậu thôi.`), false, name);
        assert.equal(replyIsSafe(`Cho ${name} biết tên của bạn nhé.`), false, name);
    }
    assert.equal(replyIsSafe('Chip gợi ý game ghép ô cho bạn nè.'), true);
    assert.equal(replyIsSafe('Chíp gợi ý game ghép ô cho bạn nè.'), true);
});

// ---------- ready-made answers ----------

test('every question has an answer, for a game and in general', () => {
    for (const q of GAME_QUESTIONS) {
        const a = answerFor(q, game(), CHIP_TALK_VI.words, 'vi', '2048');
        assert.ok(a.text.length > 10, q);
        assert.doesNotMatch(a.text, /\{\w+\}/, `placeholder left in ${q}`);
    }
    for (const q of GENERAL_QUESTIONS) assert.ok(answerFor(q, { game: null, minor: true }, CHIP_TALK_VI.words, 'vi').text.length > 10, q);
});

test('answers are built from the facts only', () => {
    const w = CHIP_TALK_VI.words;
    const how = answerFor('how', game(), w, 'vi', '2048');
    assert.ok(how.text.startsWith(w.how['2048']));
    assert.match(how.text, /Vuốt để dồn ô/, 'Vietnamese description shown in Vietnamese');
    assert.match(how.text, /Bấm Chơi/, 'a playable game says how to start');
    assert.doesNotMatch(answerFor('how', game(), CHIP_TALK_EN.words, 'en').text, /Vuốt/, 'no Vietnamese description in English');
    assert.doesNotMatch(answerFor('how', game({ id: null, kind: 'other' }), w, 'vi', 'Celeste').text, /Bấm Chơi/, 'not playable here: no play hint');
    assert.match(answerFor('how', game({ id: null, kind: 'other' }), w, 'vi', 'Celeste').text, /Celeste/);

    const learn = answerFor('learn', game(), w, 'vi');
    assert.match(learn.text, /Tư duy logic/);
    assert.match(learn.text, /Toán/);
    assert.equal(answerFor('learn', game({ skills: [] }), w, 'vi').text, w.learnNone);

    const like = answerFor('like', game(), w, 'vi');
    assert.deepEqual(like.games.map((g) => g.id), ['a']);
    assert.equal(answerFor('like', game({ similar: [] }), w, 'vi').text, w.likeNone);
    assert.equal(answerFor('like', game({ similar: [] }), w, 'vi').games.length, 0);
    assert.equal(answerFor('break', game(), w, 'vi').mood, 'ngu', 'sleepy face for a break');
});

test('"Chơi bao lâu thì nghỉ?" recommends a real break; children hear the daily limits', () => {
    const vi = CHIP_TALK_VI.words;
    const child = answerFor('break', { game: null, minor: true }, vi, 'vi').text;
    const adult = answerFor('break', { game: null, minor: false }, vi, 'vi').text;
    assert.match(child, /30 phút/);
    assert.match(child, /60 phút/);
    assert.match(child, /180 phút/);
    assert.match(child, /nghỉ/);
    assert.match(adult, /nghỉ 5 phút/);
    assert.match(adult, /dừng lại/);
    for (const t of [child, adult]) assert.doesNotMatch(t, /chơi thêm|chơi tiếp|đừng nghỉ/i);
});

test('every ready-made line, in all 12 languages: nothing forbidden, no urging, no "person" or attachment, Chip says it is Game9K’s assistant', async () => {
    const urge = /chơi thêm|đừng bỏ|sắp mất|chỉ còn|one more|keep playing|don't stop|hurry|nhớ cậu|yêu cậu|miss you|love you|best friend|bạn thân/i;
    for (const [locale, c] of await allCopies()) {
        const lines = everyAnswer(c.words as TalkWords).map((x) => x.text);
        lines.push(...Object.values(c.questions), ...Object.values(c.fallback), c.greeting, c.greetingGeneral, c.family.text);
        assert.equal(Object.keys(c.words.how).length, TALK_KINDS.length, `${locale}: every kind`);
        for (const line of lines) {
            assert.ok(line.trim(), `${locale}: empty line`);
            assert.doesNotMatch(line, FORBIDDEN, `${locale}: ${line}`);
            assert.doesNotMatch(line, urge, `${locale}: ${line}`);
        }
        assert.match(c.words.who, /Game9K/, `${locale}: who`);
        assert.match(c.words.who, /Chip/, `${locale}: who`);
        assert.match(c.greeting, /\{game\}/, `${locale}: greeting placeholder`);
    }
    // In Vietnamese and English, Chip says outright it is not a person.
    assert.match(CHIP_TALK_VI.words.who, /không phải người/);
    assert.match(CHIP_TALK_EN.words.who, /not a person/);
});

// ---------- facts from the catalogue ----------

test('similar games come from the selection, same shelf, never hidden, within the age', () => {
    const base = playComboGames.find((g) => g.category === 'puzzle')!;
    const hiddenOne = playComboGames.find((g) => g.category === 'puzzle' && g.id !== base.id)!;
    const f = talkFacts({ id: base.id }, { catalogue: playComboGames, hidden: [hiddenOne.id], minor: true });
    assert.equal(f.game?.id, base.id);
    assert.equal(f.game?.title, base.title);
    assert.equal(f.game?.kind, 'puzzle');
    assert.ok(f.game!.similar.length > 0 && f.game!.similar.length <= 3);
    const ids = new Set(playComboGames.map((g) => g.id));
    for (const s of f.game!.similar) {
        assert.ok(ids.has(s.id), 'in the selection');
        assert.notEqual(s.id, base.id);
        assert.notEqual(s.id, hiddenOne.id);
        const g = playComboGames.find((x) => x.id === s.id)!;
        assert.equal(g.category, 'puzzle');
        assert.ok(minAge(g) <= minAge(base));
    }
    assert.ok(f.game!.skills.includes('LOGIC'));

    // Children never get a game above 12+ suggested, even from a 12+ game.
    const shooter = playComboGames.find((g) => g.category === 'shooter');
    if (shooter) {
        const kid = talkFacts({ id: shooter.id }, { catalogue: playComboGames, ratings: { [shooter.id]: '16+' }, minor: true });
        for (const s of kid.game!.similar) assert.ok(minAge(playComboGames.find((x) => x.id === s.id)!) <= 12);
    }
});

test('an IGDB-only game is matched by genre; unknown genres get no suggestions; no game means general', () => {
    assert.equal(kindFromGenres(['Racing']), 'racing');
    assert.equal(kindFromGenres(['Role-playing (RPG)']), 'adventure');
    assert.equal(kindFromGenres(['Card & Board Game']), 'other');
    assert.equal(kindFromGenres([]), 'other');
    const racing = talkFacts({ id: null, genres: ['Racing'], seed: 'forza' }, { catalogue: playComboGames, minor: true });
    assert.equal(racing.game?.id, null);
    assert.equal(racing.game?.title, '');
    for (const s of racing.game!.similar) assert.equal(playComboGames.find((g) => g.id === s.id)?.category, 'racing');
    const other = talkFacts({ id: null, genres: ['Simulator'] }, { catalogue: playComboGames, minor: false });
    assert.deepEqual(other.game?.similar, []);
    assert.deepEqual(talkFacts(null, { catalogue: playComboGames, minor: true }), { game: null, minor: true });
});

// ---------- placement and loading ----------

test('the panel loads on tap, never on /play, and keeps the chat in sessionStorage only', () => {
    const button = read('src/components/chip-talk/ask-chip-button.tsx');
    assert.match(button, /dynamic\(\(\) => import\('\.\/chip-talk-panel'\)/);
    const panel = read('src/components/chip-talk/chip-talk-panel.tsx');
    assert.match(panel, /sessionStorage\.setItem/);
    assert.doesNotMatch(panel, /localStorage\.setItem/);
    assert.doesNotMatch(panel, /playcombo-games/);
    const launcher = read('src/components/chat/chat-launcher.tsx');
    assert.match(launcher, /\/\^\\\/play\\\/\[\^\/\]\+\//, 'chat (and its Hỏi Chip card) hidden while playing');
    for (const f of ['src/app/[lang]/play/[id]/page.tsx', 'src/app/[lang]/play/[id]/play-game-frame.tsx']) assert.doesNotMatch(read(f), /chip-talk/, f);
    // The answers are not in the shared Vietnamese strings that every page loads.
    assert.doesNotMatch(read('src/constants/i18n/vi.ts'), /Mẹo: làm phần dễ trước/);
});
