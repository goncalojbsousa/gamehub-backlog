# Việc còn lại của dự án và phân công · 17/12/2026

PM: phiên chính, nhánh `claude/inspiring-clarke-b2ar3q`. Các nguồn:
- [Tổng hợp 4 game tester](../research/game-tester-2026-12/README.md), mục "Còn lại"
- Báo cáo "Đánh giá Chiến lược Game9K" chủ dự án gửi ngày 17/12, phần kiểm thử 8 trang `/play/`
- [Tài liệu 23 Hành trình](../nghiep-vu/23-hanh-trinh-he-mat-troi.md)

## A. Đang chạy

| Phiên | Việc | Nhánh |
|---|---|---|
| J1 | Hành trình H1: Trái Đất và xưởng | `claude/g9k-j1-trai-dat` |
| J2 | Hành trình H1: Hệ Mặt Trời đúng toạ độ, xem lại 2D/3D | `claude/g9k-j2-he-mat-troi` |
| J3 | Hành trình H1: trang hành trình, khoảnh khắc thu nạp, chia sẻ, thẻ trang chủ | `claude/g9k-j3-hanh-trinh` |
| J4 | Hành trình H1: Bản đồ 9K, cài đặt, Chíp | `claude/g9k-j4-ban-do-chip` |
| Noel | Game bắn tuyết theo lượt (từ TopoTanks, bỏ Google Maps) | `claude/g9k-ban-tuyet-noel` |

## B. Giao mới hôm nay (song song, không đụng file của nhóm A)

### S12 · Trang chơi và trang chủ theo tester (nhánh `claude/g9k-s12-trang-choi`)

1. Kiểm lại trên bản build cục bộ từng lỗi trang `/play/` trong báo cáo ngày 17/12. Sửa lỗi có thật. Lỗi chỉ do công cụ đọc DOM (ví dụ thanh menu điện thoại và máy tính cùng nằm trong DOM) thì ghi rõ "không phải lỗi".
   - Mục Đánh giá kẹt chữ "Đang tải game…".
   - Thanh trạng thái dính vào tiêu đề Đánh giá (Super Pop It).
   - Header/footer lặp, chuỗi "Ctrl+KVICtrl+K".
   - Mô tả game ngoài 100% tiếng Anh khi giao diện tiếng Việt: hiện câu tiếng Việt ngắn theo thể loại. Không dịch máy hàng loạt.
   - Slug thô (`/play/6z0zgn4rj`).
   - Thiếu thẻ điều khiển (phím/chạm) và nút tắt tiếng cho game tự làm.
   - Không thấy XP, kỷ lục, Thách bạn, đăng nhập lưu thành tích ngay cạnh khung game tự làm. Thêm một dải gọn, không che game.
   - `/play/slope-racing-3d` không đọc được.
2. Tester mục 1: hàng đầu trang chủ là "Game9K · có điểm, kỷ lục, Thách bạn"; trên laptop dùng lưới thay carousel.
3. Tester mục 4: thẻ kết quả có ngữ cảnh.
   - "top X% hôm nay";
   - nhắc khi thua kỷ lục;
   - điểm 0 không khen;
   - "Chơi lại" một lần bấm.
4. Tester mục 7, lỗi nhỏ:
   - ô tìm kiếm bị cắt "Tìm gar";
   - "Còn 1 ngày" đi cùng "Bắt đầu sau 10 giờ";
   - `/me/recap` báo 0 kỷ lục;
   - vuốt 2048 làm cuộn trang;
   - "Xong lượt?" hiện khi game chưa tải;
   - "Chơi tiếp" lệch thể loại.

Được sửa:
- `src/app/play/**`, `src/components/play/**`, `src/components/game-*.tsx`, `review-*`, `src/components/navbar/**`, `src/components/search/**`;
- `src/components/home/**`, trừ thẻ hành trình của J3;
- `src/app/me/recap/**`, `src/app/events/**` (chỉ phần đếm ngày), `public/g/merge-2048.*`.

Không sửa `src/app/page.tsx`, vì J3 chèn một dòng ở đó; nếu bắt buộc thì chỉ thêm, không dời.

### S13 · Khách xem trước và Chíp hiểu câu dài (nhánh `claude/g9k-s13-khach-chip`)

1. Tester mục 3: khách chưa đăng nhập không gặp trang trống.
   - Bảng sự kiện dùng dữ liệu ẩn danh hoặc mẫu, ghi rõ "mẫu".
   - Mỗi trang `/me/challenges`, `/me/skills`, `/me/time` có một việc làm được ngay khi chưa đăng nhập.
   - Không làm trang nhóm: J3/J4 đang làm.
2. Tester mục 6: tìm kiếm/Chíp hiểu câu dài nhiều ý ("thích đua xe với bắn nhau" → đua xe + hành động), có test.

Được sửa:
- `src/app/me/challenges|skills|time/**`;
- phần bảng xếp hạng trong `src/app/events/[slug]/**` và `src/components/events/**`;
- `src/lib/search/**`, `src/components/chat/**` (phần hiểu câu; nội dung câu chuyện Chíp là của J4).

### S14 · Game hành động và đua xe không máu me (nhánh `claude/g9k-s14-hanh-dong-dua-xe`)

Tester mục 5: tìm "bắn súng" ra 0 game, Đua xe chỉ có 20 game.
- Lấy thêm game đua xe và hành động (bắn bóng, bắn không gian, đối kháng nhẹ) từ nguồn đang dùng (GamePix, GameMonetize, playcombo) qua bộ lọc hiện có.
- Không máu me, không bài bạc. Có ảnh, chạy được trên điện thoại.
- Thêm từ khoá tìm kiếm tiếng Việt cho các game này ("bắn súng" trả về game bắn không máu me).

Được sửa: dữ liệu kho trong `src/data/**` (trừ `own-games.ts`), `tools/catalog/**`, test kho.

## C. Chờ chủ dự án quyết hoặc làm

1. Gộp lên main: đợt H1 và game Noel (cần kịp 24/12), sau khi PM gộp và kiểm tra.
2. IGDB, chủ dự án đã quyết ngày 17/12: giữ khối "Game đáng chờ" ở trang chủ để xem danh sách; bỏ mọi phần game PC/console khác (kết quả IGDB và bộ lọc ở `/search`, ô tìm kiếm thanh điều hướng, mục menu và trang `/pc`). Đã giao S12.
3. "campus 3D 4.0.0": chủ dự án muốn ảnh bìa đẹp hơn (17/12). Cảnh 3D tải GLB từ www.gstatic.com, bản chạy thật ở khanh-campus-3d.vercel.app; cả hai host đang bị mạng phiên chặn, cần chủ dự án duyệt mở để chụp ảnh từ game.
4. Câu St 1,31 trên trang chơi: báo cáo ngày 17/12 thấy nó "lạc lõng trong menu" trên `/play/6z0zgn4rj`. Đây là tuyên ngôn đã duyệt, nên giữ, trừ khi chủ dự án muốn dời.
5. Steel Storm: chờ tác giả cấp giấy phép MIT.
6. Thử chơi chung Xe ủi tuyết qua P2P trên hai điện thoại thật.
7. Biến môi trường Vercel: GROQ_API_KEY, CRON_SECRET, VAPID, AUTH_ZALO_*, RESEND_API_KEY, EXPERT_MAIL_FROM.
8. Vercel bị giới hạn số lần build mỗi ngày: deploy merge PR #120 bị chặn. PM đã hẹn kiểm tra ngày 18/12.
9. Thêm file LICENSE vào repo syntblockchain/TopoTanks (của chủ dự án) cho rõ ràng.
10. Đã xong 17/12: `/about` bỏ khối "Về Game9K / Game hay đã chọn lọc…" (a8f06a9).
11. GameFactory-3A (khanhlegood11): đã xem, bỏ qua. Đây là bộ công cụ AI làm game cho UE5/Unity/Godot (Apache-2.0), không phải một game; phần web chỉ có vài demo thử camera three.js, không chơi được như game.
12. S14 cần `api.gamepix.com` (số phiếu và hỗ trợ điện thoại) để lọc game kỹ hơn; tạm làm tiếp bằng feed.

## D. Sau H1

- Bảng sự kiện toàn server ẩn danh cho khách, thay bảng mẫu của S13 (cần sửa `GET /api/events/[slug]`).

- Đợt H2: chặng Mặt Trăng (nội dung, Chíp, đồ mở khoá), rồi Sao Hỏa theo lịch dự kiến 01/03/2027 trong `src/lib/journey/stages.ts`.
- Sự kiện Tết 2027: đã có. Cần một game chủ đạo có điểm cho mùa Tết, chọn qua cổng 1 của skill `game9k-own-game-quality`.
- Lịch mùa cho studio trước 60–90 ngày (tester, chiến lược game theo mùa).

## Luật chung cho S12–S14

Giống mục 3 của [song-song-h1.md](song-song-h1.md):
- chỉ sửa file của mình;
- không đụng Supabase; migration (nếu có) đặt tên `20270101…` (S12), `20270102…` (S13), `20270103…` (S14);
- khoá dịch đặt dưới mốc S12/S13/S14 trong 12 file i18n;
- chạy đủ kiểm tra và chụp màn hình hai cỡ;
- commit và push lên nhánh riêng, không tạo PR, không merge.
