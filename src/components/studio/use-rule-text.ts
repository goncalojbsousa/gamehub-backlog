'use client';

/**
 * The G9K rules in the visitor's language: Vietnamese and English live with the rules
 * (src/lib/studio/game-rules.ts), the other ten load when chosen, in the same file as the link check's
 * wording (src/components/studio/copy-locales/), so a language is one download.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';
import { GAME_RULES, type GameRule, type RuleTexts } from '@/src/lib/studio/game-rules';

const VI: RuleTexts = Object.fromEntries(GAME_RULES.map((r) => [r.code, r.vi]));
const EN: RuleTexts = Object.fromEntries(GAME_RULES.map((r) => [r.code, r.en]));

const loaders: CopyLoaders<RuleTexts> = {
    zh: () => import('./copy-locales/zh').then((m) => ({ default: m.rules })),
    es: () => import('./copy-locales/es').then((m) => ({ default: m.rules })),
    hi: () => import('./copy-locales/hi').then((m) => ({ default: m.rules })),
    ar: () => import('./copy-locales/ar').then((m) => ({ default: m.rules })),
    fr: () => import('./copy-locales/fr').then((m) => ({ default: m.rules })),
    pt: () => import('./copy-locales/pt').then((m) => ({ default: m.rules })),
    ru: () => import('./copy-locales/ru').then((m) => ({ default: m.rules })),
    ja: () => import('./copy-locales/ja').then((m) => ({ default: m.rules })),
    ko: () => import('./copy-locales/ko').then((m) => ({ default: m.rules })),
    it: () => import('./copy-locales/it').then((m) => ({ default: m.rules })),
};

/** `(rule) => { title, text }` in the current language, English while a translation loads. */
export function useRuleText(): (rule: GameRule) => { title: string; text: string } {
    const texts = usePageCopy(useLanguage().locale, VI, EN, loaders);
    return (rule) => texts[rule.code] ?? rule.en;
}
