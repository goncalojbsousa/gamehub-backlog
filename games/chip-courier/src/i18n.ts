/**
 * Ngôn ngữ của Chip Giao Hàng: giống public/g/shell.js của Game9K.
 * Trong khung Game9K (cùng origin) lấy <html lang> của trang cha; mở riêng thì lấy
 * cookie "language" mà Game9K lưu, rồi tới ngôn ngữ trình duyệt. Tiếng Việt là chính;
 * mọi ngôn ngữ khác dùng tiếng Anh.
 */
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

export const VI = /^vi/i.test(detect());
if (typeof document !== 'undefined') document.documentElement.lang = VI ? 'vi' : 'en';

/** t('Giao hàng', 'Deliver') */
export function t(vi: string, en: string): string {
  return VI ? vi : en;
}

/** 1250 → "1.250" (vi) / "1,250" (en). */
export function num(n: number): string {
  return Math.round(n).toLocaleString(VI ? 'vi-VN' : 'en-US');
}
