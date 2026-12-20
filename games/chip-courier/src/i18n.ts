/**
 * Ngôn ngữ của Chip Giao Hàng: 12 ngôn ngữ của Game9K (src/constants/locales.ts).
 *
 * Phát hiện ngôn ngữ giống public/g/shell.js: ?lang= trên địa chỉ, rồi <html lang> của trang
 * Game9K cha (cùng origin), rồi cookie "language" mà Game9K lưu, rồi ngôn ngữ trình duyệt.
 * Mã không thuộc 12 ngôn ngữ thì dùng tiếng Anh.
 *
 * Tiếng Việt và tiếng Anh nằm sẵn trong game.js; 10 ngôn ngữ còn lại là tệp riêng
 * (locales/<mã>.js, vài kB), chỉ tải ngôn ngữ đang dùng, trước khi vẽ màn đầu (main.tsx).
 */
import en from './locales/en';
import vi from './locales/vi';

export const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;
export type Lang = (typeof LANGS)[number];
export type MsgKey = keyof typeof en;
export type Messages = Record<MsgKey, string>;

/** Mã thô (vd. "pt-BR", "zh-Hant", "") → một trong 12 mã; mã lạ thì 'en'. */
export function normalizeLang(raw: string | null | undefined): Lang {
  const code = (raw ?? '').trim().toLowerCase().slice(0, 2) as Lang;
  return (LANGS as readonly string[]).includes(code) ? code : 'en';
}

function detect(): string {
  if (typeof window === 'undefined') return 'vi';
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q) return q;
  try {
    if (window.parent !== window) return window.parent.document.documentElement.lang || 'vi';
  } catch {
    /* khung của trang khác */
  }
  const chosen = /(?:^|;\s*)language=([a-z]{2})/.exec(document.cookie);
  return (chosen && chosen[1]) || navigator.language || 'vi';
}

export const LANG: Lang = normalizeLang(detect());
export const VI = LANG === 'vi';
/** Tiếng Ả Rập viết từ phải sang trái. */
export const RTL = LANG === 'ar';

const INTL_LOCALE: Record<Lang, string> = {
  vi: 'vi-VN', en: 'en-US', zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', ar: 'ar',
  fr: 'fr-FR', pt: 'pt-BR', ru: 'ru-RU', ja: 'ja-JP', ko: 'ko-KR', it: 'it-IT',
};

let table: Messages = LANG === 'vi' ? vi : en;

if (typeof document !== 'undefined') {
  document.documentElement.lang = LANG;
  document.documentElement.dir = RTL ? 'rtl' : 'ltr';
}

type Loader = () => Promise<{ default: Messages }>;
const loaders: Partial<Record<Lang, Loader>> = {
  zh: () => import('./locales/zh'),
  es: () => import('./locales/es'),
  hi: () => import('./locales/hi'),
  ar: () => import('./locales/ar'),
  fr: () => import('./locales/fr'),
  pt: () => import('./locales/pt'),
  ru: () => import('./locales/ru'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  it: () => import('./locales/it'),
};

/** Tải bảng chữ của ngôn ngữ đang dùng (vi, en có sẵn). Lỗi tải thì giữ tiếng Anh. */
export async function loadLocale(): Promise<void> {
  const load = loaders[LANG];
  if (!load) return;
  try {
    table = (await load()).default;
  } catch {
    table = en;
  }
}

/** 1250 → "1.250" (vi) / "1,250" (en) / "١٬٢٥٠" (ar)… theo Intl của ngôn ngữ đang dùng. */
export function num(n: number): string {
  return Math.round(n).toLocaleString(INTL_LOCALE[LANG]);
}

/** t('hud.stage', { level: 3 }) → "Màn 3". Số trong vars được định dạng bằng num(). */
export function t(key: MsgKey, vars?: Record<string, string | number>): string {
  const s = table[key] ?? en[key] ?? key;
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, name: string) => {
    const v = vars[name];
    if (v === undefined) return m;
    return typeof v === 'number' ? num(v) : v;
  });
}
