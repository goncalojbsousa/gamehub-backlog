/**
 * Wording of /studio/starter-kit (docs/nghiep-vu/72-bo-mau-khoi-dau-studio.md). Vietnamese
 * and English ship with the page; the other ten languages are in copy-locales/, loaded when chosen.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Bộ mẫu khởi đầu cho studio',
    lead: 'Một game HTML5 nhỏ đã nối sẵn SDK Game9K, chạy được ngay trên điện thoại và laptop. Tải về, đổi thành game của bạn rồi gửi cho chúng tôi.',
    download: 'Tải bộ mẫu (.zip)',
    source: 'Xem mã trên GitHub',
    fileNote: 'Dưới 50 kB, giấy phép MIT, miễn phí. Không cần đăng nhập.',
    calls: [
        'Báo phần trăm đang tải',
        'Màn đầu đã chơi được',
        'Bắt đầu một lượt',
        'Hết lượt, kèm điểm',
    ],
    stepsTitle: 'Từ bộ mẫu tới game của bạn',
    steps: [
        ['Tải về', 'Giải nén, chạy npx serve . trong thư mục rồi mở host.html để chơi thử.'],
        ['Sửa thành game của bạn', 'Thay hình, luật chơi và tên. Giữ bốn lệnh gọi SDK. Nhờ AI sửa cũng được: có sẵn tệp chỉ dẫn AGENTS.md.'],
        ['Gửi bài', 'Đi hết danh sách kiểm tra, đưa game lên máy chủ https của bạn, rồi dán link vào trang gửi game.'],
    ],
    tryTitle: 'Chơi thử game mẫu',
    tryLead: 'Game chạy trong một trang Game9K giả lập. Bảng đi kèm hiện từng sự kiện SDK mà game gửi ra, và năm dấu kiểm tự chuyển xanh.',
    sampleHow: 'Hứng Quả: kéo giỏ hứng quả rơi trong 60 giây, tránh hòn đá.',
    play: 'Chơi thử',
    frameTitle: 'Game mẫu và bảng sự kiện SDK',
    insideTitle: 'Trong bộ mẫu có gì',
    inside: [
        'Game mẫu Hứng Quả: ba tệp HTML, CSS và JavaScript, không thư viện, có chú thích tiếng Việt và tiếng Anh.',
        'g9k.js, đúng bản đang chạy trên Game9K.',
        'host.html: Game9K giả lập để kiểm tra trên máy bạn.',
        'CHECKLIST.md: danh sách kiểm tra trước khi gửi.',
        'AGENTS.md: chỉ dẫn cho trợ lý AI như Claude, Cursor hay ChatGPT.',
    ],
    beforeTitle: 'Trước khi gửi bài',
    before: [
        'Hãy làm game của riêng bạn: game mẫu chỉ là ví dụ và không lên kệ Game9K.',
        'Mọi hình, tiếng và phông chữ nằm trong thư mục game, không gọi sang trang khác.',
        'Chơi trọn một lượt bằng ngón tay trên điện thoại.',
    ],
    rules: 'Đọc bộ quy tắc G9K',
    testGame: 'Thử game trước khi gửi',
    submit: 'Gửi game',
};

export type StarterKitCopy = typeof vi;

const en: StarterKitCopy = {
    title: 'Starter kit for studios',
    lead: 'A small HTML5 game with the Game9K SDK already wired in, ready to run on phones and laptops. Download it, turn it into your own game, then send it to us.',
    download: 'Download the kit (.zip)',
    source: 'View the code on GitHub',
    fileNote: 'Under 50 kB, MIT licence, free. No sign-in needed.',
    calls: [
        'Reports loading progress',
        'The first screen is playable',
        'A round starts',
        'The round is over, with its score',
    ],
    stepsTitle: 'From the kit to your own game',
    steps: [
        ['Download', 'Unzip it, run npx serve . in the folder, then open host.html to play.'],
        ['Make it yours', 'Change the art, the rules and the name. Keep the four SDK calls. You can ask an AI to help: AGENTS.md already tells it what to respect.'],
        ['Submit', 'Go through the checklist, put the game on your own https host, then paste the link on the submit page.'],
    ],
    tryTitle: 'Play the sample',
    tryLead: 'The game runs inside a pretend Game9K page. The panel lists every SDK event the game sends, and five checks turn green on their own.',
    sampleHow: 'Fruit Catch: drag the basket to catch falling fruit for 60 seconds, and dodge the rocks.',
    play: 'Play the sample',
    frameTitle: 'Sample game and SDK event panel',
    insideTitle: 'What is in the kit',
    inside: [
        'The sample game Fruit Catch: three HTML, CSS and JavaScript files, no library, commented in Vietnamese and English.',
        'g9k.js, the very version running on Game9K.',
        'host.html: a pretend Game9K to check your game on your own computer.',
        'CHECKLIST.md: what to check before you submit.',
        'AGENTS.md: instructions for AI assistants such as Claude, Cursor or ChatGPT.',
    ],
    beforeTitle: 'Before you submit',
    before: [
        'Make a game of your own: the sample is only an example and does not go on the Game9K shelf.',
        'Keep every picture, sound and font in the game folder, with no calls to other sites.',
        'Play one full round with your finger on a phone.',
    ],
    rules: 'Read the G9K rules',
    testGame: 'Test a game before sending it',
    submit: 'Submit a game',
};

const loaders: CopyLoaders<StarterKitCopy> = {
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

export function useStarterKitCopy(): StarterKitCopy {
    return usePageCopy(useLanguage().locale, vi, en, loaders);
}
