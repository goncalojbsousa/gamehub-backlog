import { defaultLocale, isLocaleCode, localeCodes, type LocaleCode } from '@/src/constants/locales';

/**
 * Đường dẫn theo ngôn ngữ (chủ dự án, 20/12/2026; docs/nghiep-vu/51-duong-dan-theo-ngon-ngu.md).
 *
 * - Tiếng Việt ở gốc, không tiền tố: `/games`.
 * - 11 ngôn ngữ còn lại có tiền tố là mã ngôn ngữ: `/en/games`, `/ja/games`.
 * - `/vi/...` không phải địa chỉ công khai: middleware chuyển 308 về bản không tiền tố.
 * - API, game tự làm `/g/`, file tĩnh, sitemap, robots, manifest không bao giờ có tiền tố.
 *
 * Thuần, nhẹ: trình duyệt dùng được (nút đổi ngôn ngữ, Link), không kéo catalogue nào theo.
 */

/** Các ngôn ngữ có tiền tố trên đường dẫn (mọi ngôn ngữ trừ tiếng Việt). */
export const PREFIXED_LOCALES: readonly LocaleCode[] = localeCodes.filter((code) => code !== defaultLocale);

/**
 * Đoạn đầu đường dẫn không bao giờ mang tiền tố ngôn ngữ. Giữ khớp với
 * `matcher` của middleware và với các route nằm ngoài `src/app/[lang]`.
 */
export const UNLOCALIZED_PREFIXES = [
    '/api',
    '/g',
    '/_next',
    '/sitemap.xml',
    '/sitemaps',
    '/robots.txt',
    '/manifest.webmanifest',
    '/favicon.ico',
] as const;

/** File tĩnh trong public/: đoạn cuối có phần mở rộng (`/og-default.jpg`, `/planets/x-600.webp`). */
const FILE_LIKE = /\/[^/]+\.[a-z0-9]{2,8}$/i;

/** Đường dẫn này có bản theo ngôn ngữ không (trang), hay luôn chỉ có một bản (API, file, /g/). */
export function isLocalizablePath(path: string): boolean {
    const bare = path.split(/[?#]/)[0] || '/';
    if (!bare.startsWith('/') || bare.startsWith('//')) return false;
    if (UNLOCALIZED_PREFIXES.some((prefix) => bare === prefix || bare.startsWith(`${prefix}/`))) return false;
    return !FILE_LIKE.test(bare);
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
    if (bare === '/') return `/${locale}`;
    if (bare[0] === '?' || bare[0] === '#') return `/${locale}${bare}`;
    if (bare.startsWith('/?') || bare.startsWith('/#')) return `/${locale}${bare.slice(1)}`;
    return `/${locale}${bare}`;
}

/** Mã hreflang của từng ngôn ngữ. Mã hai chữ đủ cho Google; `x-default` là bản tiếng Việt ở gốc. */
export const HREFLANG: Record<LocaleCode, string> = Object.fromEntries(localeCodes.map((code) => [code, code])) as Record<
    LocaleCode,
    string
>;

export const X_DEFAULT = 'x-default';
