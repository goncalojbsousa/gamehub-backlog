import 'server-only';
import type { LocaleCode } from '@/src/constants/locales';
import { translations, type TranslationKey } from '@/src/constants/translations';

export type ServerT = (key: TranslationKey, params?: Record<string, string | number>) => string;

/**
 * `t()` for a server component: the same strings and `{token}` filling as
 * `useLanguage().t`, without sending the strings or the component to the browser.
 * A page drawn only from server data (e.g. /leaderboard) uses it so none of its
 * markup becomes page JavaScript (.claude/skills/game9k-fast-load, mục 5).
 */
export function serverT(locale: LocaleCode): ServerT {
    const strings = translations[locale];
    const vi = translations.vi;
    return (key, params) => {
        const template = strings[key] ?? vi[key] ?? '';
        if (!params) return template;
        return template.replace(/\{(\w+)\}/g, (match, name: string) => (Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match));
    };
}
