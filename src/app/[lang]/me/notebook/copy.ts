/** Wording of /me/notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md). Vietnamese and English are here; the other ten languages are in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    intro: 'Những điều bạn gặp trong các game của Game9K, Chip ghi lại để bạn xem khi muốn.',
    guest: 'Sổ đang lưu trên máy này. Đăng nhập để mở được trên mọi máy.',
    offline: 'Chưa đọc được phần sổ lưu trong tài khoản. Đây là phần có trên máy này.',
    empty: 'Sổ còn trắng. Khi chơi game giáo dục, những điều bạn tìm ra và mẹo Chip mách sẽ tự vào đây.',
    tips: 'Chip mách',
    found: 'Bạn đã tìm ra',
    again: 'Chơi lại game này',
    more: 'Xem thêm',
    foot: 'Kiến thức phổ thông, viết đơn giản cho dễ nhớ, đang chờ tiến sĩ xác nhận.',
    studio: 'Studio làm game soạn phần này, Game9K đã duyệt.',
};

const en: typeof vi = {
    intro: 'Things you met in Game9K’s own games. Chip wrote them down so you can look back whenever you like.',
    guest: 'This notebook is kept on this device. Sign in to open it on any device.',
    offline: 'The part kept with your account cannot be read right now. This is what this device has.',
    empty: 'The pages are still blank. Play a learning game: what you find out and the tips Chip gives you will land here.',
    tips: 'Tips from Chip',
    found: 'What you found out',
    again: 'Play this game again',
    more: 'Show more',
    foot: 'General knowledge, written simply so it is easy to remember. Waiting for an expert to confirm it.',
    studio: 'Written by the game’s studio and approved by Game9K.',
};

export type NotebookCopy = typeof vi;

const loaders: CopyLoaders<NotebookCopy> = {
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

export function useNotebookCopy(): NotebookCopy {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
