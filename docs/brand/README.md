# Bộ nhận diện Game9K

Brief: [`docs/video/09-brief-logo-nhan-dien.md`](../video/09-brief-logo-nhan-dien.md), hướng A "Ngôi sao chạm".

## Bản phác 1: chủ dự án duyệt ngày 18/12/2026

`drafts-01/` chứa các file sau:

- `board.webp`: bảng nhận diện. Gồm logo, ý nghĩa, nền sáng và nền tối, các cỡ, màu, chữ, biến thể mùa, logo khi đặt lên sản phẩm, và những điều không làm.
- `mark-light.svg`, `mark-dark.svg`: hình 9K. Số 9 là một hành tinh có quỹ đạo, chữ K vươn tới ngôi sao vàng, hai chấm nhỏ trên quỹ đạo.
- `app-icon.svg`, `favicon.svg`: ô icon nền đêm, bản đơn giản cho cỡ nhỏ.
- `season-*.svg`: năm biến thể mùa, gồm Mùa Giáng Sinh, Tết, 40 ngày tử tế, Mùa Hồi Sinh và Mùa Kết Nối.

Logo ngang ghép chữ "Game" (Be Vietnam Pro, đậm 800) với hình 9K. Nhờ vậy chữ 9K không lặp lại.

Dựng lại toàn bộ bằng lệnh:

```bash
node tools/brand/board.cjs docs/brand/drafts-01 2
```

Hình được vẽ bằng mã trong `tools/brand/mark.cjs`. Tham số `season` chọn biến thể mùa, `detail: 'small'` chọn bản cho cỡ nhỏ.

## Đã đưa lên trang (18/12/2026)

- Thanh menu và trang đăng nhập dùng `src/components/svg/logo.tsx`. Chữ "Game" được đổi thành nét vẽ lấy từ Be Vietnam Pro ExtraBold, nên trang không phải tải thêm font. Màu chữ lấy từ biến `--logo-ink` trong `globals.css`: xanh đêm trên nền sáng, trắng trên nền tối. Ngôi sao và quỹ đạo luôn màu vàng.
- Icon đã thay: `public/icon-512.png`, `public/apple-touch-icon.png` (nền đêm phủ kín, hệ điều hành tự bo góc), `public/logo.png` và `src/app/favicon.ico` (gồm các cỡ 16, 32, 48 và 64 px).
- `manifest.ts`: `theme_color` là #1E1B4B, `background_color` là #0B1026.
- Ảnh chụp thanh menu nằm trong `live/`.

## Bản phác 2 (18/12/2026)

Góp ý của chủ dự án về bản 1: số 9 trông giống chữ g, logo chưa ra chất game. Bản 2 dùng số 9 dạng chữ số in hoa (Be Vietnam Pro Black), cao bằng chữ K và đứng trên đường chân chữ:

- **A · Huy hiệu**: "Game" đậm nghiêng, "9K" trắng trong huy hiệu xanh Chip, sao vàng ở góc.
- **B · Sticker game**: viền đậm, đổ bóng 3D, "9K" vàng.
- **C · Quỹ đạo**: vòng quỹ đạo vàng quanh số 9 xanh.

Bảng so sánh: `drafts-02/board.webp`. Mã vẽ: `tools/brand/drafts-02/make.cjs` (chạy `node tools/brand/drafts-02/make.cjs <thư-mục-ra>`). Các đường chữ được tách sẵn từ font Be Vietnam Pro (SIL OFL), lưu trong `glyphs.json`.

**Đã chọn A · Huy hiệu (18/12/2026)** và thay lên trang: thanh menu, trang đăng nhập, favicon, icon app. Mã vẽ: `tools/brand/logo-a.cjs` (sinh `src/components/svg/logo-paths.ts`, SVG trong `docs/brand/live/` và các icon PNG/ICO). Màu: chữ "Game" theo `--logo-ink`, huy hiệu xanh Chip #2563EB với bóng #1D4ED8, "9K" trắng, sao vàng #FBBF24.

## Bộ nhận diện linh vật ChipFox (đề xuất 19/12/2026)

Logo, chữ, lockup với Game9K, màu, giọng nói và ứng dụng mẫu của Chip cáo: [`chipfox-brand/`](chipfox-brand/README.md) (xem nhanh `chipfox-brand/index.html`). Phụ thuộc bản vẽ Chip ở `chip-fox/` (PR #187).

## Ảnh xem trước khi chia sẻ (21/12/2026)

- `public/og-default.jpg` (1200×630) là ảnh Facebook, Zalo và X hiện khi trang không có ảnh riêng. Ảnh gồm logo Huy hiệu trên nền đêm, câu "Game hay chọn lọc, cả nhà cùng chơi" và Chip vẫy tay. Muốn vẽ lại thì chạy `node tools/brand/og-default.cjs`. Mỗi lần đổi ảnh, tăng số `?v=` ở `DEFAULT_OG_IMAGE` (`src/lib/seo/meta.ts`), vì Facebook lưu ảnh theo URL.
- Các ảnh chia sẻ vẽ bằng next/og (`/s/[code]`, thẻ tổng kết) dùng `OgLogo` trong `src/lib/og/logo.tsx`, không dùng chữ "GAME9K" tím cũ.
