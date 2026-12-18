# Bộ nhận diện Game9K

Brief: [`docs/video/09-brief-logo-nhan-dien.md`](../video/09-brief-logo-nhan-dien.md), hướng A "Ngôi sao chạm".

## Bản phác 1 (18/12/2026): chờ chủ dự án duyệt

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

**Chưa thay logo trên trang.** Khi bản phác được duyệt mới làm các bước sau:

- Thay `public/logo.png`, `public/icon-512.png`, `public/apple-touch-icon.png` và `public/favicon.ico`.
- Thay logo ở thanh trên cùng.
