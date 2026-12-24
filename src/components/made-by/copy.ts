/**
 * Doc 115 · Wording of "Ai làm game này": the line on the game page (server), the studio's two forms and
 * the admin's card. Vietnamese and English here, the other ten languages in copy-locales/. No hook in this
 * file, so the server can read it too; client components use ./use-copy.
 */
import type { LocaleCode } from '@/src/constants/locales';
import type { CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Ai làm game này',
    part: { art: 'hình ảnh', audio: 'âm thanh và nhạc', text: 'chữ và lời thoại', voice: 'giọng đọc', code: 'mã' },
    level: { HUMAN: 'Người làm', ASSISTED: 'Người làm, có AI hỗ trợ', AI: 'AI tạo, người chọn và sửa', NONE: 'Game không có phần này' },
    undeclared: 'Chưa khai báo',
    pending: 'Đã khai báo, Game9K đang xem lại',
    byStudio: 'Theo lời khai của studio.',
    byGame9k: 'Theo lời khai của Game9K.',
    formTitle: 'Ai làm từng phần của game?',
    formLead: 'Câu trả lời hiện ở trang game sau khi Game9K xem lại. Có dùng AI không phải là điểm trừ.',
    pick: 'Chọn',
    aiNote: 'Dùng công cụ AI nào, cho phần nào',
    adminWaiting: 'Chờ xác nhận',
    adminConfirmed: 'Đã xác nhận',
    adminConfirm: 'Xác nhận',
    adminSave: 'Lưu và xác nhận',
    adminUndo: 'Bỏ xác nhận',
    adminChanged: 'Lời khai vừa đổi. Hãy tải lại trang rồi xem lại.',
};

export type MadeByCopy = typeof vi;

const en: typeof vi = {
    title: 'Who made this game',
    part: { art: 'images', audio: 'sound and music', text: 'text and dialogue', voice: 'voices', code: 'code' },
    level: { HUMAN: 'Made by people', ASSISTED: 'Made by people with AI help', AI: 'Made with AI, chosen and edited by people', NONE: 'The game has none' },
    undeclared: 'Not declared',
    pending: 'Declared, Game9K is reviewing it',
    byStudio: 'As declared by the studio.',
    byGame9k: 'As declared by Game9K.',
    formTitle: 'Who made each part of the game?',
    formLead: 'Your answers show on the game page once Game9K has reviewed them. Using AI does not count against a game.',
    pick: 'Choose',
    aiNote: 'Which AI tools, for which parts',
    adminWaiting: 'Waiting for confirmation',
    adminConfirmed: 'Confirmed',
    adminConfirm: 'Confirm',
    adminSave: 'Save and confirm',
    adminUndo: 'Undo confirmation',
    adminChanged: 'The declaration has just changed. Reload the page and check it again.',
};

const loaders: CopyLoaders<MadeByCopy> = {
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

export const MADE_BY_COPY = { vi, en, loaders };

/** For server components. */
export async function madeByCopy(locale: LocaleCode): Promise<MadeByCopy> {
    if (locale === 'vi') return vi;
    if (locale === 'en') return en;
    return (await loaders[locale]()).default;
}
