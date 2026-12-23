import type { Metadata } from 'next';
import { type LocaleCode } from '@/src/constants/locales';
import { locales } from '@/src/constants/locale-labels';
import { localePath } from '@/src/lib/i18n/locale-path';
import { HREFLANG, X_DEFAULT } from '@/src/lib/i18n/locale-codes';
import { absoluteUrl } from '@/src/lib/site';

/**
 * hreflang và canonical theo ngôn ngữ (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md).
 *
 * Mỗi trang công khai có 12 bản: tiếng Việt ở gốc, 11 bản có tiền tố. Mỗi bản:
 * - canonical trỏ về chính nó (không trỏ chéo sang tiếng Việt, Google sẽ bỏ hreflang nếu làm vậy);
 * - liệt kê đủ 12 bản và `x-default` (bản tiếng Việt), kể cả chính nó.
 */

/**
 * Bỏ anchor. Query giữ nguyên: người gọi chỉ đưa query mang nghĩa (`/games?category=puzzle`),
 * không đưa tham số theo dõi.
 */
const pagePath = (path: string): string => path.split('#')[0] || '/';

/**
 * `{ vi: '/games', en: '/en/games', …, 'x-default': '/games' }`: đường dẫn tương đối cho metadata.
 * `only`: trang chỉ có ở vài ngôn ngữ (bài Bài viết từ Chip: vi, en) thì chỉ liệt kê những bản đó.
 */
export function languagePaths(path: string, only?: readonly LocaleCode[]): Record<string, string> {
    const bare = pagePath(path);
    const out: Record<string, string> = {};
    for (const { code } of locales) if (!only || only.includes(code)) out[HREFLANG[code]] = localePath(bare, code);
    out[X_DEFAULT] = localePath(bare, 'vi');
    return out;
}

/** `alternates` của Next metadata cho một trang ở một ngôn ngữ: canonical của chính bản đó và hreflang đủ 13 dòng. */
export function localeAlternates(path: string, locale: LocaleCode, only?: readonly LocaleCode[]): NonNullable<Metadata['alternates']> {
    return { canonical: localePath(pagePath(path), locale), languages: languagePaths(path, only) };
}

/** Như `languagePaths` nhưng là địa chỉ tuyệt đối, cho sitemap. Thứ tự: 12 ngôn ngữ rồi x-default. */
export function languageLinks(path: string, only?: readonly LocaleCode[]): Array<{ hreflang: string; href: string }> {
    return Object.entries(languagePaths(path, only)).map(([hreflang, href]) => ({ hreflang, href: absoluteUrl(href) }));
}
