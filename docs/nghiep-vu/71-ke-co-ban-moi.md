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
- Bấm thẻ thì vào game như thường. Trang `/game/[slug]` hiện ghi chú thay đổi đầy đủ ở mục "Có gì mới" (đã có nhật ký phát triển thì dùng chung).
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

## 6. Bàn giao (22/12/2026, commit WIP)

Phiên làm dở chuyển sang phiên mới theo yêu cầu chủ dự án. **Chưa chạy kiểm tra nào** (tsc, lint, test, build, perf): phiên sau phải chạy hết.

### Đã viết (chưa kiểm tra)

- **Luật 4 điều kiện**: `src/lib/shelves/updated-for-you-rules.ts` (hằng số, `reallyPlayed`, `qualifies`, `cardNote` cắt 80 ký tự, `daysAgo` theo giờ Việt Nam, `sortCards` tối đa 8).
- **Truy vấn máy chủ**: `src/lib/shelves/updated-for-you.ts`. Một câu SQL (`UPDATED_SQL`, chạy bằng `$queryRawUnsafe` với tham số vị trí): `PlayerGameStat` gộp theo game cho mọi player của tài khoản, nối `CatalogGame` (active) và `GameBuild` LIVE; điều kiện 3 là ghi chú build (#1 và ghi chú `-` không tính) hoặc nhật ký đã đăng sau lần chơi cuối. Game tự làm đi chung câu SQL qua `unnest($3, $4)`. Điều kiện 4 lọc bằng danh mục: `gameLookup`, `hiddenSlugs`, `HOME_EXCLUDED` (luật A2), `RETIRED_OWN_GAMES`, `isRemovedGame`, `minAge` ≤ tuổi người chơi (khách hoặc chưa khai năm sinh: 12, như trang chủ). Đệm 60 giây trong bộ nhớ theo người chơi.
- **Bản được khôi phục khi rollback không tính là bản mới**: rollback đặt lại `liveAt = now` cho bản cũ, nên SQL bỏ build LIVE nào có build số lớn hơn ở trạng thái `ROLLED_BACK`.
- **API**: `GET /api/player/updated` (`src/app/api/player/updated/route.ts`), xác thực bằng `resolveWriter` như các route người chơi khác, lỗi thì trả danh sách rỗng.
- **Kệ trang chủ**: `src/components/home/updated-for-you.tsx`, nạp lười (`dynamic`, `ssr: false`) trong `home-shelves.tsx`, đặt ngay dưới "Chơi tiếp". Trống, đang tải hay lỗi thì không hiện gì. Không chấm đỏ, không đếm số, không popup.
- **"Có gì mới" trên trang game**: thực tế trang game của kho là `/play/[id]`; `/game/[slug]` là trang IGDB, không có build. Đã gộp vào khối nhật ký có sẵn (`src/components/play/game-devlog.tsx`): ghi chú của bản đang chạy đứng đầu, tiêu đề đổi thành "Có gì mới". Hàm `publicReleaseNote` trong `src/lib/studio/devlog.ts`, đệm 600 giây theo `CATALOG_TAG`, thẻ này được làm mới khi build lên kệ hoặc rollback.
- **`updatedOn` và `updateNote`** (kiểu `OwnGame`) trong `src/data/own-games.ts`. Chưa điền cho game nào: Chip Tô Rừng chờ PR #276.
- **Chữ 12 ngôn ngữ**: `tools/i18n/batches/updated-for-you.json` đã áp (`home.shelf.updated`, `home.updated.*`, `devlog.play.whatsNew`, `devlog.play.version`).

### Chưa làm

1. Số **"Người chơi cũ quay lại"** trong `/studio/insights`. Hướng đã chọn: `$queryRaw` trên `PlayerGameDay`, mỗi build (số > 1, có `liveAt`, 20 build mới nhất của studio): người có ngày chơi trước ngày `liveAt` **và** có ngày chơi trong 14 ngày từ `liveAt`. Chỉ hiện khi số người chơi trước ≥ K (`INSIGHTS_K`), như mọi ô khác. Chỉ mục `idx_player_game_day_game_day` và khoá chính đã đủ. Thêm chữ vào `studio/insights/copy.ts` và `copy-locales/`.
2. **Câu hướng dẫn** trong form Cập nhật game (`src/app/[lang]/studio/games/[slug]/builds/builds-view.tsx`, chữ ở `src/components/studio-builds/copy.ts` và `copy-locales/`): "Ghi chú này hiện cho người từng chơi game, nên viết ngắn, nói điều người chơi thấy được (ví dụ: Thêm 5 màn Tết, chơi được hai người)."
3. **Test**: `tests/player/updated-for-you.test.ts`, gồm luật thuần và chạy `UPDATED_SQL` trên PGlite qua `migratedDb()` (`tools/db-test/migrated-db.mjs`). Cần phủ: đủ 4 điều kiện, rời kệ sau khi chơi lại, rollback, kệ trống, game ẩn hoặc sai tuổi. Test điện thoại dùng `launch(engine)` và `ENGINES` từ `tests/mobile/helpers.mjs`, giả `/api/player/updated`.
4. Kiểm tra: `rm -rf .next/types && npx tsc --noEmit`, `npm run lint`, `npm run test:db`, `npm run test:player`, `npm run build`, `npm run perf:budget` (trang chủ không được tăng).
5. Chụp trang chủ có kệ ở 390×844 và 1440×900 bằng dữ liệu mẫu, lưu vào `docs/screenshots/updated-for-you/`.
6. Viết lại mục này thành "§6 Đã làm", mở PR vào `main`, không gộp. Nhắn phiên cha số PR.

**Database: không có migration.** Các chỉ mục sẵn có đã đủ: `GameBuild_one_live`, khoá chính `PlayerGameStat`, `idx_game_devlog_game`, `idx_player_game_day_game_day`. Không đụng Supabase.
