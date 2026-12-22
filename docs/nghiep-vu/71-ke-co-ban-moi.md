# 71 · Kệ "Có bản mới cho bạn"

Lập ngày 22/12/2026. **Chủ dự án duyệt (22/12/2026): "Áp dụng tất cả"** các đề xuất sau khi đọc RUN.world ([tài liệu 70](70-game-jam-tet-2027.md) §10.7).

## 1. Ý tưởng

Trang chủ RUN.world có kệ "Updated for You": những game bạn từng chơi vừa có bản mới. Game9K làm kệ tương tự, gọi là **"Có bản mới cho bạn"**:
- **Studio** có lý do để cập nhật game: người từng chơi sẽ thấy bản mới.
- **Người chơi** có lý do quay lại một game mình đã thích, không cần chuỗi ngày, đếm ngược hay thông báo dồn dập (skill `game9k-player-delight`).
- Kệ dùng dữ liệu sẵn có: bản build đã duyệt (`GameBuild`, có `liveAt`, `changeNote`), nhật ký phát triển (`GameDevlog`) và số liệu chơi của từng người (`PlayerGameStat`).

## 2. Luật hiện game

Một game hiện trên kệ của một người chơi khi **đủ cả 4 điều kiện**:

1. Người đó **thật sự đã chơi**: `PlayerGameStat.rounds ≥ 2`, hoặc `playMs ≥ 3 phút`, hoặc đã đánh dấu yêu thích.
2. Game có **bản mới đang chạy** (`GameBuild.status = 'LIVE'`) với `liveAt` **sau** lần chơi cuối của người đó (`lastPlayedAt`), và trong vòng **30 ngày** gần đây.
3. Bản mới có **ghi chú thay đổi đã qua QA** (`changeNote`), hoặc game có nhật ký phát triển đã đăng (`GameDevlog.status = 'PUBLISHED'`) sau lần chơi cuối.
4. Game vẫn đang trên kệ (`CatalogGame.active`), không bị ẩn, hợp độ tuổi của người chơi.

Người chơi chơi lại bản mới (`lastPlayedAt` > `liveAt`) thì game tự rời kệ.

**Game tự làm của Game9K** (`src/data/own-games.ts`) chưa có `GameBuild`. Thêm trường tuỳ chọn `updatedOn` (ngày, giờ Việt Nam) và `updateNote` (≤ 120 ký tự, tiếng Việt và tiếng Anh) vào mục game; luật như trên với `updatedOn` thay cho `liveAt`. Đợt này điền cho Chip Tô Rừng (chương Phủ chất liệu, PR #276) khi PR đó đã gộp.

## 3. Người chơi thấy gì

- Kệ trên trang chủ, đặt **ngay dưới kệ "Chơi tiếp"** (hoặc kệ gần nhất về game đã chơi). Tối đa **8 thẻ**, xếp theo `liveAt` mới nhất. **Không có game nào thì không hiện kệ**, không hiện kệ trống.
- Mỗi thẻ: ảnh bìa, tên game, nhãn nhỏ "Bản mới", **một dòng ghi chú thay đổi** (cắt ở 80 ký tự), ngày cập nhật ("3 ngày trước").
- Bấm thẻ thì vào game như thường. Trang `/play/[id]` hiện ghi chú thay đổi đầy đủ ở mục "Có gì mới" (đã có nhật ký phát triển thì dùng chung).
- **Không:** chấm đỏ đếm số, thông báo đẩy, email, popup "Có bản mới!" lúc mở trang, hay chen vào lúc đang chơi.
- Người chơi khách (chưa đăng nhập) vẫn có kệ, vì `Player` có từ lần chơi đầu (IndexedDB và đồng bộ).

## 4. Studio thấy gì

- Trong bảng số liệu studio (`/studio/insights`), mỗi bản build có thêm số **"Người chơi cũ quay lại"**: số người đã chơi trước `liveAt` và chơi lại trong 14 ngày sau đó. Studio biết cập nhật có kéo người quay lại không.
- Câu hướng dẫn trong form "Cập nhật game": ghi chú thay đổi sẽ hiện cho người từng chơi, nên viết ngắn, nói điều người chơi thấy được ("Thêm 5 màn Tết, chơi được hai người").

## 5. Kỹ thuật

- Lấy dữ liệu ở máy chủ, một truy vấn: `PlayerGameStat` của người chơi nối `CatalogGame`, `GameSubmission` và `GameBuild` (LIVE), lọc theo §2. Lưu đệm ngắn (60 giây) theo người chơi. Tải sau phần đầu trang, không làm chậm trang chủ (skill `game9k-fast-load`, `npm run perf:budget` không tăng).
- Nếu cần chỉ mục cho `GameBuild (status, liveAt)` thì thêm trong **một migration** của tính năng này (CLAUDE.md: test PGlite trước, chủ dự án duyệt SQL rồi mới áp Supabase). Nếu chỉ mục sẵn có đủ nhanh thì không cần migration.
- Bản dịch theo hệ dịch sẵn có, 12 ngôn ngữ (tên kệ, nhãn "Bản mới"). Ghi chú thay đổi giữ nguyên ngôn ngữ studio viết.
- Test: luật 4 điều kiện, game rời kệ sau khi chơi lại, kệ ẩn khi trống, không hiện game bị ẩn hoặc sai độ tuổi, điện thoại 390×844 và laptop 1440×900.
- Ước lượng: khoảng 1 ngày.

## 6. Đã làm (22/12/2026)

**Database: không có migration.** Chỉ mục sẵn có đã đủ: `GameBuild_one_live`, khoá chính `PlayerGameStat`, `idx_game_devlog_game`, `idx_player_game_day_game_day`.

### Kệ trên trang chủ

- **Luật 4 điều kiện**: `src/lib/shelves/updated-for-you-rules.ts`. **Truy vấn**: `src/lib/shelves/updated-for-you.ts`, một câu SQL cho cả game studio và game tự làm. Điều kiện 4 (game ẩn, đã gỡ, sai tuổi, luật A2 của trang chủ) lọc bằng danh mục. Khách hoặc người chưa khai năm sinh thấy game đến 12+, như trang chủ.
- **Bản được khôi phục khi rollback không tính là bản mới.** Rollback đặt lại `liveAt = now` cho bản cũ, nên bản đang chạy bị bỏ qua nếu có bản số lớn hơn đã `ROLLED_BACK`.
- **API** `GET /api/player/updated`: đệm 60 giây theo người chơi **ở máy chủ**, trình duyệt không lưu (`no-store`). Địa chỉ này giống nhau cho mọi người, nên nếu trình duyệt lưu thì hai người dùng chung máy có thể thấy kệ của nhau.
- **Giao diện** `src/components/home/updated-for-you.tsx`, nạp lười, ngay dưới "Chơi tiếp". Điện thoại vuốt ngang; laptop là lưới 4 cột để dùng chuột vẫn thấy đủ 8 thẻ. Trống, đang tải hay lỗi thì không hiện gì.
- Sau khi chơi bản mới, game có thể còn trên kệ tối đa 60 giây do đệm.

### "Có gì mới" trên trang game

Trang game của kho là `/play/[id]` (`/game/[slug]` là trang IGDB, không có bản build). Ghi chú của bản đang chạy đứng đầu khối nhật ký có sẵn (`src/components/play/game-devlog.tsx`).

### Game tự làm

`updatedOn` và `updateNote` trong `src/data/own-games.ts`, điền cả hai hoặc không điền gì. `updatedOn` ghi đủ giờ Việt Nam, ví dụ `'2026-12-23T10:00:00+07:00'`; test chặn sai dạng và ghi chú quá 120 ký tự. Đã điền cho **Chip Tô Rừng**: chương Phủ chất liệu (PR #276, gộp 12:05 ngày 22/12/2026).

### Studio

- **"Người chơi cũ quay lại"** trong `/studio/insights`: `src/lib/studio/build-return.ts`, 20 bản cập nhật mới nhất của studio. Tính theo ngày Việt Nam: người đã mở game trước ngày bản mới lên kệ, và mở lại trong 14 ngày kể từ ngày lên kệ (tính cả ngày đó). Một tài khoản đếm một lần. Dưới 10 người từng chơi thì ẩn số. Không tính bản số 1 và bản được khôi phục.
- Vì tính theo ngày, người từng chơi mở game vào đúng ngày lên kệ nhưng trước giờ lên kệ vẫn được đếm là quay lại.
- **Câu hướng dẫn** ở ô "Bản này đổi gì?" trong form Cập nhật game, đủ 12 ngôn ngữ.

### Kiểm tra

- `tests/player/updated-for-you.test.ts`: luật thuần, và hai câu SQL chạy qua Prisma trên Postgres tạm có đủ migration; so kết quả SQL với luật.
- `tests/mobile/updated-for-you.test.mjs`: 390×844 và 1440×900, kệ trống, API lỗi, tiếng Anh.
- Tải lần đầu của trang chủ: 184,5 kB (`main`) → 184,0 kB.
- Ảnh chụp bằng dữ liệu mẫu: [`docs/screenshots/updated-for-you/`](../screenshots/updated-for-you/).
