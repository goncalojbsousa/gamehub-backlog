import type { LocaleCode } from './locales';
import vi from './i18n/vi';
import en from './i18n/en';
import zh from './i18n/zh';
import es from './i18n/es';
import hi from './i18n/hi';
import ar from './i18n/ar';
import fr from './i18n/fr';
import pt from './i18n/pt';
import ru from './i18n/ru';
import ja from './i18n/ja';
import ko from './i18n/ko';
import it from './i18n/it';
import type { Catalogue } from './i18n/vi';
import { addViStrings } from './i18n/vi-strings';

export type { TranslationKey } from './i18n/vi';

/**
 * UI string catalogue for the 12 supported locales.
 *
 * Scope: the interface itself - navigation, search and filters, game detail
 * pages, reviews and review moderation dialogs, the profile and
 * profile-settings screens, roadmap, about, the legal navigation, error/404
 * screens, the sign-in screen, the landing hero with its feature grid and
 * statistics, the homepage section headings, the catalog-unavailable banner,
 * the admin dashboard (user, review and report moderation, statistics,
 * security settings and audit logs), the auth success/error screens, the
 * in-navbar search dropdown, the screenshot viewer and the rating widgets,
 * and the accessibility labels (alt text, aria-labels, tooltips).
 *
 * IGDB taxonomy names (genres, themes, platforms, perspectives, game modes,
 * game types) are deliberately not here: they live in taxonomyLabels.ts as a
 * lookup keyed by the English IGDB name, so a translated label stays a display
 * detail and can never leak into a filter or an API query.
 *
 * The `err.*` group is the other side of that coin: those are the messages the
 * server hands back in a JSON `error` field and the UI shows verbatim. The API
 * returns a stable `code` next to its English sentence, and the client renders
 * the catalogue string for that code - so the English text stays for logs and
 * curl, while the visitor sees their own language.
 *
 * The `meta.*` group is read by the root layout's generateMetadata(), which runs
 * on the server and takes the language from the `language` cookie. That is why
 * the page <title> and description follow the switcher at all.
 *
 * Free game data (titles, prices, publisher names) comes from IGDB/CheapShark
 * and is intentionally not translated here. The same goes for the moderation
 * vocabulary that the database stores as enum values (report statuses, audit
 * action names): the raw value is mapped to a label from this catalogue at
 * render time, never rewritten in the database.
 *
 * The binding legal documents themselves (terms of service, privacy policy
 * bodies) are also left in their original language on purpose - machine
 * translating a contract is a liability, not a feature.
 *
 * The `play.*` group belongs to the second game source: the PlayCombo arcade
 * (src/data/playcombo.ts). Only the chrome around those games is translated -
 * the games' own titles and descriptions ship in English from the source, and
 * the category *ids* stay untranslated because they are lookup keys; the visible
 * category names are `play.category.<id>`.
 *
 * Arcade games are tracked and reviewed exactly like IGDB games, so the review,
 * status and moderation strings above are reused verbatim on both - there is no
 * second vocabulary for "the same action on a browser game". Only the strings
 * that name the *source* are separate (`play.sourceArcade` / `play.sourceIgdb`).
 *
 * Strings may carry `{placeholder}` tokens; `t(key, params)` in
 * languageContext replaces them at render time.
 *
 * Keys are typed from the Vietnamese entry so every locale is forced to define
 * the full set - a missing key becomes a compile error, not a silent fallback.
 *
 * SERVER ONLY as a value: the strings live in `i18n/<locale>.ts`, one file per
 * language, and importing all of them adds about 1 MB to every page. In the
 * browser use `useLanguage()`, which carries Vietnamese and loads another
 * language when it is chosen. Importing the *types* from here is fine anywhere.
 */
export const translations: Record<LocaleCode, Catalogue> = {
    vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it,
};

// Server code that reaches this module knows every Vietnamese string, so the
// client-safe helpers that check for a key (categoryLabel, gameTitle) work there.
addViStrings(vi);
