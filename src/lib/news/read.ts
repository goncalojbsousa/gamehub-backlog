/** Server side of Bài Viết từ Chip: an article's words in the page's language. Never import it from a 'use client' file. */
import type { LocaleCode } from '@/src/constants/locales';
import type { ServerT } from '@/src/lib/i18n/server-t';
import type { TranslationKey } from '@/src/constants/translations';
import { playPath } from '@/src/data/own-game-paths';
import { ownGames } from '@/src/data/own-games';
import type { NewsMeta } from './articles';
import type { NewsText } from './types';

/** The language the article itself is written in for a page language: Vietnamese, or English for all others. */
export const newsLang = (locale: LocaleCode): 'vi' | 'en' => (locale === 'vi' ? 'vi' : 'en');

export const newsText = (n: NewsMeta, locale: LocaleCode): NewsText => n[newsLang(locale)];

/** The game's name in the page's language (`owngame.*.title`), or null for an article without a game. */
export function newsGameTitle(n: NewsMeta, t: ServerT): string | null {
    if (!n.game) return null;
    return t(`owngame.${n.game}.title` as TranslationKey) || ownGames.find((g) => g.id === n.game)!.title;
}

/** Where "Chơi ngay" goes: straight to the game's play page, or to the arcade. */
export const newsPlayHref = (n: NewsMeta): string => (n.game ? playPath(n.game) : '/play');

/** Heading and line of a card: the article's own in vi and en, the game's name and a translated line elsewhere. */
export function newsCard(n: NewsMeta, locale: LocaleCode, t: ServerT): { title: string; dek: string } {
    const text = newsText(n, locale);
    if (locale === 'vi' || locale === 'en') return { title: text.title, dek: text.dek };
    return { title: newsGameTitle(n, t) ?? t('nav.chip.news'), dek: n.cards[locale] };
}
