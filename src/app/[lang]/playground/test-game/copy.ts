/** Wording of the study-note section on /playground/test-game (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md). Vietnamese and English are here; the other ten languages are in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Gửi kiến thức vào Sổ tay học tập của người chơi',
    lead: 'Dành cho game có dạy điều gì đó; không bắt buộc. Game chỉ gửi mã của mục kiến thức. Chữ hiện trong sổ là bản Game9K đã đọc và duyệt.',
    file: 'Đặt tệp {file} cạnh index.html, viết đủ tiếng Việt và tiếng Anh, ghi nguồn để người duyệt tra được.',
    call: 'Gọi một lệnh khi người chơi vừa gặp điều đó trong game.',
    review: 'Gửi game như bình thường. Người của Game9K đọc tệp này khi duyệt; sửa tệp thì cần duyệt lại. Mã chưa được duyệt sẽ bị bỏ qua, game vẫn chạy bình thường.',
    paste: 'Dán nội dung {file} để kiểm tra. Chữ này không được gửi đi đâu.',
    check: 'Kiểm tra tệp',
    copy: 'Sao chép tệp mẫu',
    copied: 'Đã sao chép',
    ok: 'Đúng chuẩn, {n} mục.',
    log: 'Ghi vào sổ tay: {id}',
    err: {
        json: 'Tệp không phải JSON hợp lệ.',
        version: 'Cần có "version": {version}.',
        empty: 'Danh sách "notes" còn trống.',
        many: 'Nhiều nhất {max} mục cho một game.',
        id: 'Mã chỉ gồm a-z, 0-9 và gạch nối, dài nhất 40 ký tự.',
        twice: 'Mã này bị dùng hai lần.',
        kind: '"kind" phải là "tip" (mẹo khi kẹt) hoặc "found" (điều tìm ra).',
        words: 'Thiếu chữ. Mục nào cũng cần tiếng Việt (vi) và tiếng Anh (en).',
        long: 'Dài quá. Tên nhiều nhất {title} ký tự, nội dung {text} ký tự.',
        plain: 'Chỉ viết chữ thường, không có link hay thẻ HTML.',
        field: 'Chuẩn không có trường này.',
        illness: 'Sổ tay chung không nêu tên bệnh nặng này. Hãy viết theo cách khác, ví dụ "khối tế bào lạ".',
    },
};

const en: typeof vi = {
    title: 'Send knowledge to the player’s study notebook',
    lead: 'For games that teach something; optional. The game sends only the id of a note. The words in the notebook are the copy Game9K has read and approved.',
    file: 'Put {file} beside index.html, in both Vietnamese and English, with a source the reviewer can look up.',
    call: 'Make one call when the player has just met it in the game.',
    review: 'Submit the game as usual. A person at Game9K reads this file during review; a changed file is reviewed again. Ids not yet approved are ignored and the game keeps working.',
    paste: 'Paste {file} here to check it. The text is not sent anywhere.',
    check: 'Check the file',
    copy: 'Copy the sample file',
    copied: 'Copied',
    ok: 'The file meets the standard: {n} notes.',
    log: 'Note for the notebook: {id}',
    err: {
        json: 'The file is not valid JSON.',
        version: 'It needs "version": {version}.',
        empty: 'The "notes" list is empty.',
        many: 'At most {max} notes for one game.',
        id: 'An id uses a-z, 0-9 and hyphens, 40 characters at most.',
        twice: 'This id is used twice.',
        kind: '"kind" is "tip" (help when stuck) or "found" (something discovered).',
        words: 'Words are missing. Every note needs Vietnamese (vi) and English (en).',
        long: 'Too long. {title} characters at most for a title, {text} for the text.',
        plain: 'Plain words only: no links and no HTML tags.',
        field: 'The standard has no such field.',
        illness: 'The shared notebook does not name this serious illness. Say it another way, for example "unusual cells".',
    },
};

export type StudyNotesCopy = typeof vi;

const loaders: CopyLoaders<StudyNotesCopy> = {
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

export function useStudyNotesCopy(): StudyNotesCopy {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
