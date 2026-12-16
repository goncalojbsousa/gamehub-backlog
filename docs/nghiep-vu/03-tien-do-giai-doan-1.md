# Tiến độ Giai đoạn 1

Cập nhật: 16/12/2026. Các dòng trong bảng đã gộp vào `main` (PR #76–#95), trừ dòng “Mạt chược”. Mỗi màn đã có test tự động và được chạy thử trên trình duyệt với dữ liệu mẫu.

## Đã xong

| Màn | Nội dung chính | Commit |
|---|---|---|
| Nền dữ liệu | UUID ẩn danh làm khoá chính, IndexedDB + outbox, `register`/`sync`/`link`/`me`, gộp khi đăng nhập | `cdb144d`, `ece2413` |
| A3/A4/A8 | Đo thời gian chơi, thẻ kết quả, mời lưu tiến trình | `ba774c7` |
| B4 | Cấp độ, XP, huy hiệu cho mọi người chơi; bỏ HP; gộp `/passport` | `3d6a5f5` |
| B3 | Thử thách hằng ngày, chuỗi ngày, nhắc lúc 19:00 | `bd4b27b` |
| A1 | Kệ trang chủ theo nhu cầu, “Chơi tiếp” | `eb317cc` |
| C1/C2 | Bảng chia sẻ, link `/s` và `/c`, giới thiệu bạn, thách đấu, lịch sử thách đấu | `67db939`, `59a0491` |
| D1 | Đăng nhập Zalo trước, Google sau, cách khác gom lại | `67f7b7f` |
| D3 | Năm sinh, giới hạn giờ chơi dưới 18 tuổi trên mọi thiết bị | `33276e4` |
| C3 | Nhóm bạn thay góc gia đình; dữ liệu gia đình cũ đã chuyển sang nhóm | `4f8e40d`, `e20f736` |
| A2/A5 | Tạm ẩn 39 game Bài, trang “Game tạm ẩn”, sắp xếp danh mục theo Q | `3054310` |
| Job đêm | 02:00 giờ Việt Nam: điểm kỹ năng tuần, điểm Q, dọn guest (thứ Hai) | `a293e7d` |
| B2 | `/me/skills`: 6 kỹ năng, 12 tuần, gợi ý lộ trình và 3 game cho kỹ năng yếu nhất | `39d9fb8` |
| B5 | `/me/recap`: tổng kết tuần; tổng kết năm 15/12–15/2 với ảnh 1080×1920 để chia sẻ | `38b457c` |
| A2 (thẻ) | Nhãn Q hoặc “Đang thử” trên thẻ game, bấm mở “Vì sao game này lên kệ” | `a4f745a` |
| D4 | Tắt nhắc thử thách bằng một chạm (banner, `/daily`, cài đặt) | `139a301` |
| B1 | Ghim tối đa 3 kỷ lục; hồ sơ công khai hiện cấp độ, chuỗi dài nhất, số game, kỷ lục ghim | `6f6c737` |
| A2 (gỡ) | Gỡ hẳn 43 game bài và cá cược | `5b33685` |
| A2 (kho) | Nhập 1519 game mới đã lọc chất lượng, vào kệ “Mới lên kệ”; `/play` tải dần qua `/api/arcade` | `b98de2b` |
| C5 | Sự kiện Giáng Sinh 2026 (18–31/12): lịch 14 thử thách, điểm sự kiện, bảng nhóm bạn, huy hiệu, banner trang chủ | `887e0d4` |
| E5 | Tab “Lan truyền” trong quản trị: K, K chặt, phễu theo kênh, giữ chân D1/D7/D30 theo nguồn và theo game | `73ffe2f` |
| B6 | Gợi ý đánh giá sau lượt 3 của cùng game, form tấm trượt trên điện thoại, điểm sao vào P của Q | `da9935a` |
| A6 | Tiến độ lộ trình vào IndexedDB và đồng bộ theo tài khoản; câu chữ cho người chơi đại chúng | `0266167` |
| A7 | Accordion trên điện thoại cho `/game/[slug]`, trang `/pc` và mục menu “Game PC/console” | `4beca5b` |
| D2/D5 | Bỏ câu chữ magic-link ở trang đăng nhập; nút “Về trang chủ” cho hồ sơ riêng tư và bị khoá | `08b036b` |
| F4 | Điểm T của Q đo từ thời gian tải thật (tỷ lệ lượt tải dưới 5 giây); gợi ý game tải nhanh khi một game tải chậm; ghi `embed_blocked` | `16b300e` |
| E6 | `/roadmap` theo 3 giai đoạn | `fe300cb` |
| F3 | Trang Giới thiệu theo 10 lý do; bản nháp tiếng Việt Điều khoản và Quyền riêng tư (chờ luật sư) | `aec13fe` |
| D4 | Tài khoản mới có hồ sơ riêng tư mặc định | `d41e7d9` |
| E5 (duyệt game) | Tab “Duyệt game” đứng đầu trang quản trị: sửa kệ, độ tuổi, kỹ năng, điểm P; ẩn/gỡ phải ghi lý do; có nhật ký quản trị | `cd03497` |
| Điểm bất thường | Điểm vượt phân vị 99,9 của game bị gắn cờ, không lên bảng | PR #90, `20261217100000_implausible_scores` |
| Game tự làm | Bốn game của Game9K có gửi điểm, để thách đấu bạn bè dùng được | PR #88, `20261217090000_own_games` |
| Dọn kho | Gỡ 8 game chết hoặc nhúng quảng cáo xấu; `npm run check:games` để rà lại kho | PR #91, `20261217110000_remove_dead_unsafe_games` |
| Mạt chược | Gỡ hẳn 129 game mạt chược (bị xem là cờ bạc); trò trí nhớ có nhóm riêng “Trí nhớ”; tự chặn khi nhập game mới | `20261217120000_remove_mahjong_games` |
| Tải trang | Trang dựng sẵn, phần còn lại tải song song, lỗi thì ẩn; chỉ tải ngôn ngữ đang dùng (`docs/async-first-loading.md`) | PR #94 |

45 migration đầu đã áp lên Supabase, kèm dòng `_prisma_migrations` khớp checksum (đối chiếu ngày 16/12/2026). Migration thứ 46 (`20261217120000_remove_mahjong_games`) và 47 (`20261217130000_studio_legal`) chờ chủ dự án duyệt. `npm run test:db` chạy lại toàn bộ trên PGlite trước khi áp.

## Quyết định đã tự đưa ra (có thể đổi)

- **Kỹ năng Tính nhẩm:** kho game không có danh mục toán, nên 48 game 2048 được gắn Toán làm kỹ năng phụ (trọng số 0,5). Sửa tay được trong tab “Duyệt game” của `/admin`.
- **Điểm kỹ năng:** một game cần ít nhất 5 người chơi trong 28 ngày mới được xếp phân vị; điểm cũ hơn 4 tuần ghi “Chơi thêm để thấy”.
- **Q phiên bản 1:** D, T, M chưa có nguồn đo, tạm để 50, 80, 50 và ghi rõ “chưa đo” trong sheet.
- **Ảnh tổng kết năm và link chia sẻ** không có thời gian chơi, không có điểm kỹ năng, chỉ có tên người dùng (không có tên thật), theo D3.
- **Hồ sơ dưới 18 tuổi:** thành viên cùng nhóm bạn xem được, trừ khi người đó đã tạm dừng chia sẻ trong nhóm.
- **Lọc kho game mới:** ngưỡng điểm nhà phát hành và danh sách chặn nằm trong `tools/catalog/score.mjs` và `select.mjs`. Game nào bị chê có thể đặt “Đã gỡ” trong tab “Duyệt game” của `/admin`.
- **Điểm T:** cần ít nhất 20 lượt tải có đo giờ trong 28 ngày; ít hơn thì T giữ 80 như trước.
- **Lý do ẩn game** chỉ lưu cho đội quản trị, chưa hiện cho người chơi.
- **Bản Điều khoản và Quyền riêng tư tiếng Anh** vẫn là bản cũ, có câu “phải trên 18 tuổi”, mâu thuẫn với D3. Cần luật sư quyết định bản nào là chính rồi sửa bản còn lại.
- **Bảng dữ liệu gia đình cũ** vẫn nằm trong database (không xoá dữ liệu); chỉ bỏ code và API.

## Việc cần chủ dự án làm

1. **Vercel:** thêm biến môi trường `CRON_SECRET` (chuỗi ngẫu nhiên dài). Thiếu biến này, job đêm luôn từ chối chạy.
2. **Zalo:** tạo ứng dụng Zalo, rồi điền `AUTH_ZALO_ID` và `AUTH_ZALO_SECRET` trên Vercel. Callback: `https://<tên miền>/api/auth/callback/zalo`.

3. **Tên miền `game9k.com`:** đang mở trang chờ của nhà đăng ký và không nhận email. Trỏ về Vercel (bản thật hiện ở `game9khub.vercel.app`) và tạo hộp thư, vì trang pháp lý nhắc tới tên miền này.
4. **Vercel hết lượt deploy (16/12/2026):** gói hiện tại giới hạn số lần deploy mỗi ngày. Gộp PR lúc hết lượt thì bản mới chưa lên; kiểm tra lại ở Vercel sau khi gộp.

## Chưa làm

- **C4** (phòng chơi chung): ngoài phạm vi Giai đoạn 1.
- **Sự kiện Tết Đinh Mùi 2027:** đã làm (16/12/2026), `/events/tet-2027`, từ 23 tháng Chạp đến mùng 7 (30/01–12/02/2027), 14 thử thách lên lịch bằng migration `20261216170000_tet_2027_challenges`, huy hiệu `tet2027` (10 ngày). Khung sự kiện nay là danh sách `SEASONAL_EVENTS` trong `src/lib/events/seasonal.ts`: thêm sự kiện mới = thêm một mục (ngày, màu, câu chữ, huy hiệu) và một migration lịch thử thách. Chủ dự án có thể đổi game từng ngày ở tab quản trị “Thử thách ngày” trước khi ngày đó tới.
