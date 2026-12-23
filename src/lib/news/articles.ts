/**
 * Tin của Chip (docs/nghiep-vu/94-tin-cua-chip.md): the list of articles, without their words.
 * Light on purpose: the share pages (/s/<code>) and the sitemap read it too. The words are in
 * ./content/vi.ts and ./content/en.ts, read only by the server.
 *
 * A new article: add a line at the TOP (newest first) with the next `no`, write it in both
 * content files, add its title and one-line summary to ./content/cards.ts, then run
 * `node tools/news/build-images.mjs` for its pictures.
 */

export const NEWS_TOPICS = ['chip', 'body', 'puzzle', 'plants', 'chemistry', 'microbes'] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];

export interface NewsMeta {
    /** Never changes and is never reused: a share link names its article by this number (ShareLink.score of a GAME link). */
    no: number;
    /** Address: /news/<slug>, English (skill game9k-english-urls). */
    slug: string;
    /** The own game it is about (src/data/own-games.ts); null when it is about Game9K itself. */
    game: string | null;
    topic: NewsTopic;
    /** Vietnam date of publication. */
    date: string;
    /** The game can also be played by two people on one device. */
    twoPlayers?: boolean;
}

/** The languages the articles are written in; the ten others read the English one, whose address stays the canonical. */
export const NEWS_LOCALES = ['vi', 'en'] as const;

/** Newest first. */
export const NEWS: readonly NewsMeta[] = [
    { no: 13, slug: 'chip-news-launch', game: null, topic: 'chip', date: '2026-12-23' },
    { no: 12, slug: 'cell-patrol-guide', game: 'g9k-cell-patrol', topic: 'body', date: '2026-12-23', twoPlayers: true },
    { no: 11, slug: 'organ-tank-guide', game: 'g9k-organ-tank', topic: 'body', date: '2026-12-23', twoPlayers: true },
    { no: 10, slug: 'immune-team-guide', game: 'g9k-immune-team', topic: 'body', date: '2026-12-23', twoPlayers: true },
    { no: 9, slug: 'carbon-chain-guide', game: 'g9k-carbon-chain', topic: 'chemistry', date: '2026-12-23' },
    { no: 8, slug: 'meal-journey-guide', game: 'g9k-meal-journey', topic: 'body', date: '2026-12-23' },
    { no: 7, slug: 'pea-garden-guide', game: 'g9k-pea-garden', topic: 'plants', date: '2026-12-23' },
    { no: 6, slug: 'rice-field-guide', game: 'g9k-rice-field', topic: 'plants', date: '2026-12-23' },
    { no: 5, slug: 'heart-beat-guide', game: 'g9k-heart-beat', topic: 'body', date: '2026-12-23' },
    { no: 4, slug: 'nerve-path-guide', game: 'g9k-nerve-path', topic: 'puzzle', date: '2026-12-23' },
    { no: 3, slug: 'molecule-lab-guide', game: 'g9k-molecule-lab', topic: 'chemistry', date: '2026-12-23' },
    { no: 2, slug: 'leaf-cell-guide', game: 'g9k-leaf-cell', topic: 'plants', date: '2026-12-23' },
    { no: 1, slug: 'pond-drop-guide', game: 'g9k-pond-drop', topic: 'microbes', date: '2026-12-23' },
];

export const newsPath = (slug: string): string => `/news/${slug}`;
export const findNews = (slug: string): NewsMeta | undefined => NEWS.find((n) => n.slug === slug);

/**
 * The article a share link stands for, or null. The row of share buttons of an article makes a GAME
 * link whose `score` is the article's number (as a recap link names its year), so no new kind and no
 * migration; a plain game link has no score.
 */
export function sharedNews(link: { kind: string; score: number | null } | null): NewsMeta | null {
    if (link?.kind !== 'GAME' || link.score === null) return null;
    return NEWS.find((n) => n.no === link.score) ?? null;
}

/** File name of the article's own pictures: the game's cover name, or the slug for one without a game. */
const pictureName = (n: NewsMeta): string => (n.game ? n.game.replace(/^g9k-/, '') : n.slug);

export const newsCover = (n: NewsMeta): string => (n.game ? `/g/covers/${pictureName(n)}.webp` : `/news/${pictureName(n)}.webp`);
export const newsCoverSmall = (n: NewsMeta): string => (n.game ? `/g/covers/${pictureName(n)}-320.webp` : `/news/${pictureName(n)}-320.webp`);
/** A square picture of the game being played (720×720), null when there is no game. */
export const newsShot = (n: NewsMeta): string | null => (n.game ? `/news/${pictureName(n)}-play.webp` : null);
/** The 1200×630 share picture, with the Vietnamese or the English title on it. */
export const newsOgImage = (n: NewsMeta, lang: 'vi' | 'en'): string => `/news/share/${n.slug}-${lang}.jpg`;

/** Other articles to read next: the same topic first, then the newest. */
export function relatedNews(n: NewsMeta, count: number): NewsMeta[] {
    const others = NEWS.filter((x) => x.no !== n.no);
    return [...others.filter((x) => x.topic === n.topic), ...others.filter((x) => x.topic !== n.topic)].slice(0, count);
}
