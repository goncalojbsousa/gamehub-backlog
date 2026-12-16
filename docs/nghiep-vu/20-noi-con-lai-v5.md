# 20 · Nối các phần còn lại của đợt 1 (S7)

Lập ngày 16/12/2026, luồng S7 của kế hoạch `docs/ke-hoach/song-song-v5.md` mục 9. Nhánh `claude/g9k-s7-noi-con-lai`.

Nguồn việc: mục "Việc cần PM nối" của tài liệu 14 (§8.3), 15 (§9.3), 16 (§7.4), 17 (§9.2, §9.4). Luồng này chỉ **đọc** dữ liệu các luồng đợt 1 đã làm; ghi duy nhất là nút tắt hiện hành tinh của ADMIN.

**Không có migration.** Mọi bảng và cột đã có (`ExpertBrief`, `ExpertVerification`, `ExpertSoftLaunchDecision`, `PlanetReport`, `FriendGroup.onMap`, `GroupPlanetLog` với action `MAP_OFF` đã nằm trong ràng buộc CHECK của `20261220090000_s1_planet_progress`).

## 1. Trang studio (`/studio`)

### 1.1 Luồng màn

Trong thẻ của mỗi studio (sau danh sách game, trước khu bản quyền), thêm khối **"Tiến sĩ và thử nghiệm"**, chỉ hiện khi có ít nhất một mục:

1. **Đề bài được mời đọc**: mỗi `ExpertBrief` có `studioId` = studio này và `status = 'LOCKED'`. Hiện: mã (G9-DB-YYYY-NNN), tên, phiên bản `major.minor`, người chơi, máy tối thiểu, động từ chính, vòng chơi (giây + mô tả), điều kiện loại ngay (4 mặc định + thêm), ngưỡng D1/D7, các yêu cầu còn hiệu lực (mã + nội dung, bỏ yêu cầu đã `retiredAt`). Mặc định thu gọn (`<details>`), mở ra đọc. **Chỉ đọc**: không ô nhập, không nút sửa; muốn đổi thì studio liên hệ Game9K (đổi đề bài đi qua quy trình xin đổi của S4).
2. **Quyết định thử nghiệm mềm mới nhất** cho từng game của studio (`CatalogGame.studioId`): dùng `latestSoftLaunchDecision(slug)` (S4). Hiện: tên game, quyết định (Mở rộng / Sửa rồi thử lại / Dừng), ngày, lý do; các chỉ số có số kèm ngưỡng (đạt/chưa đạt).
3. **Ghi chú "Cần sửa"** của phiếu xác nhận: phiếu `ExpertVerification` mới nhất của mỗi game của studio, nếu đang `status = 'CHANGES'` và có `note`. Hiện bản build, ngày, ghi chú. **Không** hiện tên, email hay chuyên ngành của tiến sĩ; không hiện điểm từng mục (điểm là chữ ký chuyên môn nội bộ).

Không có gì để hiện thì không vẽ khối (không có hộp trống).

### 1.2 API và quyền

- Không thêm route. `GET /api/studio` (đã có) trả thêm `expert: { briefs, decisions, changes }` trong mỗi studio, do `studiosOf(userId)` trong `src/lib/studio/server.ts` tính.
- Quyền kiểm ở server: `studiosOf` chỉ đọc studio mà người gọi là `StudioMember`; `requireStudioUser` đã chặn người chưa đăng nhập, bị cấm hoặc dưới 18. Studio `SUSPENDED` vẫn xem được như danh sách game hiện nay (đọc lại lịch sử), nhưng **đề bài chỉ hiện khi studio ACTIVE** (đề bài là lời mời báo giá).
- Giới hạn: tối đa 20 đề bài, 1 quyết định/game, 1 phiếu/game; game của studio tối đa 100.

### 1.3 Dữ liệu trả về (rút gọn)

```ts
expert: {
  briefs: { id, code, title, version, audience, minDevice, verbs, loopSeconds, loopText, kills, d1Pct, d7Pct, lockedAt, requirements: { code, text }[] }[];
  decisions: { gameSlug, gameTitle, decision, reason, decidedAt, rows: { key, value, threshold, pass }[] }[];
  changes: { gameSlug, gameTitle, buildVersion, note, updatedAt }[];
}
```

Không có `authorId`, `createdById`, `decidedById`, `owner` của yêu cầu (ô 40 ký tự có thể là tên người).

### 1.4 Ca lỗi

| Ca | Xử lý |
|---|---|
| Bảng của S4 chưa có trên DB (chưa áp migration) | Bắt lỗi, trả `expert` rỗng; phần còn lại của trang studio vẫn chạy |
| Game không có quyết định / phiếu | Bỏ qua game đó |
| Phiếu mới nhất không phải CHANGES (đã có bản mới, đã xác nhận) | Không hiện ghi chú cũ |

## 2. Tab admin "Báo cáo hành tinh" (`/admin/planets`)

### 2.1 Luồng màn

- Thanh tab admin (`src/components/admin/admin-dashboard.tsx`) thêm **đúng 1 mục link** "Báo cáo hành tinh" ngay cạnh "Chuyên môn" (S4), dẫn sang `/admin/planets`.
- Trang `/admin/planets` (server, `force-dynamic`, không index): chưa đăng nhập → trang đăng nhập; không phải ADMIN → về `/`.
- Danh sách **gom theo hành tinh**, hành tinh có báo cáo mới nhất ở trên, tối đa 100 hành tinh: tên nhóm, toạ độ `(x, y, z)` hoặc "chưa có", cấp, số báo cáo, đếm theo lý do (Tên / Lừa đảo / Người lớn / Khác), lần báo cáo đầu và cuối, trạng thái đang hiện / đã tắt.
- Hành tinh đang `onMap = true`: nút **"Tắt hiện trên bản đồ"** (hỏi xác nhận). Đã tắt: ghi "Đã tắt hiện".
- Không hiện ai báo cáo (`playerId`), không hiện thành viên nhóm.

### 2.2 API

`POST /api/admin/planets` `{ groupId: uuid, action: 'map_off' }`
- Chỉ ADMIN (`requireAdmin`): 401 / 403.
- Trong một giao dịch: khoá dòng `FriendGroup`, nếu đang `onMap` thì đặt `false` và ghi `GroupPlanetLog` (`action = 'MAP_OFF'`, `playerId = NULL`, `nickname = 'Game9K'`, `detail = 'admin: báo cáo'`), ghi nhật ký admin. Đã tắt rồi thì trả `{ ok: true, changed: false }` (bấm hai lần không ghi hai dòng).
- 400 khi sai dữ liệu, 404 khi không có nhóm.
- Nhật ký nhóm hiện "Game9K" là người tắt; thành viên biết vì sao hành tinh biến khỏi bản đồ, nhưng không biết admin nào.

### 2.3 Ca lỗi

| Ca | Xử lý |
|---|---|
| Bảng `PlanetReport` chưa có trên DB | Trang hiện "Chưa đọc được báo cáo" thay vì lỗi 500 |
| Nhóm bị xoá giữa chừng | 404, báo cáo đã xoá theo (cascade) |
| Chủ nhóm bật lại sau khi ADMIN tắt | Được (không có cột khoá). Báo cáo vẫn còn và nhóm hiện lại ở đầu danh sách nếu có báo cáo mới. Khoá cứng cần migration, để sau (§6) |

## 3. Huy hiệu nhóm trên thành tích và hồ sơ

### 3.1 `/gamification` (trang riêng của người chơi)

- Trang vẫn dựng sẵn (tĩnh). Khối **"Huy hiệu nhóm"** tải trong trình duyệt khi đã đăng nhập, từ `GET /gamification/group-badges` (route nằm trong `src/app/gamification/`, `private, no-store`).
- Nội dung: `groupBadges(playerId)` (S1: nhóm bạn bè cấp ≥ 2, kèm tên nhóm, vì đây là trang của chính người chơi) và `storyBadges(playerId)` (S3, vd `tet2027_group` → khoá `story.tet.badge`). Huy hiệu truyện không có khoá dịch thì bỏ qua.
- Chưa đăng nhập, lỗi, hoặc không có huy hiệu: không vẽ khối.

### 3.2 Hồ sơ công khai `/user/[username]`

- Chỉ khi `isProfilePublic = true` (hồ sơ riêng tư dù chủ nhân hay admin xem cũng không hiện thêm phần này; tài khoản dưới 18 luôn riêng tư).
- Hiện **cấp hành tinh, không hiện tên nhóm**: "Hành tinh nhóm cấp N". Lý do: tên nhóm bạn bè do người chơi đặt, có thể chứa tên trường, tên thật; hồ sơ công khai ai cũng xem. Nhóm gia đình đã bị loại từ `groupBadges`. Huy hiệu Tết hiện tên huy hiệu (không lộ nhóm).
- Đọc ở server cùng lúc với các số liệu khác; lỗi thì bỏ qua (không làm hỏng trang).

### 3.3 Người chơi nào

Tài khoản → `primaryPlayerOf(userId)` (chỉ đọc, không tạo Player mới).

## 4. Trang `/parents`

- `page.tsx` đọc `expertVerifiedSlugs()` (S4, cache 10 phút, lỗi → `[]`), trang tái tạo mỗi 10 phút (`revalidate = 600`), vẫn là trang tĩnh.
- Số game đã xác nhận **dưới 10**: giữ nguyên câu hiện có ("Chúng tôi chưa chơi hết từng game."), không nói gì thêm.
- **Từ 10 trở lên**: thay câu đó bằng "{n} game đã được tiến sĩ chuyên môn chơi thử và ký xác nhận; các game còn lại chúng tôi chưa chơi hết." Không làm tròn lên, không "hàng trăm".

## 5. Khoá dịch (12 ngôn ngữ, dưới dòng `// ── S7 Nối còn lại … ──`)

- `s7.badges.title` — "Huy hiệu nhóm"
- `s7.badges.planet` — "{name} · Hành tinh cấp {level}"
- `s7.badges.planetPublic` — "Hành tinh nhóm cấp {level}"
- `s7.admin.planetsTab` — "Báo cáo hành tinh"

Chữ của trang studio nằm trong `src/app/studio/copy.ts` (tiếng Việt và tiếng Anh, như phần còn lại của cổng studio). Trang admin chỉ tiếng Việt như trang "Chuyên môn".

## 6. Để sau

- Khoá cứng "ADMIN đã tắt" để chủ nhóm không bật lại được (cần cột mới, migration riêng).
- Đánh dấu báo cáo "đã xem" / xoá báo cáo sau khi xử lý.
- Studio xem cả lịch sử quyết định (hiện chỉ quyết định mới nhất, đúng phạm vi giao).

## 7. Việc cần PM nối

1. Áp dụng không cần migration; không có SQL chờ.
2. Nếu muốn test điện thoại chạy `/admin/planets` hoặc `/gamification` có huy hiệu: thêm vào `PAGES` của `tests/mobile/helpers.mjs` (file chung, S7 không sửa).
3. `tools/perf/budget.mjs`: đã thêm `/studio` (230 kB), `/gamification` (210 kB), `/(legal)/parents` (210 kB). `/admin/planets` không vào ngân sách (trang nội bộ, 184 kB).
4. Nhật ký admin ghi action `PLANET_MAP_OFF` (chuỗi tự do của `AdminLog`); nếu muốn thêm vào hằng `AdminActions` trong `src/utils/adminLogger.ts` (file chung) thì PM thêm khi gộp.
5. Studio chỉ đọc đề bài, quyết định và ghi chú khi migration `20261223090000_expert_verification` (S4) đã áp; trước đó khối "Tiến sĩ và thử nghiệm" tự ẩn. Báo cáo hành tinh cần `20261221090000_universe_hearts` (S2); trước đó trang admin hiện "Chưa đọc được báo cáo".

## 8. Kiểm tra (16/12/2026)

- `npx prisma generate`, `npx tsc --noEmit`, `npm run lint`: sạch.
- `npm run test:db`: 58 migration, 29 file test pass (S7 không có migration).
- `npm run test:player`: 256 pass, gồm `tests/player/s7-noi-con-lai.test.ts` (10 test: đề bài chỉ LOCKED, bỏ yêu cầu đã thôi, không trường nào chỉ người; chỉ số thử nghiệm mềm; ghi chú chỉ của phiếu mới nhất đang CHANGES; gom báo cáo theo hành tinh, không lộ người báo cáo; tắt hiện chỉ ADMIN, khoá dòng, ghi MAP_OFF một lần bằng "Game9K"; đúng 1 link tab cạnh "Chuyên môn"; huy hiệu: tên nhóm chỉ ở trang riêng, hồ sơ công khai chỉ cấp; /parents giữ câu cũ dưới 10; khoá dịch 12 ngôn ngữ dưới dòng S7).
- `npm run build`: thành công; lỗi DATABASE_URL trong log là bình thường. `/parents` vẫn tĩnh (ISR 10 phút), `/gamification` vẫn tĩnh.
- `npm run perf:budget`: mọi trang đạt; `/studio` 217,2 kB, `/gamification` 189,5 kB, `/parents` 189,5 kB.
- `npm run test:mobile`: 63 pass.
- Chụp màn hình (Playwright, phiên đăng nhập và API giả bằng `page.route`), điện thoại 390×844 và desktop 1280×900: `/studio` (khối tiến sĩ: ghi chú cần sửa, quyết định Sửa rồi thử lại kèm chỉ số, đề bài mở ra đọc), `/gamification` (huy hiệu Tết + 2 hành tinh có tên), `/parents`, `/admin/planets` và huy hiệu chế độ công khai (qua trang xem thử tạm, đã xoá, vì trang thật cần phiên ADMIN ở server). Có `<h1>`, không kéo ngang, không lỗi JavaScript. Hồ sơ `/user/[username]` cần database nên không mở được ở máy chạy thử; phần huy hiệu dùng cùng component đã chụp.
