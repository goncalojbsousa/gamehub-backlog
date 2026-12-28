/**
 * Wording of "Tivi của Chip" (/chip/tv, docs/nghiep-vu/148-tivi-cua-chip.md). Vietnamese and English ship
 * with the page; the other ten languages are in copy-locales/, loaded when chosen.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: "Tivi của Chip",
    lead: "Viết một câu, Chip diễn thành phim hoạt hình trên chiếc tivi cổ. Bạn là đạo diễn.",
    start: "Bật tivi",
    gift: "Có người gửi bạn một phim của Chip.",
    watch: "Xem phim",
    note: "Nặng khoảng 4 MB, chỉ tải khi bạn bấm. Câu chuyện không được gửi đi đâu.",
};

const en: typeof vi = {
    title: "Chip's TV",
    lead: "Write one sentence and Chip acts it out as a cartoon on a vintage TV. You are the director.",
    start: "Turn on the TV",
    gift: "Someone sent you a film starring Chip.",
    watch: "Watch the film",
    note: "About 4 MB, loaded only when you press. Your story is not sent anywhere.",
};

export type TvCopy = typeof vi;

const loaders: CopyLoaders<TvCopy> = {
    zh: () => import('./copy-locales/zh'),
    es: () => import('./copy-locales/es'),
    hi: () => import('./copy-locales/hi'),
    ar: () => import('./copy-locales/ar'),
    fr: () => import('./copy-locales/fr'),
    pt: () => import('./copy-locales/pt'),
    ru: () => import('./copy-locales/ru'),
    ja: () => import('./copy-locales/ja'),
    ko: () => import('./copy-locales/ko'),
    it: () => import('./copy-locales/it'),
};

export function useTvCopy() {
    const { locale } = useLanguage();
    return { c: usePageCopy(locale, vi, en, loaders), locale };
}
