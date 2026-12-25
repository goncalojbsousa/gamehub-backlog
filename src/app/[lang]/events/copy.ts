/**
 * Wording of the "Đồng hành cùng sự kiện" block on the event pages (/events, /events/<slug>,
 * /events/christmas-season): docs/nghiep-vu/36-nha-tai-tro-su-kien.md. Vietnamese and English ship
 * with the page; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Rules: the sponsor only lends its name. Say plainly: no prizes, no fees, no betting; the
 * sponsor gets no player data and has no say over the rules or the boards (docs/quy-tac/02).
 * The sponsor's own name and thank-you line are shown as written, never translated.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Đồng hành cùng sự kiện',
    nameOnly: 'Nhà tài trợ chỉ đứng tên sự kiện: không giải thưởng, không mất phí, không cá cược.',
    noData: 'Nhà tài trợ không nhận dữ liệu người chơi và không ảnh hưởng tới luật chơi hay bảng xếp hạng.',
    visit: 'Trang của {name}',
    newTab: '(mở tab mới)',
};

const en: typeof vi = {
    title: 'Supporting this event',
    nameOnly: 'Sponsors only lend their name to the event: no prizes, no fees, no betting.',
    noData: 'Sponsors get no player data and have no say over the rules or the leaderboards.',
    visit: '{name} website',
    newTab: '(opens in a new tab)',
};

export type EventsCopy = typeof vi;

const loaders: CopyLoaders<EventsCopy> = {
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

export function useEventsCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship with the page. */
export const EVENTS_COPY_VI = vi;
export const EVENTS_COPY_EN = en;
