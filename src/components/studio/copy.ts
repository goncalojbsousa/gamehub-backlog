/**
 * Wording of the automatic link check (game-scan.tsx), shown on the tester, the submission form
 * and to reviewers. Vietnamese and English ship with the page; the other ten languages are in
 * copy-locales/, loaded when chosen (checked by tools/i18n/check-page-copy.mjs).
 */
import type { ScanId } from '@/src/lib/studio/scan';
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Máy tự kiểm tra link',
    running: 'Đang đọc trang game…',
    failed: 'Chưa kiểm tra được lúc này. Bạn vẫn gửi được game.',
    clean: 'Không thấy lỗi nào. Đội Game9K vẫn chơi thử trước khi đăng.',
    must: 'Phải sửa',
    should: 'Nên sửa',
    seen: 'Đã xem {n} mục, {ok} mục đạt:',
    names: {
        open: 'Mở được trang game',
        frame: 'Cho phép nhúng vào Game9K',
        safe: 'Không có quảng cáo người lớn, bật lên',
        noAds: 'Không gọi mạng quảng cáo',
        noTrackers: 'Không theo dõi người chơi',
        noGambling: 'Không có từ cờ bạc',
        secure: 'Mọi tệp tải qua https',
        mobile: 'Có thẻ viewport cho điện thoại',
        rounds: 'Có báo lượt chơi (g9k.js)',
    } satisfies Record<ScanId, string>,
    ok: 'Đạt',
    skip: 'Bỏ qua',
    again: 'Kiểm tra lại',
    fix: {
        open: 'Không mở được trang game. Kiểm tra link và thử mở ở cửa sổ ẩn danh.',
        frame: 'Máy chủ của game chặn nhúng. Bỏ X-Frame-Options, hoặc thêm {site} vào frame-ancestors.',
        safe: 'Trang game tải mạng quảng cáo người lớn hoặc quảng cáo bật lên. Trẻ em chơi ở đây nên phải gỡ.',
        noAds: 'Trang game gọi mạng quảng cáo. Game9K không hiện quảng cáo riêng của game: hãy gỡ, hoặc dùng g9k.js tự động.',
        noTrackers: 'Trang game có công cụ theo dõi người chơi. Hãy gỡ ở bản gửi cho Game9K.',
        noGambling: 'Trang hoặc tên game có từ về cờ bạc. Game9K không nhận game cờ bạc, bài lá, casino.',
        secure: 'Trang game tải tệp qua http://. Trình duyệt sẽ chặn; đổi sang https://.',
        mobile: 'Thiếu thẻ viewport nên game sẽ bị thu nhỏ trên điện thoại.',
        rounds: 'Chưa thấy game báo lượt chơi. Thêm g9k.js để có kỷ lục và thách đấu.',
    } satisfies Record<ScanId, string>,
    portal: 'Game đã gắn SDK của cổng khác. Chỉ cần thêm một dòng g9k.js tự động, không phải viết thêm mã.',
    ownDomain: 'Link này dẫn về chính Game9K (trực tiếp hoặc qua chuyển hướng). Game phải nằm trên tên miền của bạn.',
};
const en: typeof vi = {
    title: 'Automatic link check',
    running: 'Reading the game’s page…',
    failed: 'The check is not available right now. You can still send the game.',
    clean: 'Nothing wrong found. The Game9K team still plays it before it goes live.',
    must: 'Must fix',
    should: 'Should fix',
    seen: '{ok} of {n} checks passed:',
    names: {
        open: 'The game’s page opens',
        frame: 'Can be embedded on Game9K',
        safe: 'No adult or pop-up ads',
        noAds: 'No ad network',
        noTrackers: 'No player tracking',
        noGambling: 'No gambling words',
        secure: 'Every file over https',
        mobile: 'Viewport tag for phones',
        rounds: 'Reports its rounds (g9k.js)',
    },
    ok: 'Pass',
    skip: 'Skipped',
    again: 'Check again',
    fix: {
        open: 'The game’s page does not open. Check the link in a private window.',
        frame: 'The game’s server refuses to be embedded. Remove X-Frame-Options, or add {site} to frame-ancestors.',
        safe: 'The page loads an adult or pop-up ad network. Children play here, so it has to go.',
        noAds: 'The page calls an ad network. Game9K does not show a game’s own ads: remove them, or use the automatic g9k.js.',
        noTrackers: 'The page tracks players. Remove that from the build you send to Game9K.',
        noGambling: 'The page or the title mentions gambling. Game9K takes no gambling, playing card or casino games.',
        secure: 'The page loads files over http://. Browsers block them; use https://.',
        mobile: 'There is no viewport tag, so the game will look tiny on phones.',
        rounds: 'The game does not seem to report its rounds. Add g9k.js for personal bests and challenges.',
    },
    portal: 'The game already carries another portal’s SDK. One automatic g9k.js line is enough; there is no code to write.',
    ownDomain: 'This link leads to Game9K itself (directly or through a redirect). The game has to be on your own domain.',
};

export type ScanCopy = typeof vi;

const loaders: CopyLoaders<ScanCopy> = {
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

export function useScanCopy(): ScanCopy {
    return usePageCopy(useLanguage().locale, vi, en, loaders);
}
