# 05 · Tuyển chọn game, studio và launchpad

Chi tiết:
- `docs/nghiep-vu/08-launchpad.md`, `09-tuyen-chon-game.md`, `25-ten-mien-rieng-cho-ban-build.md`, `26-cong-launchpad-p0.md`
- Báo cáo `reports/Gây quỹ và phát hành game studio.md`
- Skill `game9k-own-game-quality`

## Game tự làm hoặc chuyển từ mã nguồn mở — 5 cổng

1. **Đèn xanh thể loại:** chỉ làm thể loại có số liệu cho thấy người chơi muốn nhất.
2. **Giao diện** đẹp ngang hoặc hơn game top cùng thể loại trên Poki/CrazyGames.
3. **Giấy phép:** chỉ MIT, Apache-2.0, BSD, zlib, ISC, CC0 cho cả mã lẫn ảnh/tiếng. Dữ liệu (bản đồ, số liệu) nhận thêm loại thuộc phạm vi công cộng (public domain) có nguồn rõ ràng; ghi nguồn trong tài liệu game (chủ dự án duyệt 23/12/2026). GPL/LGPL/AGPL/MPL hoặc "không rõ nguồn ảnh" là **trượt**. Không dùng thương hiệu của công ty khác (Google, Waymo…) khi chưa có quyền.
4. **Kỹ thuật:** nhẹ, chạy trên điện thoại (có điều khiển cảm ứng), có tiếng Việt, gọi SDK `public/g/g9k.js`.
5. **Chấm sau khi ra mắt** bằng số liệu thật; không đạt thì gỡ.

Ví dụ đã chấm (17/12/2026, `docs/danh-gia-quinta-cabacos-va-pelican.md`):
- Quinta Cabaços: chưa đưa vào (vướng giấy phép ảnh, không chơi được trên điện thoại).
- campus 3D (PelicanCampusQuest): chủ dự án quyết định giữ nguyên.

## Studio nộp game

- **Nhận studio từ mọi nước, không chỉ Việt Nam** (chủ dự án 23/12/2026). Có game chỉ studio quốc tế làm được, vì năng lực hoặc vì yêu cầu pháp lý. Mọi studio theo cùng quy tắc G9K. Câu chữ mời gọi viết "studio Việt Nam và quốc tế", trừ sự kiện dành riêng cho studio Việt.
- Nộp qua `/studio/submit`. Từ 21/12/2026 trang này **công khai và cho Google tìm thấy** (học trang gửi game của IGVN):
  - trên là tab và form; dưới là hai thẻ tiêu chí cao bằng nhau: "Game9K chào đón" (✓) và "Yêu cầu kỹ thuật" (đã gồm không cờ bạc, bài lá, casino, crypto, NFT). Không có thẻ "không nhận" riêng vì trùng ý (chủ dự án, 21/12/2026);
  - người chưa đăng nhập thấy 3 bước (đăng nhập, mở studio không cần mã mời, dán link); người gửi cần từ 18 tuổi;
  - hai tab **Gửi game mới** và **Cập nhật game** (`?tab=update`): gửi lại game bị trả về, gửi bản mới cho game đã lên kệ;
  - ô bắt buộc **Tình trạng game** (`GameSubmission.stage`): `PROTOTYPE` bản mẫu chơi được, `TESTING` đang thử nghiệm, `FUNDING` đang gọi vốn, `RELEASED` đã phát hành. Bài gửi trước ngày này để trống. Game ở 3 tình trạng đầu, khi đã lên kệ, có nút lên kế hoạch ở Launchpad.
  - Khác IGVN: IGVN nhận game thẻ bài và may rủi, Game9K thì **không** (cột ✗ ghi rõ game bài, cá cược, vòng quay, hộp quà ngẫu nhiên, crypto/NFT).
- Studio có thành viên và mã mời.
- Studio luôn có ít nhất một người quản lý (OWNER). Người quản lý cuối cùng không rời studio hay tự hạ quyền được khi chưa chuyển quyền cho người khác. Studio không còn ai quản lý thì tự chuyển sang **tạm ngưng** và game rời kệ; không xoá dữ liệu, admin khôi phục được (tài liệu 56). Không có nút xoá studio.
- Tên thật và tờ khai quyền chỉ người quản lý của studio và admin xem được; thành viên thường chỉ thấy tên người dùng.
- QA chấm **4 cam kết** đạt/trượt. Khi trả game về hoặc từ chối, QA **phải trích số quy tắc G9K-1…14** (`src/lib/studio/game-rules.ts`; G9K-14: không người ngoài hành tinh, không chuyện kỳ bí). Mỗi bài nộp có luồng **Phản hồi** để studio sửa rồi gửi lại.
- Link game không được trỏ vào chính tên miền Game9K. Bản build do Game9K tự lưu (khi có) phải phục vụ từ **tên miền riêng**, không cookie, CSP chặt.
- Studio dùng `g9k.js`:
  - `G9K.ready()`: game đã chơi được;
  - `G9K.loading(pct)`: phần trăm đang tải;
  - sự kiện `round_start` / `round_end`;
  - `G9K.roundEnd(điểm, { stats: { time: 83, moves: 41 } })` (không bắt buộc, 24/12/2026): tối đa 3 số liệu phụ hiện dưới điểm. Game chỉ gửi khoá trong danh sách, trang tự dịch nhãn. Không lưu, không tính vào điểm, kỷ lục hay hạng; không chấm hạng chữ (P8) ([tài liệu 138](../nghiep-vu/138-so-lieu-phu-va-chip-trong-game.md));
  - `G9K.chip()` (24/12/2026): **chỉ game tự làm** trong `/g/` nhận được đồ Chip đang mặc (mã món đồ và màu, không gì định danh). Nằm ở tệp riêng `public/g/chip-look.js`; game studio không có và cầu không trả lời (tài liệu 138);
  - `G9K.save(state)` / `G9K.load()` (23/12/2026): bản lưu theo tài khoản, người chơi đổi máy vẫn vào đúng màn. Khối dữ liệu kín tối đa 32 KB, trang chỉ trả lại cho đúng game đó, **không dùng để tính hạng**; chỉ hiện màn và điểm mà game khai bằng `show`; ván Thách bạn và thử thách ngày bắt đầu ván mới nếu game khai `round` ([tài liệu 100](../nghiep-vu/100-ban-luu-toan-cuc.md));
  - `G9K.learn(id)` (không bắt buộc, 23/12/2026): gửi **mã** một mục kiến thức vào Sổ tay học tập của người chơi. Chữ nằm trong `g9k-notes.json` và chỉ hiện sau khi người của Game9K đọc và duyệt; trang không bao giờ hiện chữ do khung game gửi lên ([tài liệu 101](../nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md) §4);
  - có lớp tương thích với PokiSDK và CrazyGames.SDK;
  - tự báo loại lỗi, không gửi dữ liệu người chơi.

## Launchpad (thử nghiệm mềm), ngưỡng từ 17/12/2026

| Chỉ số | Ngưỡng |
| --- | --- |
| Cỡ mẫu | Tối thiểu **300 lượt chơi VÀ 7 ngày** (lấy mốc tới sau) |
| D1 / D7 mặc định | **12% / 4%**; mỗi thể loại có ngưỡng riêng; hiệu chỉnh lại khi có dữ liệu của Game9K |
| Thời gian chơi | Trung bình ≥ 3 phút/người **hoặc** ≥ 25% lượt chơi vượt 3 phút (theo Poki Player Fit) |
| Sức khoẻ | Thời gian tải tới `G9K.ready()`, tỉ lệ không lỗi (tự đo khi game có SDK) |

## Tiền cho studio (định hướng)

- **Không độc quyền.** Studio giữ 100% doanh thu từ người chơi do chính studio mang tới.
- Không trả bằng crypto.
- Launchpad hiện **chưa nhận tiền** của người chơi: mức ủng hộ chỉ là ý định, cho tới khi có đơn vị thanh toán được cấp phép.
- Ưu tiên "hồ sơ ra mắt" có số liệu thật, để studio mang đi xin quỹ ở nơi khác.
