import type { LocaleCode } from '../locales';
import type { Catalogue } from './vi';
import { viStrings } from './vi-strings';

/**
 * One download per language, when it is first needed. Vietnamese is already in
 * the page: the strings of the page's own files (vi-strings.ts).
 */
const loaders: Record<LocaleCode, () => Promise<Catalogue>> = {
    vi: async () => viStrings as Catalogue,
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
    // ── S1 Hành tinh nhóm: thêm khoá của S1 ngay dưới dòng này ──
    // ── S2 Vũ trụ 9K: thêm khoá của S2 ngay dưới dòng này ──
    // ── S3 Mạch truyện: thêm khoá của S3 ngay dưới dòng này ──
    // ── S4 Tiến sĩ xác nhận game: thêm khoá của S4 ngay dưới dòng này ──
    // ── S5 Trang chủ: thêm khoá của S5 ngay dưới dòng này ──
    // ── S6 Game Xe ủi tuyết: thêm khoá của S6 ngay dưới dòng này ──
};

export const loadCatalogue = (locale: LocaleCode): Promise<Catalogue> => loaders[locale]();
