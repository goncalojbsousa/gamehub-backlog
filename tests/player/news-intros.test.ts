/** Ready-made share messages of an article (docs/nghiep-vu/94, mục 3): filled from the article, never with a gap. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { translations } from '../../src/constants/translations';
import { locales } from '../../src/constants/locale-labels';
import type { LocaleCode } from '../../src/constants/locales';
import { ALL_NEWS, findNews, type NewsMeta } from '../../src/lib/news/articles';
import { asQuestion, newsIntros } from '../../src/lib/news/intros';
import type { ServerT } from '../../src/lib/i18n/server-t';
import type { NewsText } from '../../src/lib/news/types';
import { introText, pickIntro } from '../../src/lib/share/intro';
import { DAY_LIMIT_MS, GAME_LIMIT_MS } from '../../src/lib/player/age';
import { aiAllowedFor } from '../../src/lib/search/ai-gate';
import { canTypeFor } from '../../src/lib/chip/talk';

/** serverT without its 'server-only' guard. */
const say = (locale: LocaleCode): ServerT => (key, params = {}) =>
    ((translations[locale] as Record<string, string>)[key] ?? '').replace(/\{(\w+)\}/g, (m, n: string) => (n in params ? String(params[n]) : m));
const intros = (n: NewsMeta, locale: LocaleCode) => newsIntros(n, locale, say(locale), say('en'));
const LINK = 'https://game9k.com/s/AbCdEf1234';
const heart = findNews('heart-beat-guide')!;
const HEALTH = 'Game là kiến thức phổ thông, không phải lời khuyên y tế.';

test('heart-beat-guide has all seven messages, word for word', () => {
    const said = Object.fromEntries(intros(heart, 'vi').map((x) => [x.no, introText(x, LINK)]));
    const game = 'Chip Hoà Cùng Nhịp Đập';
    const title = 'Chip Hoà Cùng Nhịp Đập: chỉnh nhịp tim cho cả cơ thể đủ O₂';
    assert.deepEqual(Object.keys(said), ['1', '2', '3', '4', '5', '6', '7']);
    assert.equal(said[1], `Chip đang kể: ${heart.vi.story[0]}\n\nLúc nghỉ, lúc đi nhanh, lúc đá bóng: tim và phổi cần nhịp khác nhau. Chip chỉ cách tìm chỗ nghẽn để cả cơ thể đủ O₂.\nChơi ${game} cùng Chip, miễn phí, không cần cài: ${LINK}`);
    assert.equal(said[2], `Bạn giữ nhịp tim được bao lâu khi đá bóng? Mình vừa đọc mẹo của Chip, bạn thử xem sao: ${LINK}`);
    assert.equal(said[3], `Một bài ngắn giúp con hiểu nhịp tim và hơi thở qua game ${game}. Đọc 2 phút, chơi ngay trên trình duyệt, miễn phí, không quảng cáo trong game: ${LINK}\n${HEALTH}`);
    assert.equal(said[4], `Gợi ý 10 phút cho giờ Khoa học tự nhiên: đọc bài "${title}" rồi cho cả lớp chơi ${game}. Chạy trên trình duyệt, không cần tài khoản: ${LINK}`);
    const [a, b, c] = heart.vi.share!.tips!;
    assert.equal(said[5], `3 mẹo chơi ${game} từ Chip:\n1. ${a}\n2. ${b}\n3. ${c}\nĐọc đủ: ${LINK}`);
    assert.ok(said[6].startsWith('Chip là chú cáo hoa tiêu trên Game9K. Ba mẹ yên tâm:\n• ') && said[6].endsWith(`Bài hôm nay: ${title} – ${LINK}`));
    assert.equal(said[7], `${game}: chỉnh nhịp tim và nhịp thở để cả cơ thể đủ O₂. Bấm là chơi 👉 ${LINK}`);
});

test('every message of every article, in the 12 languages, is whole: one link, no gap, no unfilled word', () => {
    for (const n of ALL_NEWS) {
        for (const { code } of locales) {
            const list = intros(n, code as LocaleCode);
            const nos = list.map((x) => x.no);
            assert.ok(nos.includes(2) && nos.includes(6), `${n.slug} ${code}`);
            assert.deepEqual(nos, [...new Set(nos)].sort(), `${n.slug} ${code}`);
            if (n.game) for (const no of [1, 5, 7]) assert.ok(nos.includes(no), `${n.slug} ${code}: ${no}`);
            for (const x of list) {
                const at = `${n.slug} ${code} ${x.no}: ${x.text}`;
                assert.equal(x.text.split('{link}').length, 2, at);
                assert.doesNotMatch(x.text.replace('{link}', ''), /[{}]|\bundefined\b|\bnull\b|\?\?|\n{3}|: *\n\n| {2}/, at);
                assert.ok(x.name, at);
                // Nothing pushes, promises or counts down (skill game9k-player-delight).
                assert.doesNotMatch(x.text, /nhanh lên|nhanh tay|đừng bỏ lỡ|sắp hết|nhận quà|thưởng ngay|hurry|don.t miss|prize|Chíp/i, at);
            }
            assert.equal(list.find((x) => x.no === 2)!.text.match(/\?/g)?.length, 1, `${n.slug} ${code}: one question mark`);
        }
    }
});

test('a message whose words are missing is left out', () => {
    const bare = (t: NewsText): NewsText => ({ ...t, title: 'Một tiêu đề', dare: 'Chơi thử nhé.', tips: t.tips.slice(0, 2), share: undefined });
    const nos = (n: NewsMeta) => intros({ ...n, vi: bare(n.vi) }, 'vi').map((x) => x.no);
    // "Khoa học cơ thể" is a subject, so parents and teachers keep theirs; "Game hành động" is not.
    assert.deepEqual(nos(heart), [1, 3, 4, 6, 7]);
    assert.deepEqual(nos({ ...heart, topic: 'arcade' }), [1, 6, 7]);
    assert.deepEqual(nos({ ...heart, topic: 'arcade', game: null }), [6]);
    // A dare that asks something is the question when none was written.
    const asks = intros({ ...heart, vi: { ...heart.vi, share: undefined } }, 'vi').find((x) => x.no === 2);
    assert.ok(asks?.text.startsWith('Bạn giữ nhịp khi đá bóng được bao lâu? '));
});

test('a question ends with exactly one "?"', () => {
    for (const q of ['Bao lâu', 'Bao lâu?', 'Bao lâu??', 'Bao lâu ?', 'Bao lâu.']) assert.equal(asQuestion(q), 'Bao lâu?');
});

test('the "not medical advice" line is on the message for parents of a health article, nowhere else', () => {
    const health = ALL_NEWS.filter((n) => n.health || n.topic === 'body').map((n) => n.slug);
    assert.ok(health.includes('heart-beat-guide') && health.includes('nerve-path-guide') && !health.includes('leaf-cell-guide'));
    for (const n of ALL_NEWS) {
        for (const x of intros(n, 'vi')) assert.equal(x.text.includes(HEALTH), x.no === 3 && health.includes(n.slug), `${n.slug} ${x.no}`);
        // An article that calls itself no medical advice is a health article.
        if (/y tế|bác sĩ/.test(n.vi.note ?? '')) assert.ok(health.includes(n.slug), n.slug);
    }
});

test('what message 6 tells parents is what the code does', () => {
    const text = intros(heart, 'vi').find((x) => x.no === 6)!.text;
    assert.ok(text.includes(`tối đa ${GAME_LIMIT_MS / 60_000} phút mỗi game, ${DAY_LIMIT_MS / 60_000} phút mỗi ngày`));
    assert.equal(canTypeFor('ai', false, true), false, 'ready-made questions only');
    for (const who of [null, { birthYear: null }, { birthYear: 2012 }]) assert.equal(aiAllowedFor(who, 2026), false, 'nothing typed leaves the server');
});

test('the first message is the default; the last picked one is remembered when the article has it', () => {
    const list = intros(heart, 'vi');
    assert.equal(pickIntro(list, null)?.no, 1);
    assert.equal(pickIntro(list, '5')?.no, 5);
    assert.equal(pickIntro(list.filter((x) => x.no !== 5), '5')?.no, 1);
    assert.equal(pickIntro(list, 'x')?.no, 1);
    assert.equal(pickIntro(undefined, '5'), undefined);
});
