import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { askValues, readAsk, without, type AskValue } from '../../src/lib/search/ask';
import { answerQuestion, genreFit } from '../../src/lib/search/finder';
import { getPlayComboGame, playComboGames } from '../../src/data/playcombo-games';

/**
 * S13 · Tester mục 6: Chip và ô tìm kiếm hiểu câu dài nhiều ý.
 * "thích đua xe với bắn nhau" từng thành "Hai người một máy" vì "với bắn"
 * bỏ dấu trùng "với bạn". Mỗi dòng: câu người chơi gõ, các ý phải hiểu
 * (đúng thứ tự hiển thị), và các ý tuyệt đối không được hiểu.
 */
const CASES: Array<{ q: string; want: AskValue[]; not?: AskValue[]; age?: number; notGenres?: string[] }> = [
    // Câu thật của Minh, có dấu và không dấu.
    { q: 'Em 15 tuổi, thích đua xe với bắn nhau, có game nào chơi trên điện thoại không?', want: ['genre.racing', 'genre.shooter'], not: ['company.two', 'company.kid'], age: 15 },
    { q: 'thích đua xe với bắn nhau', want: ['genre.racing', 'genre.shooter'], not: ['company.two'] },
    { q: 'thich dua xe voi ban nhau', want: ['genre.racing', 'genre.shooter'], not: ['company.two'] },
    // Viết tắt kiểu nhắn tin: "vs", "ko", "j", "mk", "e".
    { q: 'e thik đua xe vs bắn súng', want: ['genre.racing', 'genre.shooter'], not: ['company.two'] },
    { q: 'có game j bắn nhau ko', want: ['genre.shooter'] },
    { q: 'mk muốn chơi game đua xe ko cần nghĩ nhiều', want: ['mood.chill', 'genre.racing'] },
    // "với bạn" vẫn là chơi cùng nhau.
    { q: 'game chơi với bạn trên một máy', want: ['company.two'], not: ['genre.shooter'] },
    { q: 'choi voi ban', want: ['company.two'], not: ['genre.shooter'] },
    { q: 'đá bóng 2 người chung một máy', want: ['company.two', 'genre.sports'] },
    { q: 'chơi vs e gái đá banh', want: ['company.two', 'genre.sports'] },
    // Không / ko: loại thể loại ra, không hiểu ngược.
    { q: 'đua xe nhưng ko bắn nhau', want: ['genre.racing'], not: ['genre.shooter'], notGenres: ['shooter'] },
    { q: 'game hành động mà không đánh nhau', want: ['genre.action'], notGenres: [] },
    { q: 'không thích kịch tính, muốn gì đó nhẹ nhàng', want: ['mood.chill'], not: ['mood.thrill'] },
    { q: 'ko thich ban sung', want: [], not: ['genre.shooter'], notGenres: ['shooter'] },
    // Nhiều ý trong một câu dài.
    { q: 'mình có 10 phút nghỉ trưa, thích game thể thao kịch tính', want: ['mood.thrill', 'time.short', 'genre.sports'] },
    { q: 'cuối tuần rảnh muốn chơi phiêu lưu khám phá cả buổi tối', want: ['time.long', 'genre.adventure'] },
    { q: 'cho bé 6 tuổi chơi đua xe nhẹ nhàng', want: ['company.kid', 'mood.chill', 'genre.racing'], age: 6 },
    { q: 'game bắn bóng luyện phản xạ cho con 8 tuổi', want: ['company.kid', 'skill.REFLEX', 'genre.shooter'], age: 8 },
    { q: 'thích lái xe máy với đá bóng, ko thích giải đố', want: ['genre.racing', 'genre.sports'], not: ['skill.LOGIC'] },
    { q: 'game ninja chiến đấu tốc độ', want: ['mood.thrill', 'genre.action'] },
    // "bạn"/"bán"/"bàn" có dấu không bị đọc là "bắn".
    { q: 'game cho bạn bè cùng chơi', want: ['company.two'], not: ['genre.shooter', 'company.kid'] },
    { q: 'bàn cờ trí tuệ', want: ['skill.LOGIC'], not: ['genre.shooter'] },
    // Tiếng Anh vẫn đọc được.
    { q: 'racing and shooting games', want: ['genre.racing', 'genre.shooter'] },
];

test('S13 · reads 20+ natural Vietnamese sentences, with and without accents and chat spellings', () => {
    assert.ok(CASES.length >= 20);
    for (const c of CASES) {
        const read = readAsk(c.q);
        const got = askValues(read);
        assert.deepEqual(got, c.want, `"${c.q}" → ${got.join(', ')}`);
        for (const v of c.not ?? []) assert.ok(!got.includes(v), `"${c.q}" must not read ${v}`);
        if (c.age !== undefined) assert.equal(read.age, c.age, `"${c.q}" age`);
        if (c.notGenres) assert.deepEqual(read.notGenres, c.notGenres, `"${c.q}" ruled out`);
    }
});

test('S13 · Minh\'s question leaves no topic behind and answers with racing and shooting games, mixed', () => {
    const q = 'Em 15 tuổi, thích đua xe với bắn nhau, có game nào chơi trên điện thoại không?';
    const a = answerQuestion(q);
    assert.equal(a.rest, '');
    assert.equal(a.picks.length, 8);
    // Never the old answer: no Ludo, no Snakes and Ladders, nothing picked for "two players".
    for (const p of a.picks) {
        assert.ok(!p.why.includes('company.two'), p.game.title);
        assert.ok(!/ludo|snakes/i.test(p.game.title), p.game.title);
        assert.ok(p.why.some((w) => w.startsWith('genre.')), p.game.title);
    }
    // Both kinds show up in the first four.
    const first = a.picks.slice(0, 4).flatMap((p) => p.why);
    assert.ok(first.includes('genre.racing'));
    assert.ok(first.includes('genre.shooter') || first.includes('genre.action'));
});

test('S13 · a kind named is a hard rule, and a kind ruled out never comes back', () => {
    for (const p of answerQuestion('game đua xe').picks) {
        assert.ok(genreFit(getPlayComboGame(p.game.id)!, 'racing') > 0, p.game.title);
    }
    for (const p of answerQuestion('đua xe nhưng ko bắn nhau').picks) {
        assert.equal(genreFit(getPlayComboGame(p.game.id)!, 'shooter'), 0, p.game.title);
    }
});

test('S13 · a kind with no game fit is reported, not papered over', () => {
    // Every shooting game hidden: the answer says "bắn súng" is missing and stands in action games.
    const hidden = playComboGames.filter((g) => genreFit(g, 'shooter') > 0).map((g) => g.id);
    const a = answerQuestion('thích đua xe với bắn súng', { hidden });
    assert.deepEqual(a.missing, ['genre.shooter']);
    assert.ok(a.picks.some((p) => p.why.includes('genre.action')));
    assert.ok(a.picks.some((p) => p.why.includes('genre.racing')));
    // A real shooting game is put before a stand-in.
    const shoot = answerQuestion('bắn súng');
    assert.deepEqual(shoot.missing, []);
    assert.ok(shoot.picks[0].why.includes('genre.shooter'));
});

test('S13 · dropping a kind gives the question back without it', () => {
    const read = readAsk('thích đua xe với bắn nhau');
    assert.equal(without(read, 'genre.shooter'), 'thích đua xe với');
    assert.equal(without(read, 'genre.racing'), 'thích với bắn nhau');
});
