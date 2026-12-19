/** Wording of /support, in Vietnamese and English in the page; the other ten languages in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

/** The ways to help today, in the order the page shows them. None of them costs money. */
export const WAY_IDS = ['share', 'together', 'feedback', 'rate', 'studio'] as const;
export type WayId = (typeof WAY_IDS)[number];

/** What a game portal really pays for. No amounts: they come with the first report. */
export const COST_IDS = ['hosting', 'database', 'domain', 'bandwidth', 'relay', 'review', 'studios'] as const;
export type CostId = (typeof COST_IDS)[number];

const vi = {
    title: 'Ủng hộ Game9K',
    lead: 'Game9K sống được là nhờ người chơi. Trang này nói rõ ủng hộ là gì, tiền sẽ dùng vào đâu, và cách bạn giúp ngay hôm nay mà không tốn đồng nào.',
    promiseTitle: 'Ba điều không đổi',
    promises: [
        ['Chơi luôn miễn phí', 'Mọi game trên Game9K đều chơi miễn phí, hôm nay và sau này.'],
        ['Không mua để thắng', 'Ủng hộ không mở khoá việc chơi, không cho thêm điểm, không giúp leo bảng xếp hạng.'],
        ['Ai cũng như nhau', 'Không ủng hộ, bạn vẫn chơi đủ mọi game và chơi cùng bạn bè, gia đình như mọi người.'],
    ],
    noMoney: 'Game9K chưa nhận tiền. Trang này không có nút thanh toán và không hỏi thông tin thẻ. Chúng tôi chỉ nhận ủng hộ khi đã có đơn vị thanh toán được cấp phép.',
    waysTitle: 'Giúp ngay hôm nay, không tốn tiền',
    waysLead: 'Những việc nhỏ này giúp Game9K nhiều hơn bạn nghĩ.',
    ways: {
        share: ['Chia sẻ Game9K', 'Gửi đường dẫn cho một người bạn hay vào nhóm chat của lớp, của cơ quan.', 'Chia sẻ'],
        together: ['Rủ bạn bè, gia đình chơi cùng', 'Lập nhóm, gửi mã mời, rồi cả nhóm cùng chơi và cùng lên cấp.', 'Mở nhóm bạn'],
        feedback: ['Gửi góp ý', 'Chỗ nào khó dùng, game nào lỗi, bạn muốn có gì thêm: chúng tôi đọc hết.', 'Viết góp ý'],
        rate: ['Đánh giá game bạn đã chơi', 'Mỗi lượt chấm sao giúp người sau tìm được game hay nhanh hơn.', 'Vào kho game'],
        studio: ['Giới thiệu studio Việt', 'Bạn quen một nhóm làm game? Mời họ gửi game lên Game9K để có người chơi đầu tiên.', 'Cổng studio'],
    } as Record<WayId, [string, string, string]>,
    shareText: 'Game9K: cổng game miễn phí, một chạm là chơi.',
    copied: 'Đã chép đường dẫn. Bạn dán gửi bạn bè nhé.',
    costsTitle: 'Tiền sẽ dùng vào đâu',
    costsLead: 'Đây là những khoản một cổng game phải trả thật. Chúng tôi không đoán số: phần chi của từng khoản sẽ có trong báo cáo đầu tiên.',
    costHead: ['Khoản chi', 'Để làm gì', 'Phần chi'] as [string, string, string],
    costs: {
        hosting: ['Máy chủ và hosting', 'Chạy trang web và các phòng chơi suốt ngày đêm.'],
        database: ['Cơ sở dữ liệu', 'Giữ an toàn tiến trình, nhóm bạn và điểm số của bạn.'],
        domain: ['Tên miền', 'Giữ địa chỉ game9k.com cho mọi người.'],
        bandwidth: ['Băng thông', 'Tải game và hình ảnh nhanh, kể cả trên mạng 4G.'],
        relay: ['Chuyển tiếp chơi cùng', 'Máy chủ chuyển tiếp giúp hai người chơi cùng được khi mạng khó kết nối thẳng.'],
        review: ['Rà soát game', 'Thời gian chơi thử, kiểm tra nội dung an toàn và giấy phép trước khi đưa game lên.'],
        studios: ['Hỗ trợ studio Việt', 'Giúp studio nhỏ có người chơi đầu tiên và làm tiếp phiên bản sau.'],
    } as Record<CostId, [string, string]>,
    tbd: 'Sẽ công bố',
    reportTitle: 'Báo cáo minh bạch',
    reportLead: 'Khi bắt đầu nhận ủng hộ, mỗi quý Game9K sẽ đăng một báo cáo ở đây, gồm:',
    reportItems: ['Tổng tiền ủng hộ nhận được trong quý', 'Tiền đã chi cho từng khoản ở bảng trên', 'Phần đã dành cho studio Việt', 'Phần còn lại chuyển sang quý sau'],
    reportEmpty: 'Chưa có báo cáo nào, vì Game9K chưa nhận tiền. Báo cáo sẽ công bố hằng quý, bắt đầu từ quý đầu tiên nhận ủng hộ.',
    plusTitle: 'Về Game9K Plus',
    plusLead: 'Game9K Plus chỉ mở khi đã có đơn vị thanh toán được cấp phép. Chưa có ngày, và chúng tôi không hứa trước.',
    plusSells: 'Plus chỉ bán đặc quyền hoặc thứ thật sự tốn tiền',
    plusItems: ['Phòng chơi lớn hơn', 'Giải đấu', 'Máy chủ chuyển tiếp ổn định khi chơi cùng', 'Xem lại ván chơi', 'Đồ trang trí'],
    plusNeverTitle: 'Plus không bao giờ',
    plusNever: ['Khoá việc chơi cùng nhau', 'Bán lợi thế để thắng', 'Bán token, NFT hay quay thưởng'],
    askTitle: 'Bạn còn thắc mắc?',
    askText: 'Hỏi gì về tiền bạc và cách Game9K chi tiêu, cứ viết cho chúng tôi.',
    askMail: 'Viết email',
    askFeedback: 'Gửi góp ý',
};

export type SupportCopy = typeof vi;

const en: SupportCopy = {
    title: 'Support Game9K',
    lead: 'Game9K lives thanks to its players. This page says plainly what support means, where the money would go, and how you can help today without spending a thing.',
    promiseTitle: 'Three things that never change',
    promises: [
        ['Playing is always free', 'Every game on Game9K is free to play, today and later.'],
        ['No paying to win', 'Support unlocks no games, gives no extra points and does not lift you up a leaderboard.'],
        ['Everyone is equal', 'If you do not support us, you still play every game, with friends and family, like everyone else.'],
    ],
    noMoney: 'Game9K does not take money yet. This page has no pay button and never asks for card details. We will only accept support once we work with a licensed payment provider.',
    waysTitle: 'Help today, for free',
    waysLead: 'These small things help Game9K more than you might think.',
    ways: {
        share: ['Share Game9K', 'Send the link to a friend, or to your class or work group chat.', 'Share'],
        together: ['Play with friends and family', 'Make a group, send the invite code, then play and level up together.', 'Open friend groups'],
        feedback: ['Send feedback', 'Something hard to use, a broken game, something you wish we had: we read it all.', 'Write feedback'],
        rate: ['Rate the games you play', 'Every star rating helps the next player find a good game sooner.', 'Browse games'],
        studio: ['Introduce a Vietnamese studio', 'Know a team that makes games? Invite them to send their game to Game9K and meet their first players.', 'Studio portal'],
    },
    shareText: 'Game9K: free games, one tap to play.',
    copied: 'Link copied. Paste it to your friends.',
    costsTitle: 'Where the money would go',
    costsLead: 'These are the real costs of a game portal. We do not guess figures: the share of each cost will be in the first report.',
    costHead: ['Cost', 'What it pays for', 'Share'],
    costs: {
        hosting: ['Servers and hosting', 'Running the website and the game rooms day and night.'],
        database: ['Database', 'Keeping your progress, friend groups and scores safe.'],
        domain: ['Domain name', 'Keeping the game9k.com address for everyone.'],
        bandwidth: ['Bandwidth', 'Loading games and pictures fast, even on 4G.'],
        relay: ['Play-together relay', 'Relay servers that let two players play together when their networks cannot connect directly.'],
        review: ['Game review', 'Time spent testing each game and checking safe content and licences before it goes live.'],
        studios: ['Support for Vietnamese studios', 'Helping small studios meet their first players and build their next version.'],
    },
    tbd: 'To be published',
    reportTitle: 'Transparency report',
    reportLead: 'Once we accept support, Game9K will post a report here every quarter, with:',
    reportItems: ['Total support received in the quarter', 'Money spent on each cost in the table above', 'The part given to Vietnamese studios', 'What is left, carried to the next quarter'],
    reportEmpty: 'There is no report yet, because Game9K takes no money. Reports will be published every quarter, starting with the first quarter we accept support.',
    plusTitle: 'About Game9K Plus',
    plusLead: 'Game9K Plus will only open once we work with a licensed payment provider. There is no date, and we make no promises ahead of time.',
    plusSells: 'Plus only sells extras, or things that truly cost money',
    plusItems: ['Bigger rooms', 'Tournaments', 'A steady relay server for playing together', 'Replays', 'Decorations'],
    plusNeverTitle: 'Plus will never',
    plusNever: ['Lock playing together', 'Sell an edge to win', 'Sell tokens, NFTs or prize draws'],
    askTitle: 'Still have a question?',
    askText: 'Anything about money and how Game9K spends it, just write to us.',
    askMail: 'Send an email',
    askFeedback: 'Send feedback',
};

const loaders: CopyLoaders<SupportCopy> = {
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

export function useSupportCopy() {
    return usePageCopy(useLanguage().locale, vi, en, loaders);
}

/** For tests: the two languages that ship with the page. */
export const SUPPORT_COPY = { vi, en };
