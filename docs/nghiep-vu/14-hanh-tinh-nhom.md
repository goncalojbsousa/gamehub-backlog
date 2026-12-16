# 14 · Hành tinh nhóm (luồng S1)

Lập ngày 16/12/2026. Luồng S1 của [kế hoạch song song v5](../ke-hoach/song-song-v5.md). Nhánh `claude/g9k-s1-hanh-tinh-nhom`.

Màn (ảnh và đặc tả ở [docs/design/v5](../design/v5/README.md)): N2, N3, N4, N6, N7, N8 (đợt A); N11, N5 (đợt B). "Đề xuất (đặc tả)" của từng màn là yêu cầu.

Căn cứ thêm: Doc 10 mục 2.1 (bản đồ XYZ), mục 5 (phần thưởng không may rủi), mục 6 (hành tinh nhóm).

## 1. Tóm tắt

Mỗi nhóm bạn (và nhóm gia đình) là một hành tinh:

- có **toạ độ X Y Z** riêng, ngẫu nhiên, không trùng; từ toạ độ suy ra **cung Con Giáp, Hành, mùa**;
- có **mục tiêu chung tuần**: cả nhóm góp XP sẵn có (không tạo loại điểm mới); đạt mục tiêu thì hành tinh **lên cấp**;
- có **chuỗi nhóm**: ngày nào đủ nửa số người chơi thì chuỗi tăng; mỗi tuần 1 ngày nghỉ tự động;
- chủ nhóm và tối đa 2 phó nhóm chỉnh **bản sắc** (giao diện, lời chào, hiện trên bản đồ); mọi thay đổi ghi vào **nhật ký** cả nhóm xem được.

## 2. Luật nghiệp vụ

### 2.1 Toạ độ (N3, `src/lib/planet/coords.ts`)

| Luật | Cách làm |
|---|---|
| Ngẫu nhiên, nguyên, trong khối −99…99 | `randomInt` của `node:crypto` cho từng trục |
| Không trong tâm bán kính 9 (dành cho Game9K) | Bốc lại khi `x²+y²+z² < 81`; DB còn có ràng buộc `FriendGroup_pos_check` |
| Không trùng | Chỉ mục duy nhất `FriendGroup_pos_key`; đụng (P2002 / 23505) thì bốc lại, tối đa 8 lần, rồi báo lỗi `friends.planet_busy` |
| Không cho gõ toạ độ | API không nhận toạ độ từ người dùng; "Đổi toạ độ" chỉ bốc ngẫu nhiên lần nữa |
| Đổi 1 lần trong 24 giờ đầu | Chỉ chủ nhóm. Mốc 24 giờ tính từ lúc hành tinh ra đời (dòng nhật ký `BORN`); đã đổi thì `posChangedAt` khác NULL và không đổi nữa |
| Nhóm cũ chưa có toạ độ | Cấp khi mở trang nhóm lần đầu (`GET /api/friends/[id]`), ghi dòng `BORN`; 24 giờ đổi toạ độ bắt đầu từ lúc đó |
| Nhóm gia đình | Cũng có toạ độ; `onMap` luôn false (DB có `FriendGroup_onMap_check`), không có nút bật bản đồ |

**Suy ra cung, Hành, mùa** (Doc 10 mục 2.1). Trục +Y là hướng Bắc, +X là hướng Đông:

- **Cung Con Giáp**: góc phương vị trong mặt phẳng XY, đo theo chiều kim đồng hồ từ hướng Bắc, chia 12 phần 30°, phần thứ nhất *căn giữa* hướng Bắc. Theo la bàn truyền thống: Tý ở Bắc, Mão ở Đông, Ngọ ở Nam, Dậu ở Tây. Điểm nằm đúng trên trục Z (x = y = 0) tính là Tý.
- **Hành**: độ cao Z chia 5 tầng đều nhau trên −99…99: Thủy (thấp nhất) → Mộc → Hỏa → Thổ → Kim (cao nhất).
- **Mùa**: khoảng cách tới (0,0,0): dưới 78 là Hạ, dưới 98 là Xuân, dưới 116 là Thu, còn lại là Đông. Mốc chọn để bốn mùa có số điểm gần ngang nhau trong khối (kiểm bằng test).

Ảnh thiết kế N2 ghi ví dụ (12, −4, 7) là "Cung Dần · Hành Mộc · Mùa Xuân"; đó là số minh hoạ, không theo một công thức nào. Code theo luật trên và test giữ luật đó.

**Giao diện mặc định**: hành tinh mới ra đời lấy giao diện **cung Con Giáp** tại toạ độ (12 cảnh, khác nhau rõ nhất). Đổi toạ độ trong 24 giờ đầu mà nhóm chưa tự chọn giao diện thì giao diện đi theo cung mới. Nhóm cũ có `planetTheme` NULL vẫn dùng `groupPlanetTheme()` (themes.ts) cho tới khi tự chọn, để hành tinh quen thuộc không tự đổi màu.

### 2.2 Mục tiêu tuần, XP và cấp (N4, N6, `src/lib/planet/progress.ts`)

- **Tuần** tính từ thứ Hai 00:00 giờ Việt Nam (`vnWeekStart`, như bảng XP đang chạy).
- **Nguồn XP**: sổ `XpLedgerEntry` hiện có (các dòng `xp > 0` của người chơi), không tạo loại điểm mới.
- **Góp**: mỗi thành viên góp tối đa **60 XP mỗi ngày** (ngày giờ Việt Nam) cho mỗi nhóm. XP tính cho **mọi nhóm** người đó ở (tối đa 5 nhóm, luật sẵn có), không bắt chọn.
- Chỉ tính XP từ lúc vào nhóm (`createdAt ≥ joinedAt`), để người mới vào không mang XP đầu tuần sang.
- Thành viên **tạm ẩn** (`sharePaused`) không được tính vào XP, người đã chơi hay chuỗi: nhóm 2 người mà vẫn tính thì tổng nhóm trừ phần mình ra chính là phần của người kia.
- **Mục tiêu tuần** = 250 XP × số thành viên đã chơi tuần trước, **ít nhất 500**. Chốt một lần khi tuần bắt đầu được ghi (dòng `GroupPlanetWeek` đầu tiên của tuần) và không đổi giữa tuần.
- **Lên cấp**: tuần đạt mục tiêu thì hành tinh lên 1 cấp (tối đa 99). Mỗi tuần lên tối đa 1 cấp. Không bao giờ tụt cấp, không mất XP.
- `FriendGroup.planetXp` = **tổng XP cả nhóm đã góp qua mọi tuần** (sau trần 60/ngày) = tổng `GroupPlanetWeek.xp`. `planetLevel` = 1 + số tuần đã đạt mục tiêu. Đây là nghĩa cố định cho luồng S2, S3 (chỉ đọc).
- XP một tuần đã ghi chỉ tăng: thành viên rời nhóm thì phần đã góp vẫn còn (`xp = GREATEST(cũ, mới)`).

**Khi nào tính lại** (`syncPlanet`): mỗi lần mở trang nhóm, menu nhóm, thẻ sau lượt chơi và trang Thử thách. Tính lại tuần này và tuần trước (tuần trước chưa có dòng thì ghi bổ sung, kể cả lên cấp nếu đã đạt). Tuần cũ hơn mà không ai mở nhóm thì không truy lại (nhóm không hoạt động cả 2 tuần thì không có gì để tính). Mỗi lần tính khoá dòng `FriendGroup` (`FOR UPDATE`), nên hai người mở cùng lúc không làm lên cấp hai lần; điều kiện `reachedAt IS NULL` là chốt thứ hai.

### 2.3 Chuỗi nhóm (N8)

- Một ngày **giữ chuỗi** khi số thành viên có chơi trong ngày (có ít nhất 1 dòng XP) ≥ ⌈số người đã chơi tuần trước ÷ 2⌉, và ít nhất 1. Nhóm 2 người cần 1.
- Mỗi tuần (thứ Hai–Chủ nhật) có **1 ngày nghỉ tự động**: ngày đầu tiên trong tuần không đủ người được tính là nghỉ; chuỗi không tăng cũng không đứt. Ngày thứ hai không đủ người trong cùng tuần thì chuỗi đứt.
- **Hôm nay** chưa đủ người thì chưa tính (ngày chưa hết): chuỗi giữ nguyên số của hôm qua.
- Người dưới 18 tuổi chạm giới hạn giờ thì đã chơi trong ngày, nên vẫn được tính "đã chơi"; không ai mất chuỗi vì dừng đúng giờ.
- Tính khi đọc, từ sổ XP 15 tuần gần nhất (chuỗi hiện tối đa 98 ngày, quá thì ghi "98+"). Không lưu bảng riêng.
- Trang Thử thách hiện ai **đã chơi hôm nay** bằng dấu xanh; ai chưa chơi để màu chữ thường, không đỏ, không trách. Thành viên tạm ẩn không hiện trạng thái.
- Câu chữ không doạ mất: không "sắp mất chuỗi", không đếm ngược.

### 2.4 Lên cấp và phần thưởng (N7)

Ba phần thưởng, đều **không mua bán được**, không quảng cáo, không quà vật chất, không may rủi:

1. **Vật trang trí** theo cấp, cố định trong code (`src/lib/friends/planet-rewards.ts`): cấp 2 Cây đa, 3 Nhà sàn, 4 Mặt trăng, 5 Đèn lồng, 6 Cầu vồng, 7 Chuông gió, 8 Đài phun nước, 9 Cây cầu, 10 Vườn hoa, rồi lặp lại theo vòng (bản đẹp hơn: "… lấp lánh"). Hiện thành hàng vật trang trí dưới hành tinh. Ảnh hành tinh 2D có sẵn chưa vẽ được vật trang trí lên mặt cầu; việc vẽ thật trong cảnh 3D để đợt B (ghi ở mục 8).
2. **Chương truyện mới**: luồng S3 mở chương theo `planetLevel`. S1 chỉ báo "Chương mới của nhóm đã mở" và chừa chỗ gắn `<StoryEntry groupId>` (mục 8).
3. **Huy hiệu nhóm**: "Hành tinh {tên} · Cấp {n}", hiện trên menu Nhóm bạn của mỗi thành viên; gắn lên hồ sơ cần PM nối (mục 8).

Ngoài ra lên cấp **mở khoá giao diện** hành tinh (N11): cấp 1 có 3 cảnh của toạ độ (cung, Hành, mùa) và giao diện đang dùng; mỗi cấp mở thêm 2 cảnh trong 22 cảnh nhóm (mùa, Hành, Con Giáp), theo thứ tự cố định; cấp 11 mở hết.

**Màn chúc mừng**: lần đầu mỗi thành viên mở trang nhóm sau khi lên cấp (ghi nhớ trên máy bằng `localStorage`, không cần bảng), trong 14 ngày sau khi lên cấp. Có ghi công cả nhóm ("8 người cùng góp 2.000 XP trong 5 ngày"), ba phần thưởng, nút **Chia sẻ** (Web Share API, máy không có thì chép link; link mở trang Nhóm bạn kèm mã mời đang chạy nếu có, người nhận thấy nhóm và QR như luồng mời sẵn có), nút **Chơi game góp XP** và nút Đóng. Không tự mở game.

### 2.5 Thẻ sau lượt chơi (N6)

- Thẻ kết quả cũ giữ nguyên. Thêm **một dòng** "Góp cho {nhóm}": thanh mục tiêu, "còn {n} XP nữa là hành tinh lên cấp {L}".
- Chọn **nhóm gần lên cấp nhất** (còn ít XP nhất tới mục tiêu, trong các nhóm chưa đạt tuần này). Mọi nhóm đã đạt thì hiện "Hành tinh {nhóm} đã lên cấp tuần này". Không ở nhóm nào hoặc chưa đăng nhập thì không hiện gì.
- Người chơi đã góp đủ 60 XP hôm nay cho nhóm đó thì ghi "Hôm nay bạn đã góp đủ 60 XP cho nhóm. Mai góp tiếp nhé." (không cổ vũ cày).
- Dòng này chỉ tải **sau** lượt (khi thẻ mở), một request nhỏ, không tải gì trong lúc chơi.
- Thẻ kết quả (`src/components/play/result-card.tsx`) không thuộc S1: S1 làm component `GroupContribution` ở `src/components/group/`, PM gắn (mục 8).

### 2.6 Cài đặt hành tinh (N11)

| Mục | Ai sửa | Luật |
|---|---|---|
| Giao diện | Chủ nhóm, phó nhóm | Chỉ trong các cảnh đã mở khoá (mục 2.4) |
| Lời chào | Chủ nhóm, phó nhóm | Tối đa 120 ký tự, một dòng, không link (bỏ `http`, `www.`, chuỗi kiểu tên miền); hiện cho người ghé thăm (S2). Nhóm gia đình không có (không ai ghé được) |
| Hiện trên bản đồ | Chủ nhóm, phó nhóm | Mặc định tắt. Nhóm gia đình không có nút, API trả lỗi |
| Phó nhóm | Chỉ chủ nhóm | Tối đa 2. Chủ nhóm rời nhóm thì quyền chủ trao cho phó nhóm vào sớm nhất, không có phó thì người vào sớm nhất (như cũ) |
| Đổi toạ độ | Chỉ chủ nhóm | 1 lần trong 24 giờ đầu, bốc ngẫu nhiên |
| Tên nhóm (= tên hành tinh) | Chủ nhóm (như cũ) | Đổi tên cũng ghi nhật ký |

**Nhật ký**: mỗi thay đổi ghi một dòng `GroupPlanetLog` (ai, làm gì, lúc nào, giá trị mới). Ai trong nhóm cũng xem được 30 dòng gần nhất. Ghi biệt danh lúc đổi (không ghi tên thật, email). Người rời nhóm thì dòng vẫn còn với biệt danh cũ.

### 2.7 Trang nhóm desktop (N5)

Cùng dữ liệu với điện thoại. Màn ≥ 1024px: hai cột, trái là hành tinh (ảnh HD, nút "Xem 3D" khi máy đủ mạnh, đúng như `PlanetStage`) và vật trang trí; phải là mục tiêu tuần, chuỗi nhóm, Ai đã góp và nút Chơi game góp XP. Mời bạn, cài đặt, rời nhóm ở dưới, trải hết chiều ngang. three.js chỉ tải khi bấm "Xem 3D" (đã có, giữ nguyên). Game gợi ý để góp XP: nút **Chơi game góp XP** đưa tới **Thử thách hôm nay** (`/daily`, một game, +20 XP); hàng "game cả nhóm hay chơi" để đợt sau (cần thống kê theo nhóm, ghi ở mục 9).

## 3. Luồng màn

- **N2 `/friends`, `/family`**: mỗi nhóm là một thẻ: ảnh hành tinh nhỏ (ảnh 600 px, lazy), tên, chip **Cấp n**, toạ độ `X 12 Y −4 Z 7`, dòng "Cung … · Hành … · Mùa …", thanh **Mục tiêu chung tuần** `1.240 / 2.000 XP`. Nhóm chưa có toạ độ: chưa hiện dòng toạ độ (sẽ có khi mở nhóm). Ba thẻ cũ (biệt danh, vào bằng mã mời, tạo nhóm) giữ nguyên; dưới ô tạo nhóm thêm "Nhóm mới được cấp toạ độ ngẫu nhiên."
- **N3 Tạo nhóm**: bấm Tạo nhóm → server tạo nhóm và cấp toạ độ trong cùng giao dịch, ghi `BORN` → chuyển tới trang nhóm với `?born=1` → thẻ "Hành tinh {tên} vừa ra đời tại (x, y, z)" kèm cung/Hành/mùa, nút **Mời bạn** (cuộn tới mã mời + QR), nút **Đổi toạ độ** (chủ nhóm, còn trong 24 giờ). QR mời chứa link `/friends?code=…&at=x,y,z` (toạ độ chỉ để hiện, không dùng để vào).
- **N4 `/friends/[id]`**: tiêu đề tên nhóm, "n người · Cấp L", toạ độ; hành tinh; khối **Mục tiêu tuần** (vòng %, `xp / goal`, "Còn d ngày · đạt thì lên cấp L+1"); **Chuỗi nhóm**; **Ai đã góp tuần này** (thanh theo phần mỗi người so với người góp nhiều nhất, không đánh số thứ hạng); nút lớn **Chơi game góp XP** (`/daily`); chỗ gắn truyện S3; khu gia đình (như cũ); mời bạn; cài đặt hành tinh (chủ/phó); nhật ký; cài đặt của tôi; rời nhóm.
- **N6**: thẻ kết quả → `GroupContribution` gọi `GET /api/friends/contribution`.
- **N7**: trang nhóm → `lastLevelUp` mới hơn mức đã xem trên máy → hộp chúc mừng.
- **N8 `/daily`**: dưới thẻ thử thách, khối **Chuỗi nhóm** cho từng nhóm (chỉ khi đã đăng nhập và có nhóm): tên, "🔥 n ngày", "Hôm nay: 2/3 người cần", danh sách biệt danh với dấu xanh cho người đã chơi, ghi chú "Mỗi tuần có 1 ngày nghỉ tự động" và trạng thái ngày nghỉ tuần này.
- **N11**: trên trang nhóm, khối **Cài đặt hành tinh** chỉ hiện với chủ/phó nhóm; khối **Nhật ký hành tinh** hiện cho mọi thành viên (gập lại mặc định).

## 4. API

Mọi route cần đăng nhập (`friendsRoute`), trả `Cache-Control: private, no-store`, lỗi dạng `{ error, code }`.

| Route | Vào | Ra / tác dụng |
|---|---|---|
| `GET /api/friends` | — | `groups[]` thêm `planet: { level, pos, sign, theme, week: { xp, goal, reached } }` |
| `POST /api/friends` | `{ name, nickname, kind }` | Như cũ, thêm cấp toạ độ + `BORN` |
| `GET /api/friends/[id]` | — | Như cũ, thêm `planet` (mục 5.3), `role` có `DEPUTY`, cấp toạ độ nếu chưa có |
| `PATCH /api/friends/[id]/planet` | một hoặc nhiều trong `{ theme, greeting, onMap }` | Chủ/phó. 403 `friends.forbidden`; theme chưa mở khoá 400 `friends.theme_locked`; onMap ở nhóm gia đình 400 `friends.family_no_map` |
| `POST /api/friends/[id]/planet/move` | — | Chủ nhóm; 409 `friends.move_closed` khi quá 24 giờ hoặc đã đổi |
| `PUT /api/friends/[id]/deputies` | `{ playerId, deputy: boolean }` | Chủ nhóm; 409 `friends.deputies_full` khi đã có 2 |
| `GET /api/friends/[id]/planet/log` | — | 30 dòng nhật ký gần nhất |
| `GET /api/friends/contribution` | — | Nhóm gần lên cấp nhất cho thẻ sau lượt, hoặc `{ group: null }` |
| `GET /api/friends/streaks` | — | Chuỗi nhóm của mọi nhóm của tôi cho `/daily` |

`playerId` chỉ trả cho **chủ nhóm** trong danh sách thành viên ở phần cài đặt (để cử phó nhóm), như khu gia đình đang làm.

## 5. Dữ liệu

### 5.1 Migration `20261220090000_s1_planet_progress` (một migration cho cả tính năng)

1. `FriendGroupMember.role` thêm giá trị `DEPUTY` (thay ràng buộc `FriendGroupMember_role_check`), trigger `friend_group_deputy_cap` chặn nhóm có quá 2 phó nhóm.
2. `FriendGroup.planetGreeting VARCHAR(120)` NULL, không xuống dòng.
3. `GroupPlanetWeek(groupId, weekStart DATE, goal, activePlayers, xp, reachedAt, updatedAt)`, khoá chính `(groupId, weekStart)`, `goal ≥ 500`, `xp ≥ 0`, `weekStart` là thứ Hai.
4. `GroupPlanetLevelUp(groupId, level, weekStart, xp, contributors, days, reachedAt)`, khoá chính `(groupId, level)`, `level 2…99`.
5. `GroupPlanetLog(id, groupId, playerId NULL, nickname, action, detail, createdAt)`, `action` thuộc danh sách cố định, chỉ mục `(groupId, createdAt DESC)`; xoá người chơi thì `playerId` thành NULL, xoá nhóm thì xoá nhật ký.
6. Bật RLS, không policy (chỉ server qua Prisma), như các migration khác.

Test: `tools/db-test/s1_planet_progress.test.sql`.

Không thêm bảng "góp XP theo ngày": XP theo ngày tính thẳng từ `XpLedgerEntry` (đã có chỉ mục `(playerId, createdAt)`), tối đa 50 người × 15 tuần, đủ nhẹ.

### 5.2 Ý nghĩa các cột cho luồng khác (chỉ đọc)

| Cột | Nghĩa |
|---|---|
| `planetLevel` | 1 + số tuần nhóm đạt mục tiêu chung |
| `planetXp` | Tổng XP cả nhóm đã góp mọi tuần (sau trần 60 XP/người/ngày) |
| `posX/Y/Z` | Toạ độ; NULL khi nhóm cũ chưa ai mở trang nhóm |
| `onMap` | Chủ/phó nhóm bạn bè đã bật Hiện trên bản đồ |
| `planetTheme` | Giao diện đã chọn; NULL = `groupPlanetTheme(id)` |
| `planetGreeting` | Lời chào cho người ghé thăm (S2 đọc) |

### 5.3 `planet` trong `GET /api/friends/[id]`

`{ level, xp, pos, sign: { zodiac, element, season }, theme, themeChosen, unlocked[], decorations[], onMap, greeting, born, canMove, moveUntil, week: { start, xp, goal, reached, daysLeft, contributors[] }, streak: { days, keptToday, need, playedToday, restUsed }, lastLevelUp, members[] (chỉ chủ nhóm) }`.

## 6. Quyền và riêng tư

- Chỉ thành viên xem được trang nhóm, nhật ký, chuỗi. Toạ độ không phải chìa khoá: biết toạ độ không vào được nhóm.
- Bảng Ai đã góp, nhật ký, chuỗi chỉ hiện **biệt danh**. Email chỉ hiện trong nhóm gia đình như cũ.
- Thành viên tạm ẩn không hiện XP, không hiện trạng thái chơi, không được tính vào mục tiêu/chuỗi (mục 2.2).
- Nhóm gia đình: không có bật bản đồ, không có lời chào.
- Lời chào là chữ tự do người ngoài đọc được: giới hạn 120 ký tự, bỏ link; báo cáo nội dung xấu thuộc S2 (N10).

## 7. Ca lỗi

| Ca | Xử lý |
|---|---|
| Bốc toạ độ trùng 8 lần liền | 503 `friends.planet_busy`, nhóm vẫn được tạo (toạ độ cấp lại khi mở trang nhóm) |
| Hai người mở nhóm cùng lúc lúc đạt mục tiêu | Khoá dòng nhóm + `reachedAt IS NULL`: chỉ lên 1 cấp |
| Thành viên rời nhóm giữa tuần | XP tuần đã ghi không giảm |
| Cấp 99 | Vẫn ghi tuần đạt, không lên nữa |
| Đổi giao diện chưa mở khoá / tên lạ | 400 `friends.theme_locked` |
| Cử phó nhóm thứ 3 | 409 `friends.deputies_full` (app kiểm, trigger DB chặn lần nữa) |
| Cử chính mình / người ngoài nhóm | 400 `friends.invalid` / 404 |
| Không có mạng ở thẻ sau lượt | Dòng góp XP không hiện, thẻ kết quả vẫn đủ |

## 8. Việc cần PM nối

1. **Thẻ sau lượt chơi (N6)**: trong `src/components/play/result-card.tsx`, ngay sau hàng chip XP/chuỗi (khối `mt-4 flex flex-wrap …`), thêm
   `import { GroupContribution } from '@/src/components/group/group-contribution';` và
   `{props.pinSlug ? <GroupContribution /> : null}` (prop `pinSlug` chỉ có khi đã đăng nhập; component tự ẩn khi không có nhóm). Component tự `import()` nhẹ, không thêm gì vào lúc đang chơi.
2. **Truyện S3 (T1)**: trên trang nhóm `src/app/friends/[id]/group-view.tsx` có chỗ đánh dấu `{/* PM: <StoryEntry groupId={board.id} /> của S3 gắn ở đây */}`, ngay dưới nút Chơi game góp XP, trên khu gia đình. Hộp chúc mừng lên cấp (`src/components/group/level-up.tsx`) có dòng "Chương mới của nhóm đã mở"; nếu S3 có link chương thì thay dòng đó bằng link `/friends/[id]/story`.
3. **Huy hiệu nhóm trên hồ sơ (N7)**: `groupBadges(playerId)` trong `src/lib/friends/planet.ts` trả `[{ groupName, level }]` (chỉ nhóm cấp ≥ 2, chỉ nhóm bạn bè); gắn vào trang hồ sơ khi PM gộp.
4. **S2 (bản đồ, ghé thăm)**: đọc `planetGreeting` cho lời chào. Nếu S2 cũng thêm cột lời chào thì giữ một cột (đề xuất giữ `planetGreeting` của S1 vì N11 là nơi sửa).
5. **S5 (dải nhóm trang chủ N1)**: dùng `GET /api/friends` (đã có `planet.week`, `planet.pos`, `planet.level`) hoặc `listGroups()`.
6. Áp migration `20261220090000_s1_planet_progress` lên Supabase ở đợt cuối (phiên S1 không áp).

## 9. Để sau

- Vẽ vật trang trí thật trên hành tinh 3D (đợt B, cần sửa `src/features/pocket-world`, không thuộc S1).
- Hàng "game cả nhóm hay chơi" trên trang nhóm desktop (cần thống kê theo nhóm).
- Thông báo đẩy khi hành tinh lên cấp (người chơi tự bật, nối với `push_reminders`).
