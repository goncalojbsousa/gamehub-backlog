/** Wording for the Clarity consent prompt and the privacy-page section (doc 37). Vietnamese and English here; the other ten in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    askTitle: 'Giúp Game9K dễ dùng hơn?',
    askText: 'Nếu bạn đồng ý, Game9K dùng Microsoft Clarity để xem mọi người bấm, cuộn và đi qua các trang thế nào. Game9K cũng ghi bạn tới bài viết từ công cụ tìm kiếm nào. Chữ bạn gõ luôn được che. Không dùng để quảng cáo.',
    yes: 'Đồng ý',
    no: 'Không, cảm ơn',
    more: 'Tìm hiểu thêm',
    sectionTitle: 'Đo cách dùng trang (Microsoft Clarity), chỉ khi bạn đồng ý',
    intro: 'Để biết người chơi kẹt ở đâu và sửa trang cho dễ dùng, Game9K có thể dùng Microsoft Clarity. Clarity chỉ chạy khi bạn là người lớn đã đăng nhập và tự bấm “Đồng ý”. Khi chưa đồng ý, trang không nạp Clarity.',
    collectTitle: 'Khi bạn đồng ý, Clarity ghi:',
    collect: [
        'bạn bấm vào đâu, cuộn tới đâu, di chuột thế nào, ở mỗi trang bao lâu;',
        'thông tin thiết bị: loại máy, trình duyệt, hệ điều hành, cỡ màn hình, quốc gia ước đoán từ địa chỉ IP;',
        'bản ghi lại phiên dùng trang, trong đó mọi chữ bạn gõ và chữ trên trang đều bị che (chế độ che chặt);',
        'nhãn chung để nhóm phiên: ngôn ngữ, loại thiết bị, mục trang.',
    ],
    search: 'Khi bạn đồng ý, Game9K cũng ghi bạn tới bài viết từ công cụ tìm kiếm nào (Google, Bing, Cốc Cốc, DuckDuckGo), không ghi từ khoá.',
    notTitle: 'Clarity không nhận:',
    not: [
        'tên, email, mã người chơi hay năm sinh của bạn; Game9K không gửi các thông tin này cho Clarity;',
        'nội dung bạn gõ (trò chuyện với Chip, biệt danh, tên nhóm, mã mời, góp ý);',
        'những gì diễn ra bên trong game: Clarity không bao giờ được nạp trong khung game.',
    ],
    kids: 'Không bao giờ dùng với trẻ em và tài khoản dưới 18 tuổi. Khách chưa đăng nhập, tài khoản chưa khai năm sinh hoặc dưới 18 tuổi không được hỏi và không bị đo. Clarity cũng không chạy ở các trang Phụ huynh, Gia đình, Đăng nhập, Studio và Quản trị.',
    signal: 'Nếu trình duyệt của bạn bật Global Privacy Control hoặc Do Not Track, Game9K coi như bạn từ chối và không hỏi.',
    withdraw: 'Bạn rút lại đồng ý bất cứ lúc nào bằng nút bên dưới; trang sẽ tải lại và Clarity dừng ngay. Lựa chọn được nhớ 6 tháng, sau đó Game9K hỏi lại một lần.',
    law: 'Việc này làm theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 của Việt Nam: bạn đồng ý rõ ràng, tự nguyện và rút lại được. Microsoft xử lý dữ liệu Clarity theo chính sách của họ.',
    msLink: 'Chính sách quyền riêng tư của Microsoft',
    statusTitle: 'Lựa chọn của bạn',
    statusOn: 'Bạn đã đồng ý. Clarity đang được phép chạy.',
    statusOff: 'Clarity đang tắt với bạn.',
    statusNotForYou: 'Clarity không áp dụng cho bạn (chưa đăng nhập, chưa khai năm sinh hoặc dưới 18 tuổi).',
    statusSignal: 'Trình duyệt của bạn gửi tín hiệu không theo dõi, nên Clarity luôn tắt.',
    statusNotEnabled: 'Hiện Game9K chưa bật Clarity.',
    turnOn: 'Đồng ý dùng Clarity',
    turnOff: 'Rút lại đồng ý',
};

const en: typeof vi = {
    askTitle: 'Help make Game9K easier to use?',
    askText: 'If you agree, Game9K uses Microsoft Clarity to see how people tap, scroll and move between pages. Game9K also records which search engine brought you to an article. What you type is always hidden. Not used for ads.',
    yes: 'Agree',
    no: 'No, thanks',
    more: 'Learn more',
    sectionTitle: 'Measuring how the site is used (Microsoft Clarity), only if you agree',
    intro: 'To find where players get stuck and make pages easier to use, Game9K may use Microsoft Clarity. Clarity runs only if you are a signed-in adult and press “Agree” yourself. Until then, the page does not load Clarity.',
    collectTitle: 'When you agree, Clarity records:',
    collect: [
        'where you tap or click, how far you scroll, how the mouse moves and how long you stay on each page;',
        'device details: type, browser, operating system, screen size, and a country guessed from the IP address;',
        'a replay of your visit in which everything you type and the text on the page is hidden (strict masking);',
        'general labels to group visits: language, device type, page section.',
    ],
    search: 'When you agree, Game9K also records which search engine brought you to an article (Google, Bing, Cốc Cốc, DuckDuckGo), but not the words you searched for.',
    notTitle: 'Clarity does not receive:',
    not: [
        'your name, email, player id or birth year; Game9K does not send these to Clarity;',
        'what you type (chat with Chip, nicknames, group names, invite codes, feedback);',
        'anything inside a game: Clarity is never loaded in the game frame.',
    ],
    kids: 'Never used with children or accounts under 18. Guests who are not signed in, accounts without a birth year and accounts under 18 are not asked and not measured. Clarity also never runs on the Parents, Family, sign-in, Studio and admin pages.',
    signal: 'If your browser sends Global Privacy Control or Do Not Track, Game9K treats that as a no and does not ask.',
    withdraw: 'You can withdraw your consent at any time with the button below; the page reloads and Clarity stops at once. Your choice is kept for 6 months, then Game9K asks once more.',
    law: 'This follows Vietnam’s Personal Data Protection Law No. 91/2025/QH15: your consent is clear, freely given and can be withdrawn. Microsoft handles Clarity data under its own policy.',
    msLink: 'Microsoft privacy statement',
    statusTitle: 'Your choice',
    statusOn: 'You agreed. Clarity is allowed to run.',
    statusOff: 'Clarity is off for you.',
    statusNotForYou: 'Clarity does not apply to you (not signed in, no birth year given, or under 18).',
    statusSignal: 'Your browser sends a do-not-track signal, so Clarity is always off.',
    statusNotEnabled: 'Game9K has not turned Clarity on yet.',
    turnOn: 'Agree to Clarity',
    turnOff: 'Withdraw consent',
};

export type ClarityCopy = typeof vi;

const loaders: CopyLoaders<ClarityCopy> = {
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

export function useClarityCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

export const MS_PRIVACY_URL = 'https://www.microsoft.com/privacy/privacystatement';
