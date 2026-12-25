/**
 * Wording of the "Chip nhờ" cards, the level-up screen and the 9KShip starter kit
 * (docs/nghiep-vu/75-sua-tram-9kship.md §7–9). Vietnamese and English are here; the other ten
 * languages are in copy-locales/, loaded when chosen.
 *
 * Rules (tests/player/chip-ask.test.ts): Chip asks, never orders; no deadline, no loss, no "come
 * back tomorrow"; nothing is accepted, bought or drawn by chance; a "why" says what a game trains
 * or what the ship and the station gain, and claims no more than that.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    /** /me/notebook, the study notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md). */
    study: {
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
    },
    ask: {
        title: 'Chip nhờ bạn',
        today: 'Hôm nay',
        trip: 'Hành trình',
        tripTask: 'Góp thêm {n} XP Hành trình',
        tripLeft: '{have}/{need} XP, chơi game nào cũng được',
        done: 'Xong rồi, cảm ơn bạn!',
        why: {
            LOGIC: 'Trò này tập suy luận: thử, xem kết quả rồi tìm ra quy luật.',
            MEMORY: 'Trò này tập trí nhớ: nhớ vị trí và thứ tự của mọi thứ.',
            REFLEX: 'Trò này tập phản xạ: mắt nhìn, tay làm thật khớp.',
            LANGUAGE: 'Trò này tập ngôn ngữ: gặp từ quen trong tình huống mới.',
            MATH: 'Trò này tập tính nhẩm: đổi số khó thành số dễ.',
            CREATIVITY: 'Trò này tập sáng tạo: một đề bài, nhiều cách làm.',
            any: 'Mỗi lượt chơi giúp sửa thêm một chút cho trạm 9KShip.',
        },
        tripWhy: {
            frame: 'Để dựng khung 9KShip và sửa bàn đồ nghề trong trạm.',
            hull: 'Để lắp vỏ tàu và sửa mô hình Hệ Mặt Trời trong trạm.',
            engines: 'Để lắp động cơ, tàu cần đẩy mạnh mới rời được mặt đất.',
            nose: 'Để lắp mũi tàu và sửa bàn bản đồ sao, rồi bay tới Mặt Trăng.',
            car: 'Để có 9KCar, xe sáu bánh chạy êm trên đất gồ ghề.',
            later: 'Để 9KShip bay tiếp tới chặng sau.',
        },
    },
    level: {
        title: 'Lên cấp!',
        opened: 'Vừa mở',
        trick: 'Chip học được trò mới.',
    },
    log: {
        lead: 'Những lần đầu tiên của bạn, Chip ghi lại giúp.',
        game: 'Lần đầu chơi game: {name}',
        skill: 'Lần đầu tập: {name}',
        empty: 'Chơi xong một lượt là sổ có dòng đầu tiên.',
    },
    news: {
        paper: 'Bản tin Hành trình',
        read: 'Đọc bản tin',
        firsts: 'Những lần đầu tiên',
        bests: 'Kỷ lục',
        bestCount: 'Phá kỷ lục của chính mình: {n} lần',
        by: 'Người viết: ',
        foot: 'Chip viết lại từ sổ tay hành trình.',
    },
    lamp: {
        kicker: 'Sửa cùng Chip',
        title: 'Đèn pin của Chip không sáng',
        titleFixed: 'Đèn pin của Chip',
        fixed: 'Đã sửa',
        task: 'Một đầu dây bị tuột khỏi pin. Nối lại giúp Chip nhé!',
        join: 'Nối dây',
        off: 'Gỡ dây thử',
        closed: 'Sáng rồi! Mạch kín: dòng điện chạy từ pin, qua dây và bóng đèn, rồi về pin.',
        opened: 'Mạch hở: dòng điện không chạy nên đèn tắt.',
        life: 'Ngoài đời: công tắc của đèn pin cũng đóng và mở mạch như vậy.',
        safety: 'An toàn: không chạm, không chọc vật gì vào ổ điện 220 V. Muốn thử thật thì làm cùng người lớn và chỉ dùng pin AA loại thường, không dùng pin sạc. Đừng nối thẳng hai cực pin với nhau: dây và pin sẽ nóng.',
        artOff: 'Pin, dây và bóng đèn. Một đầu dây chưa chạm cực dương của pin, đèn tắt.',
        artOn: 'Pin, dây và bóng đèn nối thành vòng kín, đèn sáng.',
    },
    kit: {
        title: 'Bộ khởi hành 9KShip',
        lead: 'Vali đồ nghề Chip soạn cho bạn, miễn phí, ai cũng nhận như nhau.',
        count: 'Đã xong {n}/{total} việc Chip nhờ',
        ready: 'Vali sẵn sàng rồi!',
        open: 'Mở vali',
        stowed: 'Đã cất vào trạm',
        again: 'Xem lại vali',
        stow: 'Cất vào trạm',
        always: 'Làm ngày nào cũng được. Vali luôn ở đây chờ bạn.',
        scope: 'Kính thiên văn mini',
        scopeWhy: 'Sửa luôn kính thiên văn của trạm, để xem Hẹn giờ thiên văn.',
    },
};

const en: typeof vi = {
    /** /me/notebook, the study notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md). */
    study: {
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
    },
    ask: {
        title: 'Chip asks you',
        today: 'Today',
        trip: 'Journey',
        tripTask: 'Add {n} more Journey XP',
        tripLeft: '{have}/{need} XP, any game counts',
        done: 'All done, thank you!',
        why: {
            LOGIC: 'This one trains logic: try, look at the result, find the rule.',
            MEMORY: 'This one trains memory: where things are and in what order.',
            REFLEX: 'This one trains reflexes: eyes and hands working together.',
            LANGUAGE: 'This one trains language: words you know in new places.',
            MATH: 'This one trains mental maths: turn hard numbers into easy ones.',
            CREATIVITY: 'This one trains creativity: one task, many ways to do it.',
            any: 'Every round helps mend the 9KShip station a little more.',
        },
        tripWhy: {
            frame: 'To set up the 9KShip frame and mend the station workbench.',
            hull: 'To fit the hull and mend the Solar System model in the station.',
            engines: 'To fit the engines: a ship needs a strong push to leave the ground.',
            nose: 'To fit the nose cone, mend the star map table and fly to the Moon.',
            car: 'To get the 9KCar, whose six wheels stay steady on rough ground.',
            later: 'So the 9KShip can fly on to the next stage.',
        },
    },
    level: {
        title: 'Level up!',
        opened: 'Just opened',
        trick: 'Chip learned a new trick.',
    },
    log: {
        lead: 'Your first times, written down by Chip.',
        game: 'First time playing: {name}',
        skill: 'First time training: {name}',
        empty: 'Finish one round and the book gets its first line.',
    },
    news: {
        paper: 'Journey News',
        read: 'Read the page',
        firsts: 'First times',
        bests: 'Records',
        bestCount: 'Beat your own best: {n} times',
        by: 'Written by: ',
        foot: 'Written by Chip from the travel logbook.',
    },
    lamp: {
        kicker: 'Fix it with Chip',
        title: 'Chip’s torch does not light',
        titleFixed: 'Chip’s torch',
        fixed: 'Mended',
        task: 'One wire has come off the battery. Help Chip put it back!',
        join: 'Join the wire',
        off: 'Take the wire off',
        closed: 'It lights! The circuit is closed: current flows from the battery, through the wires and the bulb, and back to the battery.',
        opened: 'The circuit is open: no current flows, so the bulb is off.',
        life: 'In real life, the switch of a torch closes and opens the circuit in the same way.',
        safety: 'Safety: never touch a wall socket (100–240 V) or push anything into it. To try this for real, do it with an adult and use only an ordinary AA battery, not a rechargeable one. Never join the two ends of a battery directly: the wire and the battery get hot.',
        artOff: 'A battery, wires and a bulb. One wire does not touch the plus end of the battery; the bulb is off.',
        artOn: 'A battery, wires and a bulb joined in a closed loop; the bulb is on.',
    },
    kit: {
        title: '9KShip starter kit',
        lead: 'The tool case Chip packed for you. Free, and the same for everyone.',
        count: '{n}/{total} things done for Chip',
        ready: 'The case is ready!',
        open: 'Open the case',
        stowed: 'Put away in the station',
        again: 'See the case again',
        stow: 'Put it in the station',
        always: 'Any day is fine. The case will always be here.',
        scope: 'Small telescope',
        scopeWhy: 'Mends the station telescope too, for the Sky appointments.',
    },
};

export type ChipAskCopy = typeof vi;

const loaders: CopyLoaders<ChipAskCopy> = {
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

export function useChipAskCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship together. */
export const CHIP_ASK_COPY_VI = vi;
export const CHIP_ASK_COPY_EN = en;
