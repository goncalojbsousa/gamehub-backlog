/**
 * Wiki Game9K (docs/nghiep-vu/117-wiki-game9k.md): the pages of src/data/wiki/, gathered by tools/wiki/list.cjs.
 * Server only: a 'use client' file must not reach it (tests/player/client-bundle.test.ts).
 */
import type { LocaleCode } from '@/src/constants/locales';
import { PAGES } from './all.generated';
import type { WikiCategory, WikiLang, WikiPage, WikiText } from './types';

export type WikiGroup = 'games' | 'studios' | 'science' | 'world' | 'glossary' | 'events';

/** The six groups of the front page, in order, and the categories (first part of the address) of each. */
export const WIKI_GROUPS: ReadonlyArray<{ id: WikiGroup; icon: string; categories: readonly WikiCategory[] }> = [
    { id: 'games', icon: '🎮', categories: ['games'] },
    { id: 'science', icon: '🔭', categories: ['space', 'life', 'chemistry'] },
    { id: 'world', icon: '🦊', categories: ['world'] },
    { id: 'glossary', icon: '📖', categories: ['glossary'] },
    { id: 'events', icon: '🎉', categories: ['events'] },
    { id: 'studios', icon: '🛠️', categories: ['studios'] },
];

export const WIKI_CATEGORIES: readonly WikiCategory[] = WIKI_GROUPS.flatMap((g) => g.categories);
export const isWikiCategory = (value: string): value is WikiCategory => (WIKI_CATEGORIES as readonly string[]).includes(value);

/** The languages pages are written in; the ten others read the English one. */
export const WIKI_LOCALES = ['vi', 'en'] as const;

/** Every page, last updated first. */
export const WIKI: readonly WikiPage[] = Object.values(PAGES).sort((a, b) => b.updated.localeCompare(a.updated) || a.slug.localeCompare(b.slug));

export const wikiKey = (p: Pick<WikiPage, 'category' | 'slug'>): string => `${p.category}/${p.slug}`;
export const wikiPath = (p: Pick<WikiPage, 'category' | 'slug'>): string => `/wiki/${wikiKey(p)}`;

const BY_KEY = new Map(WIKI.map((p) => [wikiKey(p), p]));
export const findWiki = (category: string, slug: string): WikiPage | undefined => BY_KEY.get(`${category}/${slug}`);
export const wikiIn = (category: WikiCategory): WikiPage[] => WIKI.filter((p) => p.category === category);

/** Vietnamese on Vietnamese pages, English on all others. */
export const wikiLang = (locale: LocaleCode): WikiLang => (locale === 'vi' ? 'vi' : 'en');

/** The page's words for a site language, and the language they are really in: Vietnamese while there is no English text. */
export function wikiText(page: WikiPage, locale: LocaleCode): { lang: WikiLang; text: WikiText } {
    const en = wikiLang(locale) === 'en' ? page.text.en : undefined;
    return en ? { lang: 'en', text: en } : { lang: 'vi', text: page.text.vi };
}

/** The wiki page about one game, for its play page. */
export const wikiOfGame = (gameId: string): WikiPage | undefined => WIKI.find((p) => p.category === 'games' && p.gameIds?.includes(gameId));

/** "Từ trong ngày": one glossary page per day in Vietnam, the same for everybody. */
export function wordOfDay(now: Date): WikiPage | undefined {
    const words = wikiIn('glossary').sort((a, b) => a.slug.localeCompare(b.slug));
    const day = Math.floor((now.getTime() + 7 * 3_600_000) / 86_400_000);
    return words[day % words.length];
}

/** What to read next: the pages named by `related`, then others of the same category. */
export function relatedWiki(page: WikiPage, count: number): WikiPage[] {
    const named = (page.related ?? []).flatMap((key) => BY_KEY.get(key) ?? []);
    return [...new Set([...named, ...wikiIn(page.category)])].filter((p) => p !== page).slice(0, count);
}
