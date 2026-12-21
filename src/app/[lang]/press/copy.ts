/**
 * Wording of /press (the page's own labels): Vietnamese and English in the page, the other ten
 * languages in copy-locales/, loaded when chosen. The long texts (boilerplates, sample release)
 * live in docs/press/ in Vietnamese and English only.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';
import type { DrawingId, ShotId } from './files';

/** Rows of the fact sheet, in the order the page shows them. */
export const FACT_IDS = ['name', 'website', 'product', 'games', 'ownGames', 'languages', 'platforms', 'price', 'mascot', 'slogan', 'mission', 'launched', 'headquarters', 'founder'] as const;
export type FactId = (typeof FACT_IDS)[number];

const vi = {
    title: 'Bộ tài liệu báo chí',
    lead: 'Thông tin, logo, linh vật Chip, ảnh chụp màn hình và đoạn giới thiệu sẵn về Game9K. Báo chí và người viết blog được dùng miễn phí khi viết về Game9K.',
    downloadAll: 'Tải trọn bộ (.zip, {size})',
    jump: [['facts', 'Thông tin nhanh'], ['assets', 'Logo và Chip'], ['screens', 'Ảnh chụp'], ['about', 'Đoạn giới thiệu'], ['release', 'Thông cáo'], ['brand', 'Quy định thương hiệu'], ['contact', 'Liên hệ']] as Array<[string, string]>,
    factsTitle: 'Thông tin nhanh',
    factsLead: 'Số game đếm từ danh mục game, ngày {date}.',
    facts: {
        name: 'Tên',
        website: 'Địa chỉ',
        product: 'Sản phẩm',
        games: 'Kho game',
        ownGames: 'Game do Game9K tự làm',
        languages: 'Ngôn ngữ giao diện',
        platforms: 'Chạy trên',
        price: 'Giá cho người chơi',
        mascot: 'Linh vật',
        slogan: 'Slogan',
        mission: 'Sứ mệnh',
        launched: 'Ra mắt',
        headquarters: 'Trụ sở',
        founder: 'Người sáng lập',
    } as Record<FactId, string>,
    values: {
        games: 'Hơn {n} game',
        product: 'Cổng game HTML5 chọn lọc, một chạm là chơi',
        platforms: 'Trình duyệt trên điện thoại, máy tính bảng, máy tính; không cần cài đặt',
        price: 'Miễn phí',
        mascot: 'Chip, chú cáo hoa tiêu',
    },
    pending: 'Đang cập nhật',
    assetsTitle: 'Logo và linh vật Chip',
    assetsLead: 'Bản đã duyệt, không cần chỉnh. SVG giữ nét ở mọi cỡ; PNG có nền trong suốt.',
    drawings: {
        logoLight: 'Logo cho nền sáng',
        logoDark: 'Logo cho nền tối',
        icon: 'Biểu tượng ứng dụng',
        chipWave: 'Chip vẫy tay',
        chipPoint: 'Chip chỉ đường',
        chipCheer: 'Chip reo vui',
    } as Record<DrawingId, string>,
    download: 'Tải {format}',
    screensTitle: 'Ảnh chụp màn hình',
    screensLead: 'Ảnh thật của game9k.com, chụp ngày {date}, trên máy tính (1440×900) và điện thoại (390×844).',
    screensNote: 'Ảnh bìa game trong ảnh chụp thuộc nhà phát hành của từng game.',
    shots: {
        home: 'Trang chủ',
        play: 'Kho game',
        game: 'Trang game: Xe ủi tuyết',
        journey: 'Hành trình Hệ Mặt Trời',
        studio: 'Cổng studio',
    } as Record<ShotId, string>,
    desktop: 'Máy tính',
    phone: 'Điện thoại',
    aboutTitle: 'Đoạn giới thiệu sẵn',
    aboutLead: 'Dùng nguyên văn hoặc rút gọn. Có tiếng Việt và tiếng Anh.',
    words: '{n} chữ',
    copy: 'Chép',
    copied: 'Đã chép',
    releaseTitle: 'Thông cáo báo chí mẫu',
    releaseLead: 'Thông cáo ra mắt Game9K. Có tiếng Việt và tiếng Anh, tải về dạng văn bản.',
    downloadText: 'Tải văn bản (.txt)',
    textLang: 'Ngôn ngữ của văn bản',
    brandTitle: 'Dùng thương hiệu Game9K',
    brandLead: 'Vài điều để logo và Chip luôn rõ ràng, dễ nhận ra.',
    doTitle: 'Nên',
    dos: [
        'Dùng đúng file trong bộ này, giữ nguyên tỉ lệ và màu.',
        'Dùng logo cho nền sáng trên nền sáng, logo cho nền tối trên nền tối.',
        'Chừa khoảng trống quanh logo, ít nhất bằng chiều cao chữ "9K".',
        'Viết tên là "Game9K": liền, G và K viết hoa.',
        'Gọi linh vật là "Chip", chú cáo hoa tiêu, ở mọi ngôn ngữ.',
    ],
    dontTitle: 'Không nên',
    donts: [
        'Vẽ lại, kéo méo, xoay, đổi màu hay thêm bóng, viền, hiệu ứng cho logo.',
        'Đặt logo lên ảnh rối mắt khiến chữ khó đọc.',
        'Dịch hay phiên âm tên Chip, hoặc vẽ lại Chip khác bản đã duyệt.',
        'Đặt logo hay Chip cạnh nội dung cờ bạc, tiền mã hoá, bạo lực hay quảng cáo trái luật.',
        'Dùng logo để ngụ ý Game9K hợp tác hay bảo trợ khi chưa có thoả thuận.',
    ],
    contactTitle: 'Liên hệ báo chí',
    contactPending: 'Đầu mối báo chí đang được cập nhật. Trong lúc chờ, bạn gửi thư cho Game9K, ghi rõ tên cơ quan báo chí và hạn gửi bài.',
    contactButton: 'Gửi email',
    moreLinks: 'Tìm hiểu thêm',
};

const en: typeof vi = {
    title: 'Press kit',
    lead: 'Facts, logo, Chip the mascot, screenshots and ready-made descriptions of Game9K. Journalists and bloggers may use them free of charge when writing about Game9K.',
    downloadAll: 'Download everything (.zip, {size})',
    jump: [['facts', 'Fact sheet'], ['assets', 'Logo and Chip'], ['screens', 'Screenshots'], ['about', 'Descriptions'], ['release', 'Press release'], ['brand', 'Brand guidelines'], ['contact', 'Contact']],
    factsTitle: 'Fact sheet',
    factsLead: 'Game counts come from the game catalogue, on {date}.',
    facts: {
        name: 'Name',
        website: 'Address',
        product: 'Product',
        games: 'Game library',
        ownGames: 'Games made by Game9K',
        languages: 'Interface languages',
        platforms: 'Runs on',
        price: 'Price for players',
        mascot: 'Mascot',
        slogan: 'Slogan',
        mission: 'Mission',
        launched: 'Launch',
        headquarters: 'Headquarters',
        founder: 'Founder',
    },
    values: {
        games: 'Over {n} games',
        product: 'Curated HTML5 game portal, one tap to play',
        platforms: 'Phone, tablet and computer browsers; nothing to install',
        price: 'Free',
        mascot: 'Chip, the fox navigator',
    },
    pending: 'To be announced',
    assetsTitle: 'Logo and Chip the mascot',
    assetsLead: 'Approved files, ready to use. SVG stays sharp at any size; PNG has a transparent background.',
    drawings: {
        logoLight: 'Logo for light backgrounds',
        logoDark: 'Logo for dark backgrounds',
        icon: 'App icon',
        chipWave: 'Chip waving',
        chipPoint: 'Chip pointing the way',
        chipCheer: 'Chip cheering',
    },
    download: 'Download {format}',
    screensTitle: 'Screenshots',
    screensLead: 'Real screenshots of game9k.com, taken on {date}, on a computer (1440×900) and a phone (390×844).',
    screensNote: 'Game covers in the screenshots belong to the publisher of each game.',
    shots: {
        home: 'Home',
        play: 'All games',
        game: 'Game page: Snow Plow',
        journey: 'Solar System Journey',
        studio: 'Studio portal',
    },
    desktop: 'Computer',
    phone: 'Phone',
    aboutTitle: 'Ready-made descriptions',
    aboutLead: 'Use them as they are or shorten them. In Vietnamese and English.',
    words: '{n} words',
    copy: 'Copy',
    copied: 'Copied',
    releaseTitle: 'Sample press release',
    releaseLead: 'The Game9K launch release. In Vietnamese and English, downloadable as text.',
    downloadText: 'Download text (.txt)',
    textLang: 'Language of the text',
    brandTitle: 'Using the Game9K brand',
    brandLead: 'A few rules so the logo and Chip stay clear and easy to recognise.',
    doTitle: 'Do',
    dos: [
        'Use the files in this kit, with their proportions and colours unchanged.',
        'Put the light-background logo on light backgrounds and the dark-background logo on dark ones.',
        'Leave clear space around the logo, at least the height of the "9K".',
        'Write the name as "Game9K": one word, capital G and K.',
        'Call the mascot "Chip", the fox navigator, in every language.',
    ],
    dontTitle: "Don't",
    donts: [
        'Redraw, stretch, rotate or recolour the logo, or add shadows, outlines or effects.',
        'Place the logo on a busy picture where it is hard to read.',
        'Translate or transliterate the name Chip, or redraw Chip differently from the approved art.',
        'Put the logo or Chip next to gambling, cryptocurrency, violence or unlawful advertising.',
        'Use the logo to suggest a partnership or endorsement that has not been agreed.',
    ],
    contactTitle: 'Press contact',
    contactPending: 'A press contact will be named soon. Until then, write to Game9K and give the name of your publication and your deadline.',
    contactButton: 'Send an email',
    moreLinks: 'Learn more',
};

export type PressCopy = typeof vi;

const loaders: CopyLoaders<PressCopy> = {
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

export function usePressCopy() {
    return usePageCopy(useLanguage().locale, vi, en, loaders);
}

export const PRESS_COPY = { vi, en };
