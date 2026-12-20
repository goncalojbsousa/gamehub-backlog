---
name: game9k-english-urls
description: Every Game9K URL path is English, lowercase, hyphenated and stable for international SEO - routes, dynamic slugs, files in public/ (games, covers, images), API paths, query keys and anchors. Covers naming, what may stay non-English, 301 redirects when renaming, hreflang/sitemap, and the check to run. Use when adding or renaming a page, route, API, game file, public asset, share link, or when reviewing a PR that adds a path.
---

# Game9K: mọi đường dẫn bằng tiếng Anh

Chủ dự án (19/12/2026): "sửa tất cả các link đều phải tiếng English cho đồng bộ SEO quốc tế". Game9K có 12 ngôn ngữ, tiếng Việt là chính. **Chữ trên trang** theo ngôn ngữ của người chơi, còn **đường dẫn** thì luôn là tiếng Anh. Lý do:
- tên đường dẫn giống nhau ở mọi ngôn ngữ, chỉ khác tiền tố, nên hreflang và sitemap gọn;
- liên kết chia sẻ dùng được ở mọi nước;
- không lỗi dấu tiếng Việt khi mã hoá URL (`%E1%BA%...`).

## Tiền tố ngôn ngữ (chủ dự án, 20/12/2026; `docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md`)

- Tiếng Việt ở gốc, không tiền tố: `/games`. 11 ngôn ngữ còn lại có tiền tố là mã ngôn ngữ: `/en/games`, `/ja/games`. `/vi/...` chuyển 308 về gốc.
- Trang mới đặt trong `src/app/[lang]/`. Phần sau tiền tố vẫn theo các quy tắc dưới đây, giống nhau ở mọi ngôn ngữ (không dịch đường dẫn).
- Link nội bộ dùng `Link` của `@/src/components/locale-link`, `useRouter`/`usePathname` của `@/src/lib/i18n/locale-router`, không dùng thẳng `next/link`, `next/navigation`. Ở máy chủ dùng `localePath(path, lang)`.
- `/api`, `/g/`, file trong `public/`, sitemap, robots không có tiền tố.
- Metadata trang công khai: `seoMetadata(page, values, { locale })` hoặc `pageMeta({ ..., locale })`, cho canonical tự trỏ và hreflang đủ 12 ngôn ngữ cùng `x-default`.

## Quy tắc đặt tên

1. **Tiếng Anh, chữ thường, nối bằng gạch ngang:** `/chip/home`, `/events/christmas-season`, `/g/chess-ladder.html`. Không viết hoa, không gạch dưới, không dấu, không tiếng Việt không dấu (`/chip/nha`, `/mua-giang-sinh`, `co-vua` đều sai).
2. **Danh từ ngắn, rõ nghĩa:** 1–3 từ mỗi đoạn. Dùng số ít cho trang một mục (`/game/[slug]`), số nhiều cho danh sách (`/games`, `/events`).
3. **Áp cho mọi loại đường dẫn:**
   - route trong `src/app/`;
   - slug động công khai (game, sự kiện, chặng);
   - file trong `public/`: game HTML/JS, ảnh bìa, ảnh brand, âm thanh;
   - đường dẫn API;
   - khoá query (`?tab=family`, không dùng `?the=gia-dinh`);
   - anchor (`#leaderboard`).
4. **Tên riêng** (tên game dân gian, lễ, nhân vật) cũng dùng tên tiếng Anh đã phổ biến, nếu có:
   - Tết → `lunar-new-year`;
   - Ô ăn quan → `mandarin-square-capturing`;
   - Cờ caro → `gomoku`.

   Riêng tên thương hiệu của Game9K giữ nguyên dạng Latin không dấu: `chip`, `9kship`, `9kcar`. Tên hiển thị trên trang vẫn là "Ô ăn quan", "Tết", "Chip".
5. **Tránh các từ cấm** trong đường dẫn, kể cả khi là tiếng Anh: "three-body", "3-body-problem", tên thương hiệu người khác, chữ liên quan cờ bạc, tôn giáo, người ngoài hành tinh. Xem `docs/quy-tac/`.
6. **Mã nội bộ không phải URL** (khoá DB như `GameCuration.gameSlug`, id trong IndexedDB, tên biến) không bắt buộc đổi, vì đổi khoá DB cần migration và có thể làm mất kỷ lục. Khi id nội bộ tiếng Việt lại hiện ra trên URL, thêm **slug công khai tiếng Anh** ánh xạ tới id đó. Không đổi khoá DB chỉ để đẹp URL.

## Đổi tên đường dẫn đã có

Đường dẫn cũ có thể đã được chia sẻ, đã được Google lập chỉ mục, hoặc đang nằm trong mã QR. Vì vậy **không bao giờ xoá đường dẫn cũ một cách lặng lẽ**:

- Thêm **301 vĩnh viễn** từ đường dẫn cũ sang đường dẫn mới trong `async redirects()` của `next.config.*`, giữ nguyên query string. Với file trong `public/g/`, redirect tên file cũ sang tên mới, hoặc giữ một file cũ chỉ chuyển hướng.
- Sửa mọi chỗ trỏ tới: `Link`, `href`, `router.push`, sitemap, `own-games.ts`, i18n, thông báo đẩy, email, ảnh chia sẻ, test, tài liệu.
- Cập nhật `canonical`, `alternates.languages` (hreflang) và sitemap sang URL mới.
- Ghi bảng "cũ → mới" vào tài liệu nghiệp vụ của tính năng.
- Giữ redirect ít nhất 12 tháng.

## Kiểm tra

- Trước khi push, liệt kê đoạn đường dẫn:
  ```bash
  find src/app -type d | sed 's#src/app##' | tr '/' '\n' | grep -v '^\[' | grep -v '^(' | sort -u
  ls public/g public/g/covers
  ```
  Đọc lại danh sách: đoạn nào không phải từ tiếng Anh thì sửa theo quy tắc trên.
- Test trong `tests/player/` để chặn hồi quy: đoạn route và tên file `public/g` chỉ gồm `[a-z0-9-.]`, và mỗi đoạn mới phải nằm trong danh sách từ tiếng Anh đã duyệt hoặc trong danh sách ngoại lệ có ghi lý do.
- Sau khi đổi tên: chạy `npm run build`, mở bằng `curl -I` từng đường dẫn cũ để thấy `308`/`301` trỏ đúng đường dẫn mới, rồi chạy `npm run test:mobile`.
