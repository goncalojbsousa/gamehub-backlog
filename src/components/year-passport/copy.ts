/**
 * Wording of "Hộ chiếu Game9K" (docs/nghiep-vu/136-ho-chieu-game9k.md). Vietnamese and English ship with
 * the page; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Writing rules: the holder's own year only, never compared with anyone; no "chỉ còn", "sắp hết",
 * "đừng bỏ lỡ"; the fox is always "Chip".
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Hộ chiếu Game9K {year}',
    lead: 'Một năm chơi của cậu, gói trong một cuốn hộ chiếu.',
    keep: 'Hộ chiếu ở lại đây, mở xem lúc nào cũng được.',
    passport: 'Hộ chiếu',
    pageOf: 'Trang {n}/{total}',
    prev: 'Trang trước',
    next: 'Trang sau',
    open: 'Mở hộ chiếu',
    hint: 'Vuốt hoặc dùng phím mũi tên để lật trang.',
    games: {
        title: 'Game của năm',
        most: 'Chơi nhiều nhất',
        rounds: '{n} lượt',
        best: 'Kỷ lục của mình: {n}',
        summary: '{games} game · {rounds} lượt · {days} ngày có chơi',
        records: 'Vượt kỷ lục của chính mình {n} lần',
        empty: 'Chơi xong một lượt là trang này có con dấu đầu tiên.',
    },
    trip: {
        title: 'Hành trình',
        planets: 'Đã thu thập {n}/{total}',
        challenge: 'ngày làm thử thách',
        streak: 'ngày chuỗi dài nhất',
        empty: 'Mỗi ngày làm thử thách sẽ có một con dấu ở đây.',
        daily: 'Xem thử thách hôm nay',
    },
    cards: { title: 'Bưu thiếp của Chip', empty: 'Chỗ này dành cho bưu thiếp Chip gửi về.' },
    garage: { title: 'Garage của Chip', owned: 'Đã có {have}/{total} món' },
    share: {
        title: 'Khoe hộ chiếu',
        button: 'Chia sẻ',
        story: 'Ảnh dọc 9:16',
        square: 'Ảnh vuông 1:1',
        save: 'Lưu ảnh',
        alt: 'Ảnh hộ chiếu Game9K {year}',
        nameOn: 'Ảnh và link hiện tên {name}.',
        nameOff: 'Ảnh và link không hiện tên cậu.',
        nameHow: 'Muốn hiện tên: tự đặt tên người dùng và bật hồ sơ công khai trong cài đặt.',
        text: 'Đây là hộ chiếu Game9K {year} của mình.',
    },
    block: {
        sign_in: 'Đăng nhập để chia sẻ hộ chiếu và đăng vào nhóm.',
        birth_year: 'Khai năm sinh trong tài khoản trước, rồi chia sẻ được.',
        minor: 'Dưới 18 tuổi, hộ chiếu chỉ khoe trong nhóm gia đình.',
    },
    groups: {
        title: 'Đăng vào nhóm',
        rule: 'Chỉ thành viên nhóm xem được. Gỡ lúc nào cũng được.',
        family: 'Gia đình',
        friends: 'Nhóm bạn',
        post: 'Đăng',
        posted: 'Đã đăng',
        remove: 'Gỡ',
        familyOnly: 'Chỉ đăng được vào nhóm gia đình',
        none: 'Cậu chưa ở nhóm nào.',
        make: 'Tạo hoặc vào nhóm',
        failed: 'Chưa được, thử lại nhé.',
    },
    row: {
        title: 'Hộ chiếu của nhóm',
        of: 'Hộ chiếu {year} của {name}',
        view: 'Xem',
        addMine: 'Đăng hộ chiếu của mình',
        missing: 'Hộ chiếu này không còn trong nhóm.',
        back: 'Về nhóm {name}',
        backShort: 'Về nhóm',
    },
    pub: { mine: 'Mở hộ chiếu của mình', play: 'Chơi ngay', gone: 'Link hộ chiếu này không mở được nữa.' },
    soon: 'Hộ chiếu {year} mở từ ngày 25/12/{year}. Cứ chơi như thường, mọi thứ đều được ghi lại.',
    none: 'Chơi xong một lượt là cậu có hộ chiếu.',
    error: 'Chưa tải được hộ chiếu.',
    retry: 'Thử lại',
    ready: 'Hộ chiếu Game9K {year} của cậu đã sẵn sàng',
};

const en: typeof vi = {
    title: 'Game9K Passport {year}',
    lead: 'Your year of play, in one little passport.',
    keep: 'The passport stays here. Open it whenever you like.',
    passport: 'Passport',
    pageOf: 'Page {n} of {total}',
    prev: 'Previous page',
    next: 'Next page',
    open: 'Open the passport',
    hint: 'Swipe or use the arrow keys to turn the page.',
    games: {
        title: 'Games of the year',
        most: 'Most played',
        rounds: '{n} rounds',
        best: 'My own best: {n}',
        summary: '{games} games · {rounds} rounds · {days} days played',
        records: 'Beat my own record {n} times',
        empty: 'Finish one round and this page gets its first stamp.',
    },
    trip: {
        title: 'Journey',
        planets: '{n} of {total} collected',
        challenge: 'challenge days',
        streak: 'days, longest streak',
        empty: 'Each day you do the challenge leaves a stamp here.',
        daily: "See today's challenge",
    },
    cards: { title: "Chip's postcards", empty: 'This spot is for the postcards Chip sends home.' },
    garage: { title: "Chip's Garage", owned: '{have} of {total} items' },
    share: {
        title: 'Show your passport',
        button: 'Share',
        story: 'Tall picture 9:16',
        square: 'Square picture 1:1',
        save: 'Save picture',
        alt: 'Picture of the Game9K Passport {year}',
        nameOn: 'The picture and link show the name {name}.',
        nameOff: 'The picture and link do not show your name.',
        nameHow: 'To show it, choose a username and make your profile public in the settings.',
        text: 'Here is my Game9K Passport {year}.',
    },
    block: {
        sign_in: 'Sign in to share your passport and post it in a group.',
        birth_year: 'Add your birth year to your account first, then you can share.',
        minor: 'Under 18, a passport can only be shown in family groups.',
    },
    groups: {
        title: 'Post in a group',
        rule: 'Only group members can see it. Take it down any time.',
        family: 'Family',
        friends: 'Friends',
        post: 'Post',
        posted: 'Posted',
        remove: 'Remove',
        familyOnly: 'Family groups only',
        none: 'You are not in a group yet.',
        make: 'Make or join a group',
        failed: 'That did not work. Please try again.',
    },
    row: {
        title: 'Group passports',
        of: "{name}'s passport {year}",
        view: 'View',
        addMine: 'Post my passport',
        missing: 'This passport is no longer in the group.',
        back: 'Back to {name}',
        backShort: 'Back to the group',
    },
    pub: { mine: 'Open my own passport', play: 'Play now', gone: 'This passport link no longer opens.' },
    soon: 'The {year} passport opens on 25 December {year}. Just play as usual, everything is being noted down.',
    none: 'Finish one round and you have a passport.',
    error: 'The passport did not load.',
    retry: 'Try again',
    ready: 'Your Game9K Passport {year} is ready',
};

export type PassportCopy = typeof vi;

const LOCALES: CopyLoaders<PassportCopy> = {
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

export function usePassportCopy(): PassportCopy {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, LOCALES);
}

export function put(text: string, values: Record<string, string | number>): string {
    return text.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));
}
