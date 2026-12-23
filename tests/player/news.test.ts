/** Tin của Chip (docs/nghiep-vu/94-tin-cua-chip.md): every article is complete, leads into a real game and shares well. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ownGames, playPath, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { locales } from '../../src/constants/locale-labels';
import { ALL_NEWS, NEWS, NEWS_LOCALES, NEWS_TOPICS, guideOf, newsCover, newsCoverSmall, newsNumber, newsOgImage, newsPath, newsShots, pictureName, relatedNews, sharedNews } from '../../src/lib/news/articles';
import { newsPlayHref } from '../../src/lib/news/read';
import type { NewsText } from '../../src/lib/news/types';
import { shareCopy, shareTarget } from '../../src/lib/share/meta';
import { sitemapEntries } from '../../src/lib/seo/sitemap-data';
import { pageMeta } from '../../src/lib/seo/meta';

const pub = (p: string) => path.resolve(__dirname, '../../public', p.slice(1));
const lines = (t: NewsText) => [t.title, t.dek, ...t.story, ...t.steps, ...t.tips, ...t.facts, t.who, t.time, t.dare, t.note ?? '', ...Object.values(t.heads ?? {})];
const all = ALL_NEWS.flatMap((n) => [...lines(n.vi), ...lines(n.en), ...Object.values(n.cards), ...n.shots.flatMap((x) => [x.vi, x.en])]);
const words = (t: NewsText) => lines(t).join(' ').split(/\s+/).length;

test('every file of src/data/news is an article; its name is its address', () => {
    const files = readdirSync(path.resolve(__dirname, '../../src/data/news')).map((f) => f.replace(/\.ts$/, ''));
    assert.deepEqual(ALL_NEWS.map((n) => n.slug).sort(), files.sort());
    assert.equal(new Set(ALL_NEWS.map((n) => n.no)).size, ALL_NEWS.length, 'two slugs share a number: rename one');
    assert.equal(newsNumber('leaf-cell-guide'), newsNumber('leaf-cell-guide'));
    for (const n of ALL_NEWS) {
        assert.match(n.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
        // Named after the game, so two sessions cannot pick two names for one guide.
        if (n.game) assert.equal(n.slug, `${pictureName(n)}-guide`);
        assert.ok(NEWS_TOPICS.includes(n.topic), n.slug);
        assert.match(n.date, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, n.slug);
    }
    assert.ok(NEWS.length > 0 && NEWS.every((n) => !n.draft));
    NEWS.slice(1).forEach((n, i) => assert.ok(NEWS[i].date >= n.date, n.slug));
});

test('every article is about a game that exists, and "Chơi ngay" opens its play page', () => {
    for (const n of ALL_NEWS) {
        if (!n.game) {
            assert.equal(newsPlayHref(n), '/play');
            continue;
        }
        assert.ok(ownGames.some((g) => g.id === n.game) && !RETIRED_OWN_GAMES.has(n.game), n.slug);
        assert.equal(newsPlayHref(n), playPath(n.game));
    }
});

test('a game page links to its guide only when one is published', () => {
    for (const g of ownGames) assert.equal(guideOf(g.id)?.slug, NEWS.find((n) => n.game === g.id)?.slug);
    assert.equal(guideOf('g9k-immune-team')?.slug, 'immune-team-guide');
    assert.equal(guideOf('g9k-lat-the'), undefined, 'a retired game never gets a guide');
    for (const n of ALL_NEWS) if (n.draft && n.game) assert.equal(guideOf(n.game), undefined, `${n.slug} is a draft`);
});

test('every article is written in full in Vietnamese and English, with a card line in the ten other languages', () => {
    for (const n of ALL_NEWS) {
        for (const t of [n.vi, n.en]) {
            assert.ok(t.dek.length >= 60 && t.dek.length <= 160, `${n.slug}: summary of ${t.dek.length} letters`);
            assert.ok(t.story.length >= 2 && t.steps.length >= 4 && t.tips.length >= 4 && t.facts.length >= 3, n.slug);
            assert.ok(words(t) >= 250, `${n.slug}: only ${words(t)} words`);
        }
        assert.ok(!n.game || n.shots.length > 0, `${n.slug}: a picture of the game`);
        for (const part of ['story', 'steps', 'tips', 'facts'] as const) assert.equal(n.vi[part].length, n.en[part].length, `${n.slug} ${part}`);
        assert.equal(Boolean(n.vi.note), Boolean(n.en.note), n.slug);
        for (const { code } of locales) if (code !== 'vi' && code !== 'en') assert.ok(n.cards[code]?.length > 10, `${n.slug} ${code}`);
    }
});

test('the content rules hold (docs/quy-tac/02)', () => {
    const banned = /nobel|đỏ đen|cờ bạc|casino|poker|may rủi|trúng thưởng|nft|crypto|người ngoài hành tinh|alien|kỳ bí|đã kiểm chứng|chỉ còn \d|đừng bỏ lỡ|nhanh tay|hurry|don.t miss|máu me|chíp/i;
    for (const line of all) assert.doesNotMatch(line, banned);
    // A phage or a prion is not a species.
    for (const line of all) assert.doesNotMatch(line, /loài (thể thực khuẩn|phage|prion|virus)/i);
});

test('Chip Tuần Tra Tế Bào keeps the approved words', () => {
    const t = ALL_NEWS.find((n) => n.slug === 'cell-patrol-guide')!.vi;
    const withWord = lines(t).filter((l) => /ung thư/i.test(l));
    assert.equal(withWord.length, 1, 'said once, as the game notebook does');
    assert.match(withWord[0], /ngoài đời có tế bào ung thư vẫn trốn được/);
    assert.ok(t.facts.includes(withWord[0]));
    assert.equal(t.note, 'Game là kiến thức phổ thông, không phải lời khuyên y tế.');
    assert.match(t.title, /khối tế bào lạ/);
    assert.doesNotMatch(lines(t).join(' '), /khối u\b|chữa|khỏi bệnh|giết/i);
    for (const n of ALL_NEWS) if (n.slug !== 'cell-patrol-guide') assert.doesNotMatch(lines(n.vi).join(' '), /ung thư/i, n.slug);
});

test('every picture exists; the share picture is a 1200×630 JPEG', () => {
    for (const n of ALL_NEWS) {
        for (const file of [newsCover(n), newsCoverSmall(n), ...newsShots(n)]) assert.ok(existsSync(pub(file)), file);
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
        assert.equal(copy.title, n.vi.title);
        assert.equal(copy.description, n.vi.dek);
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
        assert.equal(list.length, Math.min(6, NEWS.length - 1));
        assert.equal(new Set([n.no, ...list.map((x) => x.no)]).size, list.length + 1);
        const same = NEWS.filter((x) => x.topic === n.topic && x.no !== n.no).length;
        assert.ok(list.slice(0, Math.min(same, 6)).every((x) => x.topic === n.topic), n.slug);
    }
});
