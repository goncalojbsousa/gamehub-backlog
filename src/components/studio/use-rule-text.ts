'use client';

/**
 * The G9K rules in the visitor's language: Vietnamese and English live with the rules
 * (src/lib/studio/game-rules.ts), the other ten load when chosen (src/lib/studio/rule-locales/).
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';
import { GAME_RULES, type GameRule, type RuleTexts } from '@/src/lib/studio/game-rules';

const VI: RuleTexts = Object.fromEntries(GAME_RULES.map((r) => [r.code, r.vi]));
const EN: RuleTexts = Object.fromEntries(GAME_RULES.map((r) => [r.code, r.en]));

const loaders: CopyLoaders<RuleTexts> = {
    zh: () => import('@/src/lib/studio/rule-locales/zh'),
    es: () => import('@/src/lib/studio/rule-locales/es'),
    hi: () => import('@/src/lib/studio/rule-locales/hi'),
    ar: () => import('@/src/lib/studio/rule-locales/ar'),
    fr: () => import('@/src/lib/studio/rule-locales/fr'),
    pt: () => import('@/src/lib/studio/rule-locales/pt'),
    ru: () => import('@/src/lib/studio/rule-locales/ru'),
    ja: () => import('@/src/lib/studio/rule-locales/ja'),
    ko: () => import('@/src/lib/studio/rule-locales/ko'),
    it: () => import('@/src/lib/studio/rule-locales/it'),
};

/** `(rule) => { title, text }` in the current language, English while a translation loads. */
export function useRuleText(): (rule: GameRule) => { title: string; text: string } {
    const texts = usePageCopy(useLanguage().locale, VI, EN, loaders);
    return (rule) => texts[rule.code] ?? rule.en;
}
