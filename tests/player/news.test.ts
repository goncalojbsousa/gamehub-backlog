/** Tin của Chip (docs/nghiep-vu/94-tin-cua-chip.md): every article is complete, leads into a real game and shares well. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ownGames, playPath, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { locales } from '../../src/constants/locale-labels';
import { NEWS, NEWS_LOCALES, NEWS_TOPICS, newsCover, newsCoverSmall, newsOgImage, newsPath, newsShot, relatedNews, sharedNews } from '../../src/lib/news/articles';
import { NEWS_VI } from '../../src/lib/news/content/vi';
import { NEWS_EN } from '../../src/lib/news/content/en';
import { NEWS_CARDS, cardDek } from '../../src/lib/news/content/cards';
import { newsPlayHref } from '../../src/lib/news/read';
import type { NewsText } from '../../src/lib/news/content/types';
import { shareCopy, shareTarget } from '../../src/lib/share/meta';
import { sitemapEntries } from '../../src/lib/seo/sitemap-data';
import { pageMeta } from '../../src/lib/seo/meta';

const pub = (p: string) => path.resolve(__dirname, '../../public', p.slice(1));
const lines = (t: NewsText) => [t.title, t.dek, ...t.story, ...t.steps, ...t.tips, ...t.facts, t.who, t.time, t.dare, t.shot ?? '', t.note ?? '', ...Object.values(t.heads ?? {})];
const all = NEWS.flatMap((n) => [NEWS_VI[n.slug], NEWS_EN[n.slug]].flatMap(lines).concat(NEWS_CARDS[n.slug]));

test('addresses and numbers are unique, addresses are plain English words, dates run newest first', () => {
    assert.equal(new Set(NEWS.map((n) => n.slug)).size, NEWS.length);
    assert.equal(new Set(NEWS.map((n) => n.no)).size, NEWS.length);
    for (const n of NEWS) {
        assert.match(n.slug, /^[a-z]+(-[a-z]+)*$/);
        assert.match(n.slug, /-(guide|launch)$/);
        assert.ok(NEWS_TOPICS.includes(n.topic));
        assert.match(n.date, /^\d{4}-\d{2}-\d{2}$/);
    }
    NEWS.slice(1).forEach((n, i) => assert.ok(NEWS[i].no > n.no && NEWS[i].date >= n.date, n.slug));
});

test('every article is about a game that exists, and "Chơi ngay" opens its play page', () => {
    for (const n of NEWS) {
        if (!n.game) {
            assert.equal(newsPlayHref(n), '/play');
            continue;
        }
        assert.ok(ownGames.some((g) => g.id === n.game) && !RETIRED_OWN_GAMES.has(n.game), n.slug);
        assert.equal(newsPlayHref(n), playPath(n.game));
        assert.match(newsPlayHref(n), /^\/play\/g9k-[a-z-]+$/);
    }
});

test('every article is written in full in Vietnamese and English, with a card line in the ten other languages', () => {
    assert.deepEqual(Object.keys(NEWS_VI).sort(), NEWS.map((n) => n.slug).sort());
    assert.deepEqual(Object.keys(NEWS_EN).sort(), NEWS.map((n) => n.slug).sort());
    for (const n of NEWS) {
        const [vi, en] = [NEWS_VI[n.slug], NEWS_EN[n.slug]];
        for (const t of [vi, en]) {
            assert.ok(t.dek.length <= 160, `${n.slug}: summary of ${t.dek.length} letters is cut in search results`);
            assert.ok(t.story.length >= 2 && t.steps.length >= 4 && t.tips.length >= 4 && t.facts.length >= 3, n.slug);
            assert.equal(Boolean(t.shot), Boolean(n.game), n.slug);
        }
        for (const part of ['story', 'steps', 'tips', 'facts'] as const) assert.equal(vi[part].length, en[part].length, `${n.slug} ${part}`);
        assert.equal(Boolean(vi.note), Boolean(en.note), n.slug);
        for (const { code } of locales) if (code !== 'vi' && code !== 'en') assert.ok(cardDek(n.slug, code), `${n.slug} ${code}`);
    }
});

test('the content rules hold (docs/quy-tac/02)', () => {
    const banned = /nobel|đỏ đen|cờ bạc|casino|poker|may rủi|trúng thưởng|nft|crypto|người ngoài hành tinh|alien|kỳ bí|đã kiểm chứng|chỉ còn \d|đừng bỏ lỡ|nhanh tay|hurry|don.t miss|máu me|chíp/i;
    for (const line of all) assert.doesNotMatch(line, banned);
    // A phage or a prion is not a species.
    for (const line of all) assert.doesNotMatch(line, /loài (thể thực khuẩn|phage|prion|virus)/i);
});

test('Chip Tuần Tra Tế Bào keeps the approved words', () => {
    const t = NEWS_VI['cell-patrol-guide'];
    const withWord = lines(t).filter((l) => /ung thư/i.test(l));
    assert.equal(withWord.length, 1, 'said once, as the game notebook does');
    assert.match(withWord[0], /ngoài đời có tế bào ung thư vẫn trốn được/);
    assert.ok(t.facts.includes(withWord[0]));
    assert.equal(t.note, 'Game là kiến thức phổ thông, không phải lời khuyên y tế.');
    assert.match(t.title, /khối tế bào lạ/);
    assert.doesNotMatch(lines(t).join(' '), /khối u\b|chữa|khỏi bệnh|giết/i);
    for (const n of NEWS) if (n.slug !== 'cell-patrol-guide') assert.doesNotMatch(lines(NEWS_VI[n.slug]).join(' '), /ung thư/i, n.slug);
});

test('every picture exists; the share picture is a 1200×630 JPEG', () => {
    for (const n of NEWS) {
        for (const file of [newsCover(n), newsCoverSmall(n), newsShot(n)]) if (file) assert.ok(existsSync(pub(file)), file);
        for (const lang of NEWS_LOCALES) {
            const bytes = readFileSync(pub(newsOgImage(n, lang)));
            assert.deepEqual(jpegSize(bytes), [1200, 630], newsOgImage(n, lang));
            assert.ok(bytes.length < 200_000, newsOgImage(n, lang));
        }
    }
});

/** Width and height from the frame header of a JPEG. */
function jpegSize(b: Buffer): [number, number] {
    assert.equal(b.readUInt16BE(0), 0xffd8);
    for (let i = 2; i < b.length; ) {
        const mark = b.readUInt16BE(i);
        if (mark >= 0xffc0 && mark <= 0xffc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + b.readUInt16BE(i + 2);
    }
    throw new Error('no frame');
}

test('a shared link opens the article with its own title; a plain game link is left as it was', async () => {
    const view = { code: 'AAAAAAAAAA', expiresAt: null, expired: false, nickname: null, scoreOrder: 'DESC' as const };
    for (const n of NEWS) {
        const link = { ...view, kind: 'GAME' as const, gameSlug: n.game, score: n.no };
        assert.equal(sharedNews(link), n);
        assert.equal(shareTarget(link), newsPath(n.slug));
        const copy = await shareCopy(link);
        assert.equal(copy.title, NEWS_VI[n.slug].title);
        assert.equal(copy.description, NEWS_VI[n.slug].dek);
    }
    assert.equal(shareTarget({ ...view, kind: 'GAME', gameSlug: 'g9k-leaf-cell', score: null }), '/play/g9k-leaf-cell');
    assert.equal(shareTarget({ ...view, kind: 'RESULT', gameSlug: 'g9k-leaf-cell', score: 2 }), '/play/g9k-leaf-cell');
    assert.equal(sharedNews({ kind: 'GAME', score: 9999 }), null);
});

test('search engines get each article in the two languages it is written in', async () => {
    const entries = (await sitemapEntries('pages')).filter((e) => e.loc.includes('/news/'));
    assert.equal(entries.length, NEWS.length * NEWS_LOCALES.length);
    for (const e of entries) {
        assert.deepEqual(e.alternates?.map((a) => a.hreflang), ['vi', 'en', 'x-default'], e.loc);
        assert.ok(e.images?.length && e.lastmod, e.loc);
    }
    const meta = pageMeta({ title: 'A', description: 'b', path: '/news/leaf-cell-guide', locale: 'en', only: NEWS_LOCALES });
    assert.equal(meta.alternates?.canonical, '/en/news/leaf-cell-guide');
    assert.deepEqual(Object.keys(meta.alternates?.languages ?? {}), ['vi', 'en', 'x-default']);
});

test('related articles: never itself, never twice, same topic first', () => {
    for (const n of NEWS) {
        const list = relatedNews(n, 6);
        assert.equal(list.length, 6);
        assert.equal(new Set([n.no, ...list.map((x) => x.no)]).size, 7);
        const same = NEWS.filter((x) => x.topic === n.topic && x.no !== n.no).length;
        assert.ok(list.slice(0, Math.min(same, 6)).every((x) => x.topic === n.topic), n.slug);
    }
});
