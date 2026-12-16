---
name: game9k-fast-load
description: Keep Game9K fast and light on mid-range phones - bundle budgets, what must never reach the browser, connection warm-up for game hosts, images, iframes, lazy panels, and how to measure. Use when adding a page, a client component, a data import, an image, a game embed, or when a page feels slow.
---

# Game9K tải nhanh, nhẹ

Người chơi web bỏ đi nếu game chưa chạy sau vài giây. Ghi chú nghiên cứu: `docs/research/nguoi-choi-2026-12.md` và `docs/research/oss-toi-uu-2026-12.md`. Mọi thay đổi theo skill này đều phải được đo, không đoán.

## Ngân sách

Đọc bảng cuối `next build` (cột thứ hai là JS riêng của trang, cột thứ ba là tổng lần tải đầu):

| Mức | JS riêng của trang | Tổng lần tải đầu |
|---|---|---|
| Ổn | ≤ 20 kB | ≤ 220 kB |
| Phải tìm nguyên nhân | > 50 kB | > 260 kB |

Kiểm tra nhanh gói lớn: `find .next/static/chunks -name "*.js" -size +250k`: không được có tệp nào.

## 1. Kho game không bao giờ xuống trình duyệt

- `src/data/playcombo-games.ts` (hơn 2.000 game kèm mô tả) chỉ được dùng ở **server**: trang server, route API, `src/lib/**` mà chỉ server gọi.
- Một component `'use client'` chỉ import từ module "sạch": `src/data/playcombo.ts` (kiểu, nhãn, `cardImageUrl`), `src/lib/shelves/shared.ts`, `src/lib/search/ask.ts`, `src/lib/perf/warm.ts`.
- Bài học thật (12/2026): `featured-mosaic.tsx` import `isNewGame` từ `shelves/lobby.ts`, mà `lobby.ts` import cả kho: JS trang chủ 315 kB. Chuyển hàm sang `shared.ts` thì còn 9,4 kB.
- Cần một hàm nhỏ từ module nặng: chuyển hàm đó sang module sạch và để module cũ re-export.
- Dữ liệu cho client đi qua props đã cắt gọn (`brief()`, `trim()`: bỏ mô tả) hoặc qua `/api/arcade`.

## 2. Hâm nóng kết nối tới host game

- `warmGame(url)` (`src/lib/perf/warm.ts`) gọi `preconnect` của React tới origin của game khi trỏ, focus hoặc chạm vào thẻ; trang `/play/[id]` preconnect ngay từ server.
- Thẻ game mới (ngoài `PlayComboCard`) phải gọi `warmGame` ở `onPointerEnter`, `onFocusCapture`, `onTouchStart`.
- Host ảnh bìa đã preconnect sẵn trong `src/app/layout.tsx`. Thêm host ảnh mới thì thêm một dòng ở đó, không thêm quá 4 host.

## 3. Ảnh

- Luôn qua `cardImageUrl(image, width)` với chiều rộng thật của ô (260 cho thẻ, 800 cho ảnh lớn): GamePix và GameMonetize trả ảnh đúng cỡ.
- `<img>` có `width`, `height`, `decoding="async"`; ảnh dưới màn hình đầu `loading="lazy"`; chỉ ảnh lớn đầu trang có `fetchPriority="high"`.
- Không dùng thumbnail có chữ (nghiên cứu: thumbnail không chữ được bấm nhiều hơn).

## 4. Iframe game

- Chỉ một iframe mỗi trang; không tải iframe trước khi người chơi mở trang chơi.
- Giữ cảnh báo tải chậm sau 5 giây và gợi ý game nhẹ hơn (F4, sự kiện `slow_load`).
- Không chèn quảng cáo trước hoặc trong lượt chơi đầu.

## 5. Phần nặng tải khi cần

- Panel chỉ mở khi bấm (chat, bảng chia sẻ...) dùng `dynamic(() => import(...), { ssr: false })` và chỉ render sau lần bấm đầu: xem `src/components/chat/chat-launcher.tsx`.
- Trang tĩnh được thì để tĩnh (`○` trong bảng build) hoặc `revalidate`; phần riêng của người chơi tải ở trình duyệt sau.

## 6. Đo

- Người chơi thật: `src/components/perf/web-vitals.tsx` gửi LCP, INP, CLS, FCP, TTFB từ 10% lượt xem thành sự kiện `web_vital` (props: `metric`, `value`, `rating`, `route`). Đích: LCP < 2,5 s, INP < 200 ms, CLS < 0,1 ở phân vị 75.
- Máy chạy thử: bảng build ở trên, và skill `game9k-screen-check` để nhìn trang.
- Ghi số trước và sau vào thông điệp commit (ví dụ "315 kB → 9,4 kB").
