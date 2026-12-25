# 35 · Số liệu gộp cho studio (`/studio/insights`)

Ngày viết: 19/12/2026. Trạng thái: mã xong, **migration chờ chủ dự án duyệt** (`prisma/migrations/20270115110000_studio_insights/migration.sql`).

## Mục đích

Studio đã đăng nhập xem được thị trường trên Game9K để chọn thể loại, giờ ra mắt, và biết game của mình đứng ở đâu trong thể loại:

- theo **thể loại**: số người chơi, phiên chơi, phút chơi trung bình mỗi người, quay lại ngày 1 (D1) và ngày 7 (D7);
- theo **khung giờ** trong ngày và **ngày trong tuần** (giờ Việt Nam);
- **game của chính studio** so với trung vị thể loại, kèm phân vị;
- tỉ lệ **điện thoại / máy tính**: hiện chưa có (xem "Chưa làm").

Ai xem được: người đã đăng nhập, đủ 18 tuổi (như mọi trang studio), và là thành viên của ít nhất một studio `ACTIVE`. Không phải thành viên thì API trả `403 no_studio`.

Lối vào: thẻ "Số liệu thị trường" trên `/studio` (dưới danh sách studio).

## Khoảng thời gian

**28 ngày trọn vẹn gần nhất**, theo lịch Việt Nam, kết thúc hôm qua (hôm nay chưa trọn ngày nên không tính). Trang ghi rõ "28 ngày gần nhất: từ … đến …". Số thị trường giữ trong bộ nhớ máy chủ tối đa 1 giờ (chung cho mọi studio); phần so sánh game riêng tính mỗi lần mở.

## Định nghĩa chỉ số

| Chỉ số | Cách tính | Nguồn |
| --- | --- | --- |
| Người chơi | Số `playerId` khác nhau có dòng trong khoảng. Một người chơi nhiều game cùng thể loại đếm **một lần** cho thể loại. | `PlayerGameDay` |
| Phiên chơi | Một người, một game, một ngày (Việt Nam) = một phiên; giống định nghĩa ở launchpad (`26-cong-launchpad-p0.md`). | `PlayerGameDay` (mỗi dòng một phiên) |
| Phút / người | Tổng `playMs` ÷ số người chơi ÷ 60 000, làm tròn 0,1. | `PlayerGameDay` |
| D1 | Nhóm gốc: cặp (người, game) có `firstPlayedAt` (đổi sang ngày Việt Nam) = N, với N trong [đầu khoảng, cuối khoảng − 1]. D1 = phần trăm cặp có dòng `PlayerGameDay` cùng game vào **đúng** ngày N + 1. Cùng cách với bảng số liệu E2 (`app_private.game_raw_stats`). | `PlayerGameStat`, `PlayerGameDay` |
| D7 | Như D1 nhưng N trong [đầu khoảng, cuối khoảng − 7] và quay lại **đúng** ngày N + 7. Nhóm gốc nhỏ hơn D1 (21 ngày thay vì 27). | như trên |
| Lượt mở theo giờ | Số sự kiện `GAME_LOAD`, nhóm theo thứ (1 = Thứ Hai … 7 = Chủ Nhật) và giờ (0–23) của `occurredAt` đổi sang `Asia/Ho_Chi_Minh`. Tính trên **mọi game** của Game9K. | `PlayEvent` |
| Trung vị thể loại (game riêng) | Trung vị của các game **khác** cùng thể loại, mỗi game đã đạt ≥ 10 người chơi; không tính game khác của chính studio. | qua `studio_insights_games` |
| Phân vị (game riêng) | (số game cùng thể loại có số thấp hơn + ½ số game bằng) ÷ số game so sánh × 100. "Hơn 67% game cùng thể loại". | như trên |

Thể loại của game lấy từ danh mục mà người chơi thấy (`playableGames()`: game studio trong `CatalogGame` + game tuyển chọn trong `playcombo-games.json`, đã bỏ game bị ẩn). App truyền cặp (slug, thể loại) vào SQL. **Thể loại `cards` bị loại** (Game9K không nhận game bài từ studio, luật 02).

## Riêng tư và ngưỡng ẩn danh

- Chỉ có **số gộp** (đếm, tổng, trung bình, tỉ lệ). Không hàm nào trả về id người chơi, tài khoản, email, tên, năm sinh hay vị trí; test DB kiểm tra không cột kết quả nào có kiểu `uuid` hay tên kiểu cá nhân.
- **Ngưỡng k = 10**: ô nào dựa trên dưới 10 người chơi khác nhau thì trả `NULL`, trang hiện "chưa đủ dữ liệu". Áp cho: mỗi thể loại, nhóm gốc D1 và D7 của thể loại, mỗi ô (thứ, giờ), mỗi giờ, mỗi thứ, và từng game khi so sánh. SQL không bao giờ dùng k dưới 10 dù app truyền số nhỏ hơn (`greatest(p_k, 10)`).
- **Ít nhất 3 game** đạt ≥ 10 người chơi thì thể loại mới hiện số; trung vị và phân vị cũng cần ≥ 3 game so sánh. Lý do: tránh để tổng của thể loại thực chất là số của một đối thủ.
- Ngưỡng áp **hai lần**: trong SQL và lại trong `src/lib/studio/insights-math.ts` trước khi trả về trang.
- **Không lọc chồng**: trang không có bộ lọc (không lọc theo tuổi, vùng, nguồn…), nên không ghép được nhiều điều kiện để thu hẹp tới một người. Người dưới 18 không bị tách riêng.
- Câu trên trang: "Số liệu này không chứa dữ liệu cá nhân: chỉ có tổng và trung bình của nhiều người. Ô nào dưới 10 người chơi thì được ẩn…". Khi dưới 3 thể loại có số, trang nói thẳng "Game9K còn mới nên nhiều ô đang ẩn vì chưa đủ người chơi".

## Kỹ thuật

| Thành phần | Vị trí |
| --- | --- |
| Migration (4 hàm, không bảng mới) | `prisma/migrations/20270115110000_studio_insights/migration.sql` |
| Test SQL (PGlite) | `tools/db-test/studio_insights.test.sql` |
| Hàm SQL | `app_private.studio_insights_games` (nội bộ, theo game), `studio_insights_categories`, `studio_insights_hours`, `studio_insights_rank`. Tất cả `SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL … FROM PUBLIC` (chỉ máy chủ gọi qua Prisma). |
| Máy chủ | `src/lib/studio/insights.ts` (gọi SQL, nhớ 1 giờ), `src/lib/studio/insights-math.ts` (thuần, có test) |
| API | `GET /api/studio/insights` |
| Trang | `src/app/studio/insights/` (`insights-view.tsx`, chữ ở `copy.ts` + `copy-locales/`, đủ 12 ngôn ngữ) |
| Test | `tests/player/studio-insights.test.ts` |

- **Khi migration chưa áp**: lỗi SQL bị bắt, API trả `available: false`, trang hiện "Chưa có số liệu. Hãy quay lại sau." Không vỡ trang.
- Biểu đồ vẽ bằng CSS thuần (thanh ngang, bản đồ nhiệt 7 × 24, cột theo giờ, đường phân vị 0–100), không thư viện biểu đồ. Trang tách riêng khỏi `/studio` nên không làm nặng `/studio`.
- Trên điện thoại: bảng thể loại thành thẻ (không cuộn ngang); bản đồ nhiệt 24 cột vừa 390 px. Trên máy tính: hai cột (số thị trường bên trái, riêng tư + game của bạn + cách tính bên phải).
- Không thêm cron. Truy vấn chạy trực tiếp với chỉ mục sẵn có (`idx_player_game_day_game_day`, `idx_play_event_game_day`). Nếu sau này chậm (nhiều triệu dòng), chuyển `studio_insights_categories`/`hours` sang bảng tính sẵn gắn vào `app_private.nightly` (`/api/cron/nightly`).

## Chưa làm

- **Tỉ lệ điện thoại / máy tính**: Game9K chưa ghi loại thiết bị (`PlayEvent`/`TrackEvent` không có cột hay thuộc tính này), nên trang ghi "chưa có". Muốn có: thêm một trường thô `mobile`/`desktop` (không lưu user-agent) vào sự kiện `GAME_LOAD`, là một thay đổi ở đường ghi sự kiện, cần một migration riêng.
- D30: chưa hiện vì khoảng 28 ngày không đủ; khi cần thì mở khoảng 60 ngày riêng cho D30.

## Ảnh màn hình (dữ liệu mẫu, không phải số thật)

| Điện thoại 390 × 844 | Máy tính 1440 × 900 |
| --- | --- |
| ![Số liệu thị trường trên điện thoại](anh/35-so-lieu-studio-390x844.webp) | ![Số liệu thị trường trên máy tính](anh/35-so-lieu-studio-1440x900.webp) |
