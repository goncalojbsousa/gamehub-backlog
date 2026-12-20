import { defaultLocale, localeCodes, type LocaleCode } from '@/src/constants/locales';

/** Các ngôn ngữ có tiền tố trên đường dẫn (mọi ngôn ngữ trừ tiếng Việt). Máy chủ dùng: robots, sitemap. */
export const PREFIXED_LOCALES: readonly LocaleCode[] = localeCodes.filter((code) => code !== defaultLocale);

/** Mã hreflang của từng ngôn ngữ. Mã hai chữ đủ cho Google; `x-default` là bản tiếng Việt ở gốc. */
export const HREFLANG = Object.fromEntries(localeCodes.map((code) => [code, code])) as Record<LocaleCode, string>;

export const X_DEFAULT = 'x-default';
