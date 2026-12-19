# 34 · Trang "Ủng hộ Game9K" (`/support`)

Ngày: 19/12/2026. Luật gốc: `docs/quy-tac/04-nhom-va-choi-cung.md` (N4, Game9K Plus), `05-studio-va-tuyen-chon-game.md` (launchpad chưa nhận tiền), `02-noi-dung-an-toan.md`.

## Mục đích

Nói thẳng với người chơi: Game9K lấy tiền từ đâu và sẽ tiêu vào đâu, trước khi có đồng nào. Trang không nhận tiền.

## Trang có gì

1. **Ba điều không đổi** (đầu trang): chơi luôn miễn phí; ủng hộ không mở khoá việc chơi, không mua để thắng; người không ủng hộ không kém đi.
2. **Chưa nhận tiền**: không nút thanh toán, không ô thẻ, chỉ nhận khi có đơn vị thanh toán được cấp phép.
3. **Giúp ngay, không tốn tiền**: chia sẻ (bảng chia sẻ của máy, không có thì chép đường dẫn `https://game9k.com`), rủ chơi cùng (`/friends`), góp ý (`/feedback?from=/support`), đánh giá game (`/play`), giới thiệu studio Việt (`/studio`).
4. **Tiền sẽ dùng vào đâu**: bảng 7 khoản (máy chủ/hosting, cơ sở dữ liệu, tên miền, băng thông, chuyển tiếp chơi cùng, rà soát game, hỗ trợ studio Việt). Cột "Phần chi" đều ghi **"Sẽ công bố"**: không bịa số tiền hay tỉ lệ.
5. **Báo cáo minh bạch**: công bố hằng quý, bắt đầu từ quý đầu tiên nhận ủng hộ (tổng thu, chi theo khoản, phần cho studio, phần chuyển quý sau). Hiện ghi "chưa có báo cáo".
6. **Game9K Plus**: chỉ mở khi có đơn vị thanh toán được cấp phép, chưa có ngày; chỉ bán đặc quyền (phòng lớn hơn, giải đấu, chuyển tiếp ổn định, xem lại, đồ trang trí); không khoá chơi cùng, không mua để thắng, không token/NFT/quay thưởng.
7. **Thắc mắc**: email `admin@game9k.com`, góp ý.

Không có ô "Báo cho tôi khi Game9K nhận ủng hộ": hệ thống chưa có chỗ lưu tương ứng, nên bỏ (không thêm bảng mới chỉ cho việc này).

## Kỹ thuật

- `src/app/support/page.tsx` (tĩnh, không gọi database), `support-page.tsx` (dùng `studio-ui`), chữ ở `copy.ts` (vi, en) và `copy-locales/` (10 ngôn ngữ còn lại, tải khi chọn).
- Khoá chung thêm bằng `tools/i18n/batches/support-page.json`: `footer.support`, `seo.support.title`, `seo.support.description`.
- Liên kết: chân trang (cột Giới thiệu), `/about` (khối nhà đầu tư, cạnh Launchpad và Lộ trình), sitemap, danh sách trang của test điện thoại.
- Ngân sách JS: `/support` 215 kB (đo 204,9 kB).
- Test: `tests/player/support-page.test.ts` (đủ 12 ngôn ngữ, không có con số tiền/tỉ lệ, không form/ô thẻ/gọi API, có trong chân trang, `/about`, sitemap).

## Chủ dự án cần làm sau

- Khi có đơn vị thanh toán được cấp phép: duyệt cách nhận tiền, rồi thay "Sẽ công bố" bằng số thật và đăng báo cáo quý đầu tiên.
- Nếu muốn ô "Báo cho tôi": cần duyệt một migration lưu email/đồng ý nhận tin (chưa làm).
