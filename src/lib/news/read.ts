/** Server side of Tin của Chip: an article's words in the page's language. Never import it from a 'use client' file. */
import type { LocaleCode } from '@/src/constants/locales';
import type { ServerT } from '@/src/lib/i18n/server-t';
import type { TranslationKey } from '@/src/constants/translations';
import { ownGames, playPath } from '@/src/data/own-games';
import type { NewsMeta } from './articles';
import { NEWS_VI } from './content/vi';
import { NEWS_EN } from './content/en';
import { cardDek } from './content/cards';
import type { NewsText } from './content/types';

/** The language the article itself is written in for a page language: Vietnamese, or English for all others. */
export const newsLang = (locale: LocaleCode): 'vi' | 'en' => (locale === 'vi' ? 'vi' : 'en');

export const newsText = (slug: string, locale: LocaleCode): NewsText => (newsLang(locale) === 'vi' ? NEWS_VI : NEWS_EN)[slug];

/** The game's name in the page's language (`owngame.*.title`), or null for an article without a game. */
export function newsGameTitle(n: NewsMeta, t: ServerT): string | null {
    if (!n.game) return null;
    return t(`owngame.${n.game}.title` as TranslationKey) || ownGames.find((g) => g.id === n.game)!.title;
}

/** Where "Chơi ngay" goes: straight to the game's play page, or to the arcade. */
export const newsPlayHref = (n: NewsMeta): string => (n.game ? playPath(n.game) : '/play');

/** Heading and line of a card: the article's own in vi and en, the game's name and a translated line elsewhere. */
export function newsCard(n: NewsMeta, locale: LocaleCode, t: ServerT): { title: string; dek: string } {
    const text = newsText(n.slug, locale);
    if (locale === 'vi' || locale === 'en') return { title: text.title, dek: text.dek };
    return { title: newsGameTitle(n, t) ?? t('nav.chip.news'), dek: cardDek(n.slug, locale) ?? text.dek };
}
