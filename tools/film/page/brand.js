// Logo dùng ở cảnh 1 và cảnh 10. Khi logo mới (hướng A, docs/video/09) được duyệt:
// đổi LOGO sang file mới (PNG vuông ≥ 512 px hoặc SVG), sửa WORDMARK nếu cần, rồi chạy
//   node tools/film/render.mjs --scenes s01,s10
// public/logo.png chỉ 48×48 px nên phim dùng public/icon-512.png: cùng hình, độ phân giải cao.
export const LOGO = '/public/icon-512.png';
/** Chữ thương hiệu: "GAME" và "9K" (màu cho nền sáng và nền tối). */
export const WORDMARK = { a: 'GAME', b: '9K', light: ['#0F172A', '#7C3AED'], dark: ['#FFFFFF', '#C4B5FD'] };
export const SITE = 'game9khub.vercel.app';
