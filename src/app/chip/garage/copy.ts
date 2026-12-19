/**
 * Wording of "Garage của Chip" (/chip/garage, docs/nghiep-vu/44-he-vat-pham-chip.md).
 * Vietnamese and English ship with the page; the other ten languages are in
 * copy-locales/, loaded when chosen. Every catalogue id has a name and a short line
 * (tests/player/chip-items.test.ts).
 *
 * Writing rules: say how an item is earned, plainly, with the number. Never "hiếm",
 * "may mắn", "chỉ còn", "sắp hết", "mua" or a countdown (docs/quy-tac/02 A2, P6).
 * Ship parts say the real science in one short line (checked against NASA pages, doc 44 §3).
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Garage của Chip',
    lead: 'Đồ cho Chip, tàu 9KShip và xe. Chơi game, đi Hành trình là nhận, biết trước sẽ nhận gì.',
    fair: 'Không hộp quà may rủi, không bán bằng tiền, không đổi chác. Đồ chỉ để trang trí, đã nhận thì giữ mãi.',
    tabs: { chip: 'Chip', ship: '9KShip', vehicles: 'Xe', shelf: 'Kệ trưng bày' },
    stage: { chip: 'Chip', vehicle: 'Phương tiện', shelf: 'Kệ của Chip', shelfEmpty: 'Kệ còn trống. Đạt cấp 2 là có quả địa cầu đầu tiên.' },
    hullBuilt: 'Thân tàu {n}/4',
    owned: 'Đã có',
    equipped: 'Đang dùng',
    fitted: 'Đã lắp',
    locked: 'Chưa mở',
    trying: 'Đang xem thử',
    tryHint: 'Bấm món chưa mở để xem thử. Món đã có thì bấm để dùng.',
    stopTrying: 'Thôi xem thử',
    countOwned: '{have}/{total} món',
    progress: '{have}/{need}',
    how: 'Cách nhận',
    later: 'Lỡ mùa vẫn nhận được: {cond}',
    toJourney: 'Mở Hành trình',
    play: 'Chơi game',
    guestNote: 'Đồ của cậu lưu trên máy này. Đăng nhập để giữ trên mọi máy.',
    loading: 'Đang mở garage…',
    unlock: {
        start: 'Có sẵn từ đầu',
        level: 'Đạt cấp {n}',
        stagePercent: 'Chặng Trái Đất đạt {n}%',
        stageDone: 'Xong chặng {n} · {planet}',
        streak: 'Chuỗi {n} ngày chơi',
        games: 'Chơi {n} game khác nhau',
        bests: 'Phá {n} kỷ lục của chính mình',
        gameRounds: 'Chơi {n} lượt Xe ủi tuyết',
        loveSeasonChapters: 'Mùa Giáng Sinh 2026: xong {n} chặng (tới 31/12)',
        tet2027Days: 'Tết 2027: {n} ngày thử thách (tới 20/02)',
    },
    planets: ['Trái Đất', 'Mặt Trăng', 'Sao Hỏa', 'Sao Kim', 'Sao Thủy', 'Sao Mộc', 'Sao Thổ', 'Sao Thiên Vương', 'Sao Hải Vương', 'Mặt Trời'],
    items: {
        '9kship': { name: '9KShip', desc: 'Tàu vũ trụ của cậu và Chip, đi đủ 10 chặng.' },
        '9kcar': { name: '9KCar', desc: 'Xe tự hành 6 bánh, chạy trên mặt đất các hành tinh.' },
        plow: { name: 'Xe ủi tuyết', desc: 'Chiếc xe của game Xe ủi tuyết.' },
        'part-frame': { name: 'Khung tàu', desc: 'Bộ khung thép, bước đầu đóng tàu.' },
        'part-hull': { name: 'Vỏ thân', desc: 'Các tấm vỏ ghép kín thân tàu.' },
        'part-engines': { name: 'Động cơ', desc: 'Hai động cơ đẩy tàu lên khỏi mặt đất.' },
        'part-nose': { name: 'Mũi tàu', desc: 'Mũi tàu có cửa sổ. Xong là tàu cất cánh.' },
        'part-legs': { name: 'Chân đáp lò xo', desc: 'Trọng lực Mặt Trăng chỉ bằng 1/6, đế rộng để không lún bụi.' },
        'part-chute': { name: 'Dù hãm', desc: 'Không khí Sao Hỏa rất loãng, tàu đáp phải bung dù rồi bật động cơ.' },
        'part-heat-shield': { name: 'Khiên nhiệt', desc: 'Mặt đất Sao Kim nóng khoảng 465 °C.' },
        'part-sunshade': { name: 'Tấm che nắng', desc: 'Sao Thủy gần Mặt Trời nhất, nắng gắt gấp nhiều lần Trái Đất.' },
        'part-solar': { name: 'Cánh pin Mặt Trời', desc: 'Nắng ở Sao Mộc yếu, khoảng 1/25 so với Trái Đất, nên cánh pin phải thật lớn.' },
        'part-dish': { name: 'Ăng-ten chảo', desc: 'Sao Thổ rất xa, tin nhắn về Trái Đất đi mất hơn một giờ.' },
        'part-lamp': { name: 'Đèn pha', desc: 'Sao Thiên Vương nằm nghiêng, mỗi cực có hàng chục năm đêm.' },
        'part-foil': { name: 'Chăn cách nhiệt vàng', desc: 'Sao Hải Vương rất lạnh. Tàu thật cũng quấn chăn nhiều lớp.' },
        'part-filter': { name: 'Kính lọc sáng', desc: 'Không bao giờ nhìn thẳng Mặt Trời. Kính lọc giữ mắt an toàn.' },
        'scarf-blue': { name: 'Khăn xanh của Chip', desc: 'Chiếc khăn có ghim sao vàng, Chip luôn mang theo.' },
        'hat-builder': { name: 'Mũ thợ đóng tàu', desc: 'Đội khi lắp những tấm thép đầu tiên.' },
        goggles: { name: 'Kính bảo hộ', desc: 'Kính tròn của xưởng, giữ mắt khi hàn và cắt.' },
        backpack: { name: 'Ba lô dụng cụ', desc: 'Đựng cờ lê, ốc vít cho mọi chuyến đi.' },
        beanie: { name: 'Mũ len', desc: 'Ấm tai sau một tuần chơi đều đặn.' },
        helmet: { name: 'Mũ phi hành gia', desc: 'Mũ trong suốt cho lần đầu rời Trái Đất.' },
        headband: { name: 'Băng đô kỷ lục', desc: 'Cho người tự vượt qua chính mình.' },
        'scarf-winter': { name: 'Khăn len đỏ', desc: 'Khăn mùa đông của Mùa Giáng Sinh 2026.' },
        sunglasses: { name: 'Kính lọc nắng', desc: 'Đeo khi tới gần Mặt Trời.' },
        parka: { name: 'Áo phao', desc: 'Áo ấm cho chặng lạnh nhất Hệ Mặt Trời.' },
        'paint-classic': { name: 'Màu gốc', desc: 'Đúng như bản vẽ đầu tiên của tàu và xe.' },
        'paint-sunset': { name: 'Cam hoàng hôn', desc: 'Cam và vàng, màu lông Chip.' },
        'paint-night': { name: 'Đêm sao', desc: 'Xanh đêm điểm vàng.' },
        'paint-snow': { name: 'Tuyết xanh', desc: 'Trắng tuyết và xanh băng.' },
        'decal-star': { name: 'Ngôi sao Chip', desc: 'Ngôi sao bốn cánh của Game9K.' },
        'decal-earth': { name: 'Trái Đất', desc: 'Nơi mọi chuyến đi bắt đầu.' },
        'decal-boot': { name: 'Dấu giày Mặt Trăng', desc: 'Dấu chân trên bụi Mặt Trăng còn đó rất lâu vì không có gió.' },
        'decal-rings': { name: 'Vành đai Sao Thổ', desc: 'Vành đai làm từ băng và đá.' },
        'decal-blossom': { name: 'Hoa mai', desc: 'Hoa mai vàng ngày Tết.' },
        'shelf-globe': { name: 'Quả địa cầu', desc: 'Quả địa cầu nhỏ cho kệ của Chip.' },
        'shelf-trophy': { name: 'Cúp kỷ lục', desc: 'Cho 20 lần phá kỷ lục của chính mình.' },
        'shelf-moon-rock': { name: 'Mẫu đá Mặt Trăng', desc: 'Bản đúc như ở bảo tàng, sau chặng Mặt Trăng.' },
    } as Record<string, { name: string; desc: string }>,
};

const en: typeof vi = {
    title: "Chip's Garage",
    lead: 'Gear for Chip, the 9KShip and the vehicles. Play games and travel the Journey to earn it, and always know what comes next.',
    fair: 'No mystery boxes, nothing sold for money, no trading. Items are only for looks, and what you earn stays yours.',
    tabs: { chip: 'Chip', ship: '9KShip', vehicles: 'Vehicles', shelf: 'Display shelf' },
    stage: { chip: 'Chip', vehicle: 'Vehicle', shelf: "Chip's shelf", shelfEmpty: 'The shelf is empty. Reach level 2 for the first globe.' },
    hullBuilt: 'Hull {n}/4',
    owned: 'Owned',
    equipped: 'In use',
    fitted: 'Fitted',
    locked: 'Locked',
    trying: 'Trying on',
    tryHint: 'Tap a locked item to try it on. Tap an item you own to use it.',
    stopTrying: 'Stop trying on',
    countOwned: '{have}/{total} items',
    progress: '{have}/{need}',
    how: 'How to earn',
    later: 'Missed the season? Still yours with: {cond}',
    toJourney: 'Open the Journey',
    play: 'Play a game',
    guestNote: 'Your items are saved on this device. Sign in to keep them on every device.',
    loading: 'Opening the garage…',
    unlock: {
        start: 'Yours from the start',
        level: 'Reach level {n}',
        stagePercent: 'Earth stage at {n}%',
        stageDone: 'Finish stage {n} · {planet}',
        streak: 'A {n}-day play streak',
        games: 'Play {n} different games',
        bests: 'Beat your own record {n} times',
        gameRounds: 'Play {n} rounds of Snow Plow',
        loveSeasonChapters: 'Christmas Season 2026: finish {n} chapter (until 31 Dec)',
        tet2027Days: 'Tết 2027: {n} challenge days (until 20 Feb)',
    },
    planets: ['Earth', 'Moon', 'Mars', 'Venus', 'Mercury', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Sun'],
    items: {
        '9kship': { name: '9KShip', desc: 'The spaceship you and Chip fly through all 10 stages.' },
        '9kcar': { name: '9KCar', desc: 'A six-wheeled self-driving rover for planet surfaces.' },
        plow: { name: 'Snow Plow', desc: 'The truck from the Snow Plow game.' },
        'part-frame': { name: 'Ship frame', desc: 'The steel frame, the first step of the build.' },
        'part-hull': { name: 'Hull panels', desc: 'Panels that close up the body of the ship.' },
        'part-engines': { name: 'Engines', desc: 'Two engines that lift the ship off the ground.' },
        'part-nose': { name: 'Nose cone', desc: 'The nose with its window. Once fitted, the ship takes off.' },
        'part-legs': { name: 'Spring landing legs', desc: 'Moon gravity is only 1/6 of Earth’s; wide pads keep the ship out of the dust.' },
        'part-chute': { name: 'Parachute', desc: 'Mars air is very thin: landers open a parachute, then fire engines.' },
        'part-heat-shield': { name: 'Heat shield', desc: 'The ground on Venus is about 465 °C.' },
        'part-sunshade': { name: 'Sunshade', desc: 'Mercury is closest to the Sun; sunlight is many times stronger than on Earth.' },
        'part-solar': { name: 'Solar wings', desc: 'At Jupiter sunlight is about 1/25 of Earth’s, so the panels must be huge.' },
        'part-dish': { name: 'Dish antenna', desc: 'Saturn is so far that a message to Earth takes over an hour.' },
        'part-lamp': { name: 'Headlamp', desc: 'Uranus lies on its side; each pole has decades of night.' },
        'part-foil': { name: 'Gold insulation', desc: 'Neptune is very cold. Real spacecraft wear many-layer blankets too.' },
        'part-filter': { name: 'Light filter', desc: 'Never look straight at the Sun. The filter keeps eyes safe.' },
        'scarf-blue': { name: "Chip's blue scarf", desc: 'The scarf with the gold star pin Chip always wears.' },
        'hat-builder': { name: 'Builder’s hard hat', desc: 'Worn while fitting the first steel plates.' },
        goggles: { name: 'Safety goggles', desc: 'Round workshop goggles for welding and cutting.' },
        backpack: { name: 'Tool backpack', desc: 'Wrenches and bolts for every trip.' },
        beanie: { name: 'Beanie', desc: 'Warm ears after a week of steady play.' },
        helmet: { name: 'Space helmet', desc: 'A clear helmet for the first trip away from Earth.' },
        headband: { name: 'Record headband', desc: 'For beating your own best.' },
        'scarf-winter': { name: 'Red wool scarf', desc: 'The winter scarf of Christmas Season 2026.' },
        sunglasses: { name: 'Sun filter glasses', desc: 'Worn when getting close to the Sun.' },
        parka: { name: 'Puffer jacket', desc: 'A warm coat for the coldest stage of the Solar System.' },
        'paint-classic': { name: 'Original colours', desc: 'The original colours of the ship and vehicles.' },
        'paint-sunset': { name: 'Sunset orange', desc: 'Orange and gold, the colour of Chip’s fur.' },
        'paint-night': { name: 'Starry night', desc: 'Night blue with gold.' },
        'paint-snow': { name: 'Snow blue', desc: 'Snow white and ice blue.' },
        'decal-star': { name: 'Chip’s star', desc: 'The four-pointed star of Game9K.' },
        'decal-earth': { name: 'Earth', desc: 'Where every trip begins.' },
        'decal-boot': { name: 'Moon bootprint', desc: 'Prints in Moon dust last a very long time: there is no wind.' },
        'decal-rings': { name: 'Saturn’s rings', desc: 'Rings made of ice and rock.' },
        'decal-blossom': { name: 'Apricot blossom', desc: 'The yellow flower of Tết.' },
        'shelf-globe': { name: 'Globe', desc: 'A small globe for Chip’s shelf.' },
        'shelf-trophy': { name: 'Record cup', desc: 'For beating your own record 20 times.' },
        'shelf-moon-rock': { name: 'Moon rock cast', desc: 'A museum-style cast, after the Moon stage.' },
    },
};

export type GarageCopy = typeof vi;

const loaders: CopyLoaders<GarageCopy> = {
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

export function useGarageCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship with the page. */
export const GARAGE_COPY_VI = vi;
export const GARAGE_COPY_EN = en;

export const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all));
