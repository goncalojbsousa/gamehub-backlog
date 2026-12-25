/** Wording of saved progress on the play page and in the notebook (docs/nghiep-vu/100-ban-luu-toan-cuc.md). Vietnamese and English are here; the other ten languages are in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    ask: 'Tiếp tục ở máy này hay máy kia?',
    askText: 'Hai máy đang giữ hai tiến trình khác nhau của game này. Bạn chơi tiếp được một bản.',
    here: 'Máy này',
    there: 'Máy kia',
    level: 'Màn {n}',
    score: '{n} điểm',
    freshChallenge: 'Ván thách luôn bắt đầu mới. Ván bạn đang chơi dở vẫn được giữ.',
    freshDaily: 'Thử thách hôm nay bắt đầu bằng ván mới. Ván bạn đang chơi dở vẫn được giữ, vào game như thường là chơi tiếp được.',
    unfinished: 'Đang chơi dở',
    go: 'Chơi tiếp',
    goOn: 'Chơi tiếp {game}',
};

const en: typeof vi = {
    ask: 'Continue from this device or the other one?',
    askText: 'Your two devices hold different progress in this game. You can play on from one of them.',
    here: 'This device',
    there: 'The other device',
    level: 'Level {n}',
    score: '{n} points',
    freshChallenge: 'A challenge always starts a new round. Your unfinished round is kept.',
    freshDaily: 'Today’s challenge starts with a new round. Your unfinished round is kept and opens when you enter the game as usual.',
    unfinished: 'Unfinished games',
    go: 'Continue',
    goOn: 'Continue {game}',
};

export type SavesCopy = typeof vi;

const loaders: CopyLoaders<SavesCopy> = {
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

export function useSavesCopy(): SavesCopy {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
