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
    compare: 'Trước và sau',
    wasBroken: 'Lúc hỏng',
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
    life: 'Ngoài đời',
    pieces: {
        lights: { name: 'Đèn trạm', say: 'Có đèn rồi, Chip nhìn thấy cả phòng.', life: 'Đèn sáng giúp thợ nhìn rõ và làm việc an toàn.' },
        radio: { name: 'Đài vô tuyến', say: 'Để giữ liên lạc với các tàu bạn.', life: 'Gửi và nhận tin bằng sóng vô tuyến. Tàu vũ trụ cũng nói chuyện với Trái Đất bằng cách này.' },
        microscope: { name: 'Kính hiển vi', say: 'Để ngắm sự sống tí hon trong một giọt nước ao.', life: 'Nhìn tế bào và vi sinh vật quá nhỏ với mắt thường.' },
        telescope: { name: 'Kính thiên văn', say: 'Để đón những sự kiện có thật trên bầu trời.', life: 'Gom ánh sáng để thấy rõ hơn những vật ở rất xa, như Mặt Trăng và các hành tinh. Đừng bao giờ nhìn Mặt Trời qua kính thiên văn.' },
        workbench: { name: 'Bàn đồ nghề', say: 'Chip đóng 9KShip ở đây.', life: 'Giữ đồ chắc chắn và để dụng cụ trong tầm tay khi sửa chữa.' },
        window: { name: 'Cửa sổ ngắm sao', say: 'Gỡ ván ra là thấy trời sao.', life: 'Trạm Vũ trụ Quốc tế có cửa sổ nhiều lớp kính để phi hành gia ngắm và chụp Trái Đất.' },
        orrery: { name: 'Mô hình Hệ Mặt Trời', say: 'Sáu hành tinh từ Sao Thủy tới Sao Thổ, đúng thứ tự.', life: 'Cho thấy thứ tự các hành tinh quanh Mặt Trời. Hệ Mặt Trời có tám hành tinh, mô hình này có sáu. Kích thước và khoảng cách không theo tỉ lệ thật.' },
        records: { name: 'Bảng kỷ lục', say: 'Ghi lại những lần bạn vượt chính mình.', life: 'Biểu đồ cột giúp so sánh các con số chỉ bằng một cái nhìn.' },
        'star-map': { name: 'Bàn bản đồ sao', say: 'Vạch lộ trình từ Trái Đất tới Mặt Trăng.', life: 'Bản đồ sao giúp tìm các chòm sao trên bầu trời đêm.' },
        'car-bay': { name: 'Khoang xe', say: 'Chỗ đậu của 9KCar, xe tự hành sáu bánh.', life: '9KCar là xe trong trò chơi. Xe tự hành thật trên Sao Hỏa, như Curiosity, cũng có sáu bánh.' },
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
    compare: 'Before and after',
    wasBroken: 'Broken',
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
    life: 'In real life',
    pieces: {
        lights: { name: 'Station lights', say: 'With the light on, Chip can see the whole room.', life: 'Good light helps people see clearly and work safely.' },
        radio: { name: 'Radio', say: 'To keep in touch with friendly ships.', life: 'Sends and receives messages by radio waves. Spacecraft talk with Earth this way too.' },
        microscope: { name: 'Microscope', say: 'To watch the tiny life in a drop of pond water.', life: 'Shows cells and microbes that are too small for the eye alone.' },
        telescope: { name: 'Telescope', say: 'To meet real events in the sky.', life: 'Gathers light to show faraway things more clearly, like the Moon and the planets. Never look at the Sun through a telescope.' },
        workbench: { name: 'Workbench', say: 'Chip builds the 9KShip here.', life: 'Holds things steady and keeps tools within reach during repairs.' },
        window: { name: 'Star window', say: 'Take the boards off and there is the night sky.', life: 'The International Space Station has windows with several panes, where astronauts watch and photograph Earth.' },
        orrery: { name: 'Solar System model', say: 'Six planets from Mercury to Saturn, in the right order.', life: 'Shows the order of the planets around the Sun. The Solar System has eight planets; this model has six. Sizes and distances are not to scale.' },
        records: { name: 'Record board', say: 'Shows the times you beat your own best.', life: 'A bar chart lets you compare numbers at a glance.' },
        'star-map': { name: 'Star map table', say: 'Draws the way from Earth to the Moon.', life: 'A star map helps people find constellations in the night sky.' },
        'car-bay': { name: 'Car bay', say: 'The parking spot of the 9KCar, a six-wheeled rover.', life: 'The 9KCar is made up for the game. Real Mars rovers, like Curiosity, have six wheels too.' },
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
