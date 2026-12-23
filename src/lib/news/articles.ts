/**
 * Bài viết từ Chip (docs/nghiep-vu/94-tin-cua-chip.md): the articles of src/data/news/, gathered by
 * tools/news/list.cjs. Server only: a 'use client' file must not reach it (tests/player/client-bundle.test.ts).
 */
import { ownGames } from '@/src/data/own-games';
import { ARTICLES } from './all.generated';
import type { NewsArticle } from './types';

export { NEWS_TOPICS, type NewsTopic } from './types';

export interface NewsMeta extends NewsArticle {
    slug: string;
    /** Names the article in a share link (ShareLink.score of a GAME link); from the slug, so nobody hands out numbers. */
    no: number;
}

/** 32-bit FNV-1a of the slug: the same number for ever, no list to keep. */
export function newsNumber(slug: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < slug.length; i++) h = Math.imul(h ^ slug.charCodeAt(i), 0x01000193) >>> 0;
    return h;
}

/** The languages the articles are written in; the ten others read the English one, whose address stays the canonical. */
export const NEWS_LOCALES = ['vi', 'en'] as const;

/** Every article file, drafts too, newest first. */
export const ALL_NEWS: readonly NewsMeta[] = Object.entries(ARTICLES)
    .map(([slug, a]) => ({ ...a, slug, no: newsNumber(slug) }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

/** The published ones, newest first. */
export const NEWS: readonly NewsMeta[] = ALL_NEWS.filter((n) => !n.draft);

export const newsPath = (slug: string): string => `/news/${slug}`;
export const findNews = (slug: string): NewsMeta | undefined => NEWS.find((n) => n.slug === slug);
/** The guide of a game, for its play page; undefined until one is published. */
export const guideOf = (gameId: string): NewsMeta | undefined => NEWS.find((n) => n.game === gameId);

/**
 * The article a share link stands for, or null: a GAME link whose `score` is the article's number (as a
 * recap link names its year), so no new kind and no migration. A plain game link has no score.
 */
export function sharedNews(link: { kind: string; score: number | null } | null): NewsMeta | null {
    if (link?.kind !== 'GAME' || link.score === null) return null;
    return NEWS.find((n) => n.no === link.score) ?? null;
}

/** Cover name of the game ("leaf-cell"), or the slug of an article without a game. */
export const pictureName = (n: Pick<NewsMeta, 'game' | 'slug'>): string =>
    n.game ? (ownGames.find((g) => g.id === n.game)?.image.replace(/^.*\/|\.png$/g, '') ?? n.slug) : n.slug;

const coverDir = (n: NewsMeta) => (n.game ? '/g/covers' : '/news');
export const newsCover = (n: NewsMeta): string => `${coverDir(n)}/${pictureName(n)}.webp`;
export const newsCoverSmall = (n: NewsMeta): string => `${coverDir(n)}/${pictureName(n)}-320.webp`;
/** The pictures of `shots`, 720×720, in order. */
export const newsShots = (n: NewsMeta): string[] => n.shots.map((_, i) => `/news/${pictureName(n)}-play-${i + 1}.webp`);
/** The 1200×630 share picture, with the Vietnamese or the English title on it. */
export const newsOgImage = (n: NewsMeta, lang: 'vi' | 'en'): string => `/news/share/${n.slug}-${lang}.jpg`;

/**
 * The block at the end of every page: a game's own guide first, then its topic, then the newest.
 * Without a guide, the newest of each topic, so the few cards are about different things.
 */
export function stripNews(gameId: string | null, count: number): NewsMeta[] {
    const guide = gameId ? guideOf(gameId) : undefined;
    if (guide) return [guide, ...relatedNews(guide, count - 1)];
    const lead = NEWS.filter((n, i) => NEWS.findIndex((x) => x.topic === n.topic) === i);
    return [...lead, ...NEWS.filter((n) => !lead.includes(n))].slice(0, count);
}

/** Other articles to read next: the same topic first, then the newest. */
export function relatedNews(n: NewsMeta, count: number): NewsMeta[] {
    const others = NEWS.filter((x) => x.no !== n.no);
    return [...others.filter((x) => x.topic === n.topic), ...others.filter((x) => x.topic !== n.topic)].slice(0, count);
}
