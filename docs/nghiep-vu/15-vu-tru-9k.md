# 15 · Vũ trụ 9K: bản đồ, ghé thăm, thả tim, Hành tinh tuần (S2)

Luồng S2 của [kế hoạch song song v5](../ke-hoach/song-song-v5.md). Màn N9 và N10 trong [thiết kế v5](../design/v5/README.md).
Nhánh `claude/g9k-s2-vu-tru-9k`, migration `20261221090000_universe_hearts`.

## 1. Phạm vi

| Màn | Đường dẫn | Ai dùng |
|---|---|---|
| N9 Bản đồ 9K | `/universe` | Người đã đăng nhập |
| N10 Ghé thăm hành tinh | `/universe/[groupId]` | Người đã đăng nhập |

Đường dẫn khác với bản thiết kế (`/friends/ban-do`, `/friends/ban-do/[toạ độ]`) vì `src/app/friends/**` thuộc S1; PM giao route mới `/universe`. Trang ghé thăm dùng id nhóm chứ không dùng toạ độ: toạ độ có thể đổi một lần trong 24 giờ đầu, id thì không. Id nhóm không mở được nhóm: muốn vào nhóm vẫn phải có mã mời.

Không thuộc S2: nút bật "Hiện trên bản đồ" và lời chào của nhóm (N11, S1); cấp, XP, toạ độ (S1 ghi, S2 chỉ đọc); mục tiêu chung cả vũ trụ để mở Khúc truyện (S3, xem mục 8).

## 2. Luật

1. **Ai hiện trên bản đồ:** chỉ nhóm `kind = 'FRIENDS'`, `onMap = true` và đã có toạ độ. Nhóm gia đình không bao giờ hiện (CHECK có sẵn trong DB cấm `onMap` cho nhóm gia đình; lib lọc thêm `kind`).
2. **Hiện gì:** tên hành tinh (= tên nhóm), toạ độ, cấp, theme, số thành viên, số tim tuần này. Không hiện biệt danh, email, tên thật, ai là chủ nhóm. Số thành viên dưới 5 hiện là "dưới 5" để nhóm rất nhỏ không bị đoán ra.
3. **Chỉ xem:** trang ghé thăm không có nút tham gia, không hiện mã mời. Biết id hay toạ độ không vào được nhóm.
4. **Tim:**
   - Mỗi người 3 tim mỗi tuần (tuần theo giờ Việt Nam, từ 00:00 thứ Hai).
   - Mỗi hành tinh nhận tối đa 1 tim từ một người mỗi tuần.
   - Không thả tim cho nhóm mình đang ở.
   - Chỉ thả cho hành tinh đang hiện trên bản đồ.
   - Tim không rút lại được (bấm nhầm cũng chỉ mất 1 tim của tuần đó; tuần sau có lại 3 tim).
   - Tim không quy ra tiền, quà hay XP. Nó chỉ là lời khen.
5. **Hành tinh tuần:** 3 hành tinh nhiều tim nhất tuần trước (ít nhất 1 tim). Bằng tim thì hành tinh đạt số tim đó sớm hơn đứng trước. Một hành tinh lên Hành tinh tuần tối đa 1 lần mỗi quý (quý dương lịch của tuần được chọn); hành tinh đã lên trong quý thì nhường chỗ cho hành tinh kế tiếp. Hành tinh đã tắt hiện trên bản đồ thì không được chọn.
6. **Báo cáo:** một nút kín đáo cuối trang ghé thăm, chọn 1 trong 4 lý do có sẵn (tên phản cảm, lừa đảo/quảng cáo, nội dung người lớn, khác). Mỗi người báo một hành tinh một lần. Không có ô chữ tự do.
7. **Không dark pattern:** không đếm ngược, không nhắc "sắp mất tim", không xếp hạng người thả tim. Hết tim thì nút ghi "Tuần sau có lại 3 tim".

## 3. Luồng màn

### N9 `/universe`

1. Chưa đăng nhập: thẻ mời đăng nhập + lối về chơi game.
2. Bốn tab xếp: **Gần nhóm tôi** (mặc định nếu tôi có nhóm có toạ độ), **Mới tạo**, **Đang lên cấp** (cấp rồi XP), **Nhiều tim** (tim tuần này).
3. Bản đồ SVG nhìn từ trên xuống: trục X ngang, Y dọc; Z thành kích thước và độ mờ của chấm (gần người xem = to, rõ). Tâm là hành tinh Game9K (Trạm 9K), có vòng bán kính 9, 33, 66, 99. Chấm có màu theo nhóm theme (mùa, ngũ hành, con giáp). Nhóm của tôi có viền vàng.
4. Bấm chấm (hoặc một dòng trong danh sách) mở thẻ: ảnh hành tinh, toạ độ, cấp, số người, tim tuần này, nút **Ghé thăm** và **Thả tim**.
5. Bên dưới (điện thoại) hoặc bên phải (desktop): **Hành tinh tuần** và danh sách các hành tinh của trang (ảnh nhỏ, lazy).
6. Mỗi lần tải tối đa 60 hành tinh; nút "Xem thêm" tải trang kế.
7. Bản đồ trống: dòng "Chưa có hành tinh nào bật hiện trên bản đồ" + lối về nhóm của tôi và lối chơi game.

### N10 `/universe/[groupId]`

1. Nút quay về Bản đồ 9K.
2. `PlanetStage` (ảnh HD, nút Xem 3D khi máy đủ sức), tên hành tinh, toạ độ X/Y/Z, cấp, dân (số thành viên), tên theme.
3. Nút **Thả tim · còn N**. Đã thả: "Đã thả tim tuần này". Nhóm của mình: "Đây là hành tinh của bạn" (không có nút).
4. **Game nhóm này hay chơi:** tối đa 3 game mà ít nhất 2 thành viên (không tạm dừng chia sẻ) đã chơi trong 28 ngày qua, xếp theo số người chơi rồi số lượt. Thẻ game dẫn tới `/play/<slug>`. Không hiện ai chơi.
5. **Báo cáo hành tinh này** cuối trang.
6. Hành tinh không có, đã tắt hiện, hoặc là nhóm gia đình: "Hành tinh này không mở cho khách" + lối về bản đồ. Không phân biệt ba trường hợp (không để lộ nhóm có tồn tại hay không).

## 4. API

Tất cả cần đăng nhập (401 `universe.sign_in`), trả `Cache-Control: private, no-store`. Người thả tim là player chính của tài khoản (`ensurePrimaryPlayer`), giống Nhóm bạn.

| Phương thức | Đường dẫn | Vào | Ra |
|---|---|---|---|
| GET | `/api/universe?sort=near\|new\|level\|hearts&page=1` | | `{ planets[], total, page, pageSize, sort, me: { hearts: {left, given[]}, groups[] }, week: PlanetOfWeek[] }` |
| GET | `/api/universe/[groupId]` | | `{ planet, games[], hearts: {left, given}, mine, reported }` hoặc 404 `universe.not_found` |
| POST | `/api/universe/hearts` | `{ groupId }` | `{ left, hearts }` (tim còn lại của tôi, tim tuần này của hành tinh) |
| POST | `/api/universe/[groupId]/report` | `{ reason }` | `{ ok: true }` |

Mã lỗi thả tim: `universe.heart_limit` (409, hết 3 tim), `universe.heart_twice` (409, đã thả hành tinh này tuần này), `universe.heart_own` (403, nhóm của mình), `universe.not_found` (404, không có / không hiện trên bản đồ). Báo cáo lần hai trả 200 (không báo lỗi, không lộ gì).

`planet` gồm: `id, name, theme, level, x, y, z, members` (số, hoặc `null` khi dưới 5), `hearts` (tuần này), `mine`.

## 5. Dữ liệu (migration `20261221090000_universe_hearts`)

```
PlanetHeart  (playerId, weekStart DATE, groupId)  PK cả ba
  playerId → Player (cascade), groupId → FriendGroup (cascade)
  weekStart: thứ Hai (giờ VN), CHECK isodow = 1
  Trigger trước INSERT: khoá dòng Player; > 3 tim trong tuần → 'planet_heart.limit';
    là thành viên nhóm → 'planet_heart.own'; nhóm không FRIENDS/onMap/có toạ độ → 'planet_heart.hidden'
  Index (weekStart, groupId) cho đếm tim

PlanetOfWeek (weekStart DATE, rank 1..3) PK; groupId → FriendGroup (cascade); hearts > 0
  UNIQUE (weekStart, groupId); UNIQUE (groupId, quý của weekStart): 1 lần mỗi quý

PlanetReport (groupId, playerId) PK; reason IN ('NAME','SCAM','ADULT','OTHER'); createdAt

app_private.pick_planets_of_week(p_week date) → số hành tinh chọn
  Khoá advisory theo tuần; tuần đã có dòng thì không làm gì; đếm tim của tuần p_week - 7,
  bỏ hành tinh đã lên trong quý của p_week, bỏ hành tinh đã tắt hiện; lấy 3.
```

Cả ba bảng bật RLS, không policy, không cấp quyền cho `anon/authenticated`; hàm nằm trong `app_private` (giống các migration trước). Model Prisma không khai báo quan hệ ngược sang `Player`/`FriendGroup` để không sửa model của luồng khác; khoá ngoại chỉ có trong SQL.

Hành tinh tuần được chọn "lười": lần đầu có người mở bản đồ trong tuần, server gọi `pick_planets_of_week(thứ Hai tuần này)`. Không cần cron. Hai người mở cùng lúc thì khoá advisory giữ cho chỉ một người chọn.

## 6. Quyền và riêng tư

- Chỉ đọc các cột hành tinh trên `FriendGroup`; S2 không ghi `planetLevel`, `planetXp`, `planetTheme`, `posX/Y/Z`, `onMap`.
- Không trả biệt danh, email, id người chơi nào ra trình duyệt. "Game hay chơi" chỉ tính game có ≥ 2 người chơi, bỏ thành viên đang tạm dừng chia sẻ.
- Danh sách người đã thả tim không bao giờ hiện, kể cả cho chính nhóm được thả.

## 7. Ca lỗi

| Ca | Xử lý |
|---|---|
| Bấm Thả tim hai lần nhanh | PK chặn dòng thứ hai → `heart_twice`; giao diện khoá nút khi đang gửi |
| Hai tab thả tim cùng lúc cho 2 hành tinh khi còn 1 tim | Trigger khoá dòng Player → tab sau nhận `heart_limit` |
| Nhóm tắt hiện trên bản đồ giữa tuần | Không nhận thêm tim; tim cũ giữ; không được chọn Hành tinh tuần |
| Nhóm bị xoá | Tim, Hành tinh tuần, báo cáo của nhóm bị xoá theo (cascade) |
| Tuần trước không ai thả tim | Không có Hành tinh tuần; khu này ẩn |
| Bảng mới chưa áp lên Supabase | API trả danh sách trống / 503, trang hiện "Bản đồ đang được sửa" + lối chơi game |
| Ảnh hành tinh lỗi | Nền tối + chấm màu, chữ vẫn đọc được |

## 8. Lựa chọn khi đặc tả chưa rõ (không hỏi lại, ghi lý do)

- **"1 tim từ một người"** hiểu là mỗi tuần (tuần sau thả lại được), vì tim là quota tuần.
- **Quý** của Hành tinh tuần là quý dương lịch chứa thứ Hai của tuần được chọn.
- **Chấm trên bản đồ** dùng màu thay cho ảnh: 60 ảnh 600px (~18 kB mỗi ảnh) là ~1 MB trên điện thoại. Ảnh `planetImage()` dùng ở thẻ đang chọn, danh sách và Hành tinh tuần (lazy).
- **Số thành viên** dưới 5 làm tròn thành "dưới 5".
- **Lời chào** (N10 mục 1) chưa có cột: S1 thêm ở N11. Khi có, PM nối vào trang ghé thăm (mục 9).
- **Mục tiêu chung cả vũ trụ** (N9 mục 3) gắn với Khúc truyện của S3; S2 không làm để không đoán luật của S3.

## 9. Việc cần PM nối

1. Link tới `/universe` ("Bản đồ 9K") trong menu Nhóm bạn (`src/app/friends/friends-view.tsx`) và trên trang nhóm (`src/app/friends/[id]/group-view.tsx`), cạnh `PlanetStage`. Chỉ nhóm bạn bè, không cho nhóm gia đình.
2. Khi S1 thêm cột lời chào (N11), hiện nó trên trang ghé thăm: trả thêm trường `greeting` trong `src/lib/universe/server.ts` (`visitPlanet`) và in dưới tên hành tinh trong `src/app/universe/[groupId]/visit-view.tsx`.
3. Xem báo cáo hành tinh (`PlanetReport`) trong trang admin: chưa có tab; cần một tab nhỏ hoặc truy vấn tay.
4. Thêm `/universe` vào `PAGES` của `tests/mobile/helpers.mjs` nếu PM muốn test điện thoại chạy cả trang này (file dùng chung, S2 không sửa).
5. Áp migration `20261221090000_universe_hearts` lên Supabase ở đợt cuối.

## 10. Kiểm tra đã chạy (16/12/2026)

- `npm run test:db`: 25 file pass, gồm `tools/db-test/s2_universe_hearts.test.sql` (3 tim/tuần, 1 tim/hành tinh/người/tuần, không tự thả cho nhóm mình, chỉ hành tinh trên bản đồ, không nhóm gia đình, Hành tinh tuần top 3 + bằng tim thì ai đạt trước đứng trước, 1 lần mỗi quý, hành tinh tắt hiện không được chọn, báo cáo 1 lần, xoá nhóm thì xoá theo, RLS bật không policy).
- `npm run test:player`: 197 pass, gồm `tests/player/s2-universe.test.ts` (tuần giờ VN, chiếu toạ độ, làm tròn số người, mã lỗi, không trả biệt danh/email, không ghi cột hành tinh, không three.js trên bản đồ, đủ khoá dịch 12 ngôn ngữ).
- `npm run perf:budget`: `/universe` 185,5 kB, `/universe/[groupId]` 185,9 kB (ngân sách 210 kB).
- `npm run test:mobile`: 60 pass. Hai trang mới chưa nằm trong `PAGES` (file chung); đã tự kiểm bằng Playwright với dữ liệu giả: điện thoại 390×844 và desktop 1280×900, có `<h1>`, không kéo ngang, không vùng bấm dưới 24 px, không lỗi JavaScript.
