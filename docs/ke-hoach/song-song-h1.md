# Đợt H1 Hành trình Hệ Mặt Trời: kế hoạch và chia việc song song

Lập ngày 17/12/2026. Người điều phối (PM): phiên Claude chính, nhánh `claude/inspiring-clarke-b2ar3q`.

Căn cứ (chủ dự án đã duyệt ngày 17/12/2026, kể cả các đề xuất "Cần duyệt"):
- [Tài liệu 23 bản v3](../nghiep-vu/23-hanh-trinh-he-mat-troi.md), nhất là mục 4, 4a, 5, 7, 9a, 10–16.
- Bản vẽ thiết kế v5, trang "H · Hành trình Hệ Mặt Trời", màn H1–H6. **Đề xuất của từng màn là đặc tả để code.** Ba đề xuất ở H6 đã duyệt: theme lễ hội thành đồ trang trí theo mùa trên Trái Đất; bỏ toạ độ tự chọn của nhóm, Bản đồ 9K thành "các nhóm đang ở chặng nào"; hai nhóm đang có giữ XP và bắt đầu ở chặng 1.
- Luật cứng: không game bài, cờ bạc, đỏ đen; không NFT, không tiền mã hoá; không mở khoá bằng tiền, không may rủi; đang chơi game thì chỉ có game; không câu đố hay thẻ khoa học (học bằng hình 3D).
- Skill dự án: `game9k-fast-load`, `game9k-mobile-check`, `game9k-screen-space`, `game9k-player-delight`, `game9k-screen-check`.

## 1. Phần nền (PM đã làm, có trên nhánh PM)

| Phần | File |
| --- | --- |
| Bảng `JourneyStage` (tàu nhóm hoặc tàu một người, chặng 1..10, đúng thứ tự, chặng đã xong không đổi, không xoá) | `prisma/migrations/20261227090000_journey/migration.sql`, `tools/db-test/journey.test.sql`, model `JourneyStage` cuối `prisma/schema.prisma` |
| 10 chặng, XP mỗi người, mục tiêu = XP/người × số người (nhóm tính 2..6, một người 1), chặng đã ra mắt (`RELEASED_UP_TO = 2`: Trái Đất, Mặt Trăng), `plan()` và `viewJourney()` | `src/lib/journey/stages.ts` |
| Đọc và cập nhật tàu: `syncGroupJourney(groupId)`, `syncPlayerJourney(playerId)` (trả `justCompleted` để hiện khoảnh khắc H3), `finishOrder()` ("nhóm thứ 37"), `stageTotals()` (tổng số tàu mỗi chặng) | `src/lib/journey/server.ts` |
| Toạ độ hành tinh theo ngày thật (NASA JPL, hoàng đạo J2000, AU), Mặt Trăng quanh Trái Đất, bán kính, độ nghiêng trục, chu kỳ quỹ đạo, `screenRadius()` hai chế độ "Thật"/"Dễ nhìn" | `src/lib/journey/ephemeris.ts` |
| Test | `tests/player/journey.test.ts` |
| Vùng khoá dịch: mỗi luồng thêm khoá ngay dưới dòng `// ── Jx … ──` của mình trong 12 file `src/constants/i18n/*.ts` | |

Không luồng nào sửa các file phần nền ở trên. Cần thêm hàm thì viết trong thư mục của luồng mình; cần sửa phần nền thì ghi vào báo cáo để PM làm.

## 2. Các luồng (chạy song song)

| Luồng | Màn | Nhánh |
| --- | --- | --- |
| J1 Trái Đất và xưởng | H2 | `claude/g9k-j1-trai-dat` |
| J2 Hệ Mặt Trời và xem lại | H4, H5 | `claude/g9k-j2-he-mat-troi` |
| J3 Trang hành trình, khoảnh khắc, chia sẻ, trang chủ | H1, H3, hộ chiếu, thẻ chia sẻ, thẻ trang chủ, tàu một người | `claude/g9k-j3-hanh-trinh` |
| J4 Bản đồ 9K, cài đặt, Chíp | H6 (gỡ theme, toạ độ), N9/N11 sửa, Chíp và chương truyện mới | `claude/g9k-j4-ban-do-chip` |

### J1 · Trái Đất và xưởng (H2)
- Bảng mở khoá (`src/lib/planet/unlocks.ts`): đổi từ XP tuyệt đối sang **% mục tiêu chặng 1** của nhóm (1.500 × số người tính, 2..6). Bỏ hẳn: theme, vành, ô đặt thêm hành tinh (`GroupSpacePlanet`), menu toạ độ. Món đã mở thì không bao giờ khoá lại (so với cách tính cũ, lấy cái có lợi hơn cho nhóm).
- 24 công cụ xếp vào **5 hệ thống** của Trái Đất (tài liệu 23 mục 7). Mỗi món khi mở có 1–2 câu của Chíp, mỗi câu không quá 20 chữ, đúng khoa học (dữ liệu chữ trong thư mục của J1).
- Hành tinh của nhóm luôn là **Trái Đất** (theme `earth`), không còn chọn. Mùa và ngày đêm theo **ngày giờ thật** ở Việt Nam; trục nghiêng 23,44°.
- 2D là mặc định (ảnh nhẹ), bấm "Xem 3D" mới tải three.js.
- Quả địa cầu NASA: mạng của phiên không vào được nasa.gov. Thử nguồn công cộng qua npm (registry.npmjs.org được phép), kiểm giấy phép; không có thì giữ hình hiện tại và ghi vào báo cáo.
- Được sửa: `src/app/friends/[id]/planet/**`, `src/features/pocket-world/**`, `src/lib/planet/unlocks.ts`, `src/lib/planet/workshop*.ts`, `src/components/planet/**` (giữ nguyên props của `PlanetStage`), `public/planets/**`, `tools/planets/**`, test `tests/player/s9-workshop.test.ts`, `tests/player/planet-themes.test.ts`.

### J2 · Hệ Mặt Trời và xem lại (H4, H5)
- Trang Hệ Mặt Trời của tàu: `/friends/[id]/journey/system` và `/journey/system` (tàu một người). Nhìn từ trên, vị trí theo ngày giờ thật từ `ephemeris.ts`; hai chế độ khoảng cách luôn ghi rõ; chú giải trục; bảng toạ độ; tua thời gian; hành tinh chưa thu nạp hiện mờ ở đúng chỗ. Chế độ 3D tải khi bấm: quỹ đạo nghiêng đúng, trục tự quay nghiêng đúng, Z hướng cực Bắc hoàng đạo.
- Trang xem lại: `/friends/[id]/journey/[planet]` và `/journey/[planet]`: 2D mặc định, 3D khi bấm; chặng chưa thu nạp thì không mở được.
- Được sửa: `src/app/friends/[id]/journey/system/**`, `src/app/friends/[id]/journey/[planet]/**`, `src/app/journey/system/**`, `src/app/journey/[planet]/**`, `src/components/journey/solar/**`, `tests/player/j2-*.test.ts`.

### J3 · Trang hành trình, khoảnh khắc, chia sẻ, trang chủ (H1, H3)
- Trang nhóm (`/friends/[id]`): khối hero thành Hành trình (H1): Trái Đất của nhóm, 10 chặng, thử thách hiện tại có XP và mục tiêu, bộ sưu tập, nút "Xem Hệ Mặt Trời đúng toạ độ". Bỏ hiển thị toạ độ (12, −4, 7) và tên theme trên trang nhóm.
- Tàu một người: `/journey` (không cần tài khoản cũng có, theo người chơi khách).
- Khoảnh khắc thu nạp (H3): hiện một lần cho mỗi thành viên ở lần mở trang kế tiếp, không bao giờ ở trang chơi; bỏ qua được; giảm chuyển động thì hiện thẳng cảnh cuối. Câu của Chíp tối đa 20 chữ.
- Hộ chiếu 10 con dấu; thẻ chia sẻ khi xong chặng qua `/s/[code]` (chỉ tạo khi người chơi bấm; nhóm gia đình không bao giờ hiện tên).
- Thẻ hành trình trên trang chủ: **một** thẻ, không đẩy game xuống; tỉ lệ bấm game trên trang chủ không được giảm.
- Được sửa: `src/app/friends/[id]/page.tsx`, `src/app/friends/[id]/group-view.tsx`, `src/app/friends/[id]/journey/page.tsx`, `src/app/journey/page.tsx`, `src/app/api/journey/**`, `src/components/journey/hub/**`, phần chia sẻ hành trình trong `src/lib/share/**` và `src/app/s/**`, thẻ trang chủ (một file thẻ mới + một dòng chèn vào trang chủ), `tests/player/j3-*.test.ts`.

### J4 · Bản đồ 9K, cài đặt, Chíp (H6)
- Bỏ toạ độ tự chọn và theme theo nhóm: nhóm mới không còn nhận toạ độ hay theme; `planet-settings` bỏ mục Giao diện và Toạ độ (giữ Lời chào, Hiện trên bản đồ, Phó nhóm). Giữ các cột cũ trong database (không xoá cột, không đổi kiểu `PlanetView` theo cách làm vỡ J3; chỉ thêm hoặc đánh dấu không dùng).
- Bản đồ 9K (`/universe`): "các nhóm đang ở chặng nào" trên đường 10 chặng, dùng `stageTotals()`; nhóm bạn bè đã bật hiện thì hiện tên và con dấu; nhóm gia đình không bao giờ.
- Theme lễ hội thành đồ trang trí theo mùa đặt trên Trái Đất trong thời gian sự kiện (Noel, Tết, Trung Thu), tự cất sau đó: J4 làm dữ liệu và luật thời gian trong `src/lib/friends/**`; cách vẽ trong 3D ghi vào báo cáo cho J1 hoặc PM.
- Chíp: bỏ "9 mảnh ký ức" và "Màn Sương Quên"; chương truyện mới cho chặng 1 và 2 (mỗi chương không quá 150 chữ, mã chương mới); chatbot Chíp chỉ nói theo các chặng đã mở.
- Được sửa: `src/lib/friends/**` (trừ những gì J3 cần đọc), `src/app/api/friends/**`, `src/components/group/planet-settings.tsx`, `src/components/group/planet-bits.tsx`, `src/app/universe/**`, `src/app/api/universe/**`, `src/lib/universe/**`, `src/components/universe/**`, `src/app/friends/[id]/story/**`, `src/lib/story/**`, `src/data/story/**`, `src/components/story/**`, phần nội dung Chíp của chatbot, `tests/player/s1-planet.test.ts`, `s2-universe.test.ts`, `s3-story.test.ts`, `j4-*.test.ts`.

## 3. Luật chung cho mọi luồng

1. Chỉ sửa file trong phần "Được sửa" của mình. Cần đụng file khác: ghi lý do trong báo cáo, sửa nhỏ nhất có thể.
2. **Không áp gì lên Supabase.** Cần migration thì đặt tên `20261228…` (J1), `20261229…` (J2), `20261230…` (J3), `20261231…` (J4); mỗi luồng tối đa một migration; chạy `npm run test:db` trên PGlite. PM gộp và áp một lần cuối.
3. Trước khi bàn giao: `npx prisma generate`, `npx tsc --noEmit`, `npm run lint`, `npm run test:player`, `npm run test:db`, `rm -rf .next && npm run build`, `npm run perf:budget`, rồi `npm run test:mobile` trên máy chủ cục bộ. Chụp màn hình điện thoại 390×844 và máy tính 1440×900 (skill `game9k-screen-check`).
4. Commit trên nhánh của luồng, push, không tạo PR, không merge. Không ghi tên model trong commit.
5. Báo cáo cuối: đã làm gì, kết quả từng lệnh kiểm tra, việc còn lại, chỗ cần PM quyết.
