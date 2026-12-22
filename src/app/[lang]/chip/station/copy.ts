/**
 * Wording of "Trạm 9KShip" (/chip/station, docs/nghiep-vu/75-sua-tram-9kship.md). Vietnamese and
 * English ship with the page; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Writing rules (tested in tests/player/chip-station.test.ts): what is left is said plainly, with
 * no hurry and nothing to lose; never "buy", "pay" or "spend"; a page that is open to everyone is
 * never described as locked. The names of those pages come from the catalogue (station-view.tsx).
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Trạm 9KShip',
    lead: 'Nhà chứa phi thuyền của Chip. Bạn cứ chơi game, từng món trong trạm sẽ tự được sửa.',
    room: 'Căn phòng của trạm',
    count: '{have}/{total} món đã sửa',
    next: 'Món tiếp theo',
    opens: 'Mở',
    left: {
        games: 'Còn {n} game mới',
        xp: 'Còn {n} XP',
        journeyXp: 'Còn {n} XP Hành trình',
        bests: 'Còn {n} kỷ lục',
    },
    firstGame: 'Chơi game đầu tiên',
    pin: 'Ghim món này',
    unpin: 'Bỏ ghim',
    pinned: 'Món bạn ghim',
    mended: 'Đã sửa',
    justMended: 'Vừa sửa xong',
    broken: 'Chưa sửa',
    real: 'Mở ở mốc này',
    shortcut: 'Lối đi nhanh',
    shortcutNote: 'Trang này ai cũng vào được. Sửa xong thì trạm có thêm một lối đi nhanh tới đó.',
    garage: 'Cùng mốc này, Garage có thêm: {items}',
    sky: 'Cuộc hẹn gần nhất: {title} · {date}',
    go: 'Vào xem',
    play: 'Chơi game',
    list: 'Mười món trong trạm',
    fair: 'Không món nào phải mua hay đổi điểm. XP và cấp của bạn giữ nguyên. Món đã sửa không bao giờ hỏng lại.',
    doneTitle: 'Trạm đã sửa xong',
    doneBody: 'Cảm ơn bạn! Cả mười món đều chạy tốt.',
    loading: 'Chip đang mở cửa trạm…',
    stale: 'Chưa đọc được tiến độ mới nhất. Trạm đang giữ như lần trước bạn xem.',
    retry: 'Thử lại',
    guest: 'Tiến độ đang lưu trên máy này. Đăng nhập để giữ trên mọi máy.',
    moonStage: 'Chặng 2 · Mặt Trăng',
    pair: 'Từ một giọt nước tới cả Hệ Mặt Trời, thứ nào mình cũng muốn ngắm!',
    pieces: {
        lights: { name: 'Đèn trạm', say: 'Có đèn rồi, Chip nhìn thấy cả phòng.' },
        radio: { name: 'Đài vô tuyến', say: 'Để giữ liên lạc với các tàu bạn.' },
        microscope: { name: 'Kính hiển vi', say: 'Để ngắm sự sống tí hon trong một giọt nước ao.' },
        telescope: { name: 'Kính thiên văn', say: 'Để đón những sự kiện có thật trên bầu trời.' },
        workbench: { name: 'Bàn đồ nghề', say: 'Chip đóng 9KShip ở đây.' },
        window: { name: 'Cửa sổ ngắm sao', say: 'Gỡ ván ra là thấy trời sao.' },
        orrery: { name: 'Mô hình Hệ Mặt Trời', say: 'Sáu hành tinh từ Sao Thủy tới Sao Thổ, đúng thứ tự.' },
        records: { name: 'Bảng kỷ lục', say: 'Ghi lại những lần bạn vượt chính mình.' },
        'star-map': { name: 'Bàn bản đồ sao', say: 'Vạch đường từ Trái Đất tới Mặt Trăng.' },
        'car-bay': { name: 'Khoang xe', say: 'Chỗ đậu của 9KCar, xe tự hành sáu bánh.' },
    },
};

const en: typeof vi = {
    title: '9KShip Station',
    lead: 'The hangar of Chip\'s ship. Just play games, and the things in the station get mended one by one.',
    room: 'The station room',
    count: '{have}/{total} mended',
    next: 'Next piece',
    opens: 'Opens',
    left: {
        games: 'New games left: {n}',
        xp: 'XP left: {n}',
        journeyXp: 'Journey XP left: {n}',
        bests: 'Records left: {n}',
    },
    firstGame: 'Play your first game',
    pin: 'Pin this piece',
    unpin: 'Unpin',
    pinned: 'Your pinned piece',
    mended: 'Mended',
    justMended: 'Just mended',
    broken: 'Not mended yet',
    real: 'Opens at this mark',
    shortcut: 'Quick way in',
    shortcutNote: 'Everyone can open this page. Once mended, the station gets a quick way to it.',
    garage: 'At the same mark, the Garage adds: {items}',
    sky: 'Next appointment: {title} · {date}',
    go: 'Take a look',
    play: 'Play games',
    list: 'Ten things in the station',
    fair: 'Nothing here is bought or traded for points. Your XP and level stay as they are. A mended piece never breaks again.',
    doneTitle: 'The station is mended',
    doneBody: 'Thank you! All ten things work well.',
    loading: 'Chip is opening the station…',
    stale: 'The latest progress could not be read. The station is as you last saw it.',
    retry: 'Try again',
    guest: 'Progress is saved on this device. Sign in to keep it on all of them.',
    moonStage: 'Stage 2 · The Moon',
    pair: 'From a drop of water to the whole Solar System, I want to see it all!',
    pieces: {
        lights: { name: 'Station lights', say: 'With the light on, Chip can see the whole room.' },
        radio: { name: 'Radio', say: 'To keep in touch with friendly ships.' },
        microscope: { name: 'Microscope', say: 'To watch the tiny life in a drop of pond water.' },
        telescope: { name: 'Telescope', say: 'To meet real events in the sky.' },
        workbench: { name: 'Workbench', say: 'Chip builds the 9KShip here.' },
        window: { name: 'Star window', say: 'Take the boards off and there is the night sky.' },
        orrery: { name: 'Solar System model', say: 'Six planets from Mercury to Saturn, in the right order.' },
        records: { name: 'Record board', say: 'Shows the times you beat your own best.' },
        'star-map': { name: 'Star map table', say: 'Draws the way from Earth to the Moon.' },
        'car-bay': { name: 'Car bay', say: 'The parking spot of the 9KCar, a six-wheeled rover.' },
    },
};

export type StationCopy = typeof vi;

const loaders: CopyLoaders<StationCopy> = {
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

export function useStationCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship with the page. */
export const STATION_COPY_VI = vi;
export const STATION_COPY_EN = en;
