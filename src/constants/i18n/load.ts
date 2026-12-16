import type { LocaleCode } from '../locales';
import vi, { type Catalogue } from './vi';

/** One download per language, when it is first needed. Vietnamese is already in the page. */
const loaders: Record<LocaleCode, () => Promise<Catalogue>> = {
    vi: async () => vi,
    en: () => import('./en').then((m) => m.default),
    zh: () => import('./zh').then((m) => m.default),
    es: () => import('./es').then((m) => m.default),
    hi: () => import('./hi').then((m) => m.default),
    ar: () => import('./ar').then((m) => m.default),
    fr: () => import('./fr').then((m) => m.default),
    pt: () => import('./pt').then((m) => m.default),
    ru: () => import('./ru').then((m) => m.default),
    ja: () => import('./ja').then((m) => m.default),
    ko: () => import('./ko').then((m) => m.default),
    it: () => import('./it').then((m) => m.default),
};

export const loadCatalogue = (locale: LocaleCode): Promise<Catalogue> => loaders[locale]();
