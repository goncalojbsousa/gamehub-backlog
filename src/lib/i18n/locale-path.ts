import { defaultLocale, isLocaleCode, type LocaleCode } from '@/src/constants/locales';

/**
 * Đường dẫn theo ngôn ngữ (chủ dự án, 20/12/2026; docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md).
 *
 * - Tiếng Việt ở gốc, không tiền tố: `/games`.
 * - 11 ngôn ngữ còn lại có tiền tố là mã ngôn ngữ: `/en/games`, `/ja/games`.
 * - `/vi/...` không phải địa chỉ công khai: middleware chuyển 308 về bản không tiền tố.
 * - API, game tự làm `/g/`, file tĩnh, sitemap, robots, manifest không bao giờ có tiền tố.
 *
 * Thuần, nhẹ: trình duyệt dùng được (nút đổi ngôn ngữ, Link), không kéo catalogue nào theo.
 */

/**
 * Không bao giờ mang tiền tố ngôn ngữ: API, game tự làm `/g/`, địa chỉ nội bộ
 * của Next, sitemap, manifest, địa chỉ chuẩn `/.well-known/` (OAuth của connector, tài liệu 138), và mọi file tĩnh (đoạn cuối có phần mở rộng:
 * `/og-default.jpg`, `/robots.txt`, `/sitemap.xml`). Giữ khớp với middleware.
 */
const UNLOCALIZED = /^\/(?:api|g|_next|sitemaps|\.well-known|manifest\.webmanifest)(?:\/|$)|\/[^/]+\.[a-z0-9]{2,8}$/i;

/** Đường dẫn này có bản theo ngôn ngữ không (trang), hay luôn chỉ có một bản (API, file, /g/). */
export function isLocalizablePath(path: string): boolean {
    const bare = path.split(/[?#]/)[0];
    return bare[0] === '/' && bare[1] !== '/' && !UNLOCALIZED.test(bare);
}

/**
 * Tách tiền tố ngôn ngữ khỏi đường dẫn: `/en/games?x=1` → `{ locale: 'en', path: '/games?x=1' }`.
 * Không có tiền tố là tiếng Việt. `/vi/...` cũng trả `vi` kèm `prefixed: true` để middleware chuyển hướng.
 */
export function splitLocalePath(path: string): { locale: LocaleCode; path: string; prefixed: boolean } {
    const match = /^\/([a-z]{2})(?=$|[/?#])(.*)$/.exec(path);
    if (match && isLocaleCode(match[1])) {
        const rest = match[2];
        const normal = rest === '' || rest[0] !== '/' ? `/${rest}` : rest;
        return { locale: match[1], path: normal, prefixed: true };
    }
    return { locale: defaultLocale, path: path || '/', prefixed: false };
}

/**
 * Đường dẫn của một trang ở một ngôn ngữ. Nhận cả đường dẫn đã có tiền tố
 * (đổi ngôn ngữ ngay trên địa chỉ đang mở). Giữ query và anchor.
 *
 *   localePath('/games', 'en')       → '/en/games'
 *   localePath('/', 'ja')            → '/ja'
 *   localePath('/en/play/x', 'vi')   → '/play/x'
 *   localePath('/api/me', 'en')      → '/api/me' (không có bản theo ngôn ngữ)
 */
export function localePath(path: string, locale: LocaleCode): string {
    if (!isLocalizablePath(path)) return path;
    const { path: bare } = splitLocalePath(path);
    if (locale === defaultLocale) return bare;
    // `/` → `/ja`, `/?x=1` → `/ja?x=1`, `/games` → `/ja/games`.
    return `/${locale}${/^\/(?:$|[?#])/.test(bare) ? bare.slice(1) : bare}`;
}
