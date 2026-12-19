# 16. Mạch truyện (S3): chương truyện theo cấp hành tinh và mục tiêu Tết của nhóm

Lập 16/12/2026, luồng S3, nhánh `claude/g9k-s3-mach-truyen`. Màn T1, T2 của thiết kế v5 ([README](../design/v5/README.md)). Căn cứ: Doc 10 (cốt truyện 9K), Doc 11 (mạch truyện mở, văn hoá do người chơi tạo), kế hoạch [song-song-v5](../ke-hoach/song-song-v5.md).

## 1. Phạm vi

| Có trong đợt này | Để sau |
|---|---|
| T1: 7 chương ngắn của Vòng 1, mở theo `FriendGroup.planetLevel` (cấp 1 → chương 1 … cấp 7 → chương 7) | Khúc chung của cả vũ trụ (T1 điểm 2): cần mục tiêu vũ trụ của S2 (N9) |
| Đọc chương, đánh dấu đã đọc, nút chơi game của thử thách hôm nay | Giọng đọc tiếng Việt thu sẵn (đề xuất T1: đợt B chỉ chữ) |
| `<StoryEntry groupId>` cho trang nhóm, `<StoryLanterns groupId>` phủ lên ảnh hành tinh | Vật trang trí hành tinh theo chương (Doc 10 mục 5), cần N11 của S1 |
| T2: mục tiêu Tết của nhóm (9/14 ngày, ít nhất một nửa nhóm chơi game của ngày), đèn lồng + huy hiệu nhóm Tết 2027 | Bản dịch toàn văn chương sang 11 ngôn ngữ khác |
| `<TetGroupGoals>` cho trang `/events/lunar-new-year-2027` | |

Nguyên tắc nội dung (Doc 11 mục 4, 5.4 "Kinh điển"):

- Không ai chết, không bạo lực; Màn Sương Quên là sự chán, không phải một người hay một phe.
- Không tôn giáo, không tín ngưỡng, không nhân vật thuộc quốc gia hay tôn giáo có thật; không cúng, không thần linh. Tết chỉ hiện qua đèn lồng, hoa, bánh, gặp nhau.
- Văn hoá của mỗi hành tinh do chính nhóm tạo ra; truyện chỉ gợi ý, không áp đặt.
- Không lớp học tập bên ngoài: chương chỉ dẫn về game.
- Không tiền, không lì xì, không quay thưởng, không hộp quà ngẫu nhiên, không vật phẩm mua bán.
- Chíp không bao giờ trách người chơi vì đã nghỉ; đọc là tuỳ chọn.

## 2. Luồng màn

### T1 · Chương truyện

```
Trang nhóm /friends/[id] (hoặc /family/[id])
  └─ <StoryEntry groupId>  thẻ nhỏ: "Chương 3 · Ngọn đèn đầu tiên" [Mới] · tiến độ Tết khi đang diễn ra
        ├─ bấm thẻ → /friends/[id]/story/[chương mới nhất]
        └─ "Mọi chương" → /friends/[id]/story
/friends/[id]/story            danh sách chương: đã mở (đã đọc / mới), chưa mở (mở ở cấp N); thẻ mục tiêu Tết của nhóm
/friends/[id]/story/[chapter]  tấm đọc: Khúc · Chương, Chíp kể 3–5 câu, câu kết, [Chơi game hôm nay], [Để sau]
```

- Chương `n` mở khi `planetLevel >= n` (chương 1 là lời mở đầu, nhóm nào cũng có). S1 tính cấp; S3 chỉ đọc cột này.
- Đọc dưới 1 phút: mỗi chương tối đa khoảng 120 chữ (test kiểm tra).
- `{group}` trong lời Chíp được thay bằng tên nhóm. Tên nhóm chỉ hiện cho thành viên, như trang nhóm.
- Cuối chương luôn có một game: game của thử thách hôm nay (`DailyChallenge` của ngày, chỉ đọc). Ngày chưa có thử thách thì nút dẫn tới `/daily` (trang đó tự chọn game).
- "Để sau" quay về trang nhóm. Không đọc không mất gì, không có đếm ngược, không nhắc nhở.
- Ngôn ngữ khác tiếng Việt: tiêu đề và tóm tắt tiếng Anh, kèm dòng "Truyện hiện chỉ có bằng tiếng Việt" và lời kể tiếng Việt (khoá giao diện đủ 12 ngôn ngữ).
- Mở chương đã khoá bằng đường dẫn: hiện "Mở ở cấp N", không lộ nội dung.

### T2 · Mục tiêu Tết của nhóm

```
/events/lunar-new-year-2027  (PM gắn <TetGroupGoals/> dưới khung sự kiện)
  ├─ đã đăng nhập, có nhóm: mỗi nhóm một thẻ "Mục tiêu Tết của <nhóm>  5 / 9 ngày", lưới 14 ô, câu thưởng
  └─ chưa đăng nhập hoặc chưa có nhóm: một dòng "Vẫn chơi sự kiện và nhận huy hiệu cá nhân như bình thường"
/friends/[id]/story            thẻ mục tiêu Tết của chính nhóm đó
<StoryEntry>                   dòng tiến độ "Tết: 5/9 ngày" khi sự kiện đang diễn ra
<StoryLanterns>                3 đèn lồng đỏ lắc nhẹ trên ảnh hành tinh khi nhóm đã đạt, tới hết tháng Giêng
```

Luật (đặc tả T2):

- Cửa sổ: ngày bắt đầu/kết thúc của sự kiện Tết đã có, `TET_2027` trong `src/lib/events/seasonal.ts` (30/01–12/02/2027, giờ Việt Nam), game của từng ngày là dòng `DailyChallenge` (migration `20261216170000_tet_2027_challenges`).
- Một ngày **đủ người** khi số thành viên đã chơi game của ngày ≥ một nửa số thành viên của ngày đó (`2 × chơi ≥ thành viên`, nhóm 1 người cần 1 người).
  - "Đã chơi game của ngày": có `PlayerGameDay` của ngày đó cho đúng game thử thách với `rounds > 0` hoặc `playMs > 0`, hoặc `PlayerDay.challengeDoneAt` của ngày đó khác rỗng.
  - "Thành viên của ngày": thành viên hiện tại đã vào nhóm trước khi ngày đó hết (`joinedAt` < 0 giờ ngày hôm sau, giờ Việt Nam). Người vào nhóm muộn không kéo tụt các ngày đã qua.
- **Đạt** khi có ít nhất 9 ngày đủ người trong 14 ngày.
- Ngày đã đủ người thì giữ nguyên (người rời nhóm sau đó không làm mất ngày). Phần thưởng đã nhận không bao giờ bị lấy lại.
- Thưởng khi đạt: hành tinh treo đèn lồng tới hết tháng Giêng Đinh Mùi (`2027-03-07`) và mọi thành viên lúc đạt nhận huy hiệu **Tết 2027 của nhóm** (khác huy hiệu cá nhân `tet2027` của sự kiện). Không thưởng vật chất, không điểm đổi được.
- Người không ở nhóm nào vẫn chơi sự kiện như bình thường (không đổi trang sự kiện).

Riêng tư: lưới chỉ hiện ngày đủ / chưa đủ, không hiện ai đã chơi, không hiện số người. Thành viên đã "tạm dừng chia sẻ" (C3) vẫn được tính để giúp nhóm, nhưng vì không có số người và tên trên giao diện nên không ai suy ra được người đó đã chơi hay chưa.

## 3. Dữ liệu (một migration S3)

Migration `prisma/migrations/20261222090000_story/migration.sql`, test `tools/db-test/story.test.sql`. Bật RLS, không policy (chỉ server qua Prisma). Model ở cuối `prisma/schema.prisma`, dưới dòng đánh dấu S3.

| Bảng | Khoá | Cột | Ghi chú |
|---|---|---|---|
| `StoryChapterRead` | (`playerId`, `groupId`, `chapter`) | `readAt` | Đánh dấu "đã đọc" để thẻ hiện "Mới". `chapter` 1–99. Xoá theo nhóm và người chơi |
| `StoryFestivalDay` | (`groupId`, `festival`, `day`) | `players`, `members`, `met`, `updatedAt` | Tiến độ từng ngày; `players ≤ members`, `met` chỉ đổi từ sai sang đúng |
| `StoryFestivalReward` | (`groupId`, `festival`) | `metDays`, `earnedAt`, `lanternUntil` | Nhóm đạt mục tiêu; còn đèn lồng khi hôm nay ≤ `lanternUntil` |
| `StoryBadge` | (`playerId`, `badge`) | `groupId` (nhóm đã giúp nhận, rỗng nếu nhóm bị xoá), `earnedAt` | Huy hiệu ở lại với người chơi kể cả khi rời nhóm. `badge` dạng `^[a-z0-9_]{2,32}$`, hiện có `tet2027_group` |

`festival` là slug sự kiện (`lunar-new-year-2027`). `met` không được quay về sai: trigger `story_festival_day_keep_met` giữ đúng khi cập nhật.

Nội dung chương không ở database: `src/data/story/chapters.ts` (Doc 11 mục 5.4: thêm Khúc mới không cần đổi database).

## 4. Mã nguồn

| File | Vai |
|---|---|
| `src/data/story/chapters.ts` | 7 chương Vòng 1: số, cấp mở, tiêu đề vi/en, tóm tắt en, lời Chíp (vi), câu kết |
| `src/lib/story/chapters.ts` | Luật thuần: chương mở, chương mới nhất, chương kế, thay `{group}`, kiểm số chữ |
| `src/lib/story/festival.ts` | Luật thuần T2: ngày đủ người, đếm ngày, lưới 14 ô, còn đèn lồng không |
| `src/lib/story/http.ts` | Bọc route: đăng nhập, người chơi chính, mã lỗi |
| `src/lib/story/server.ts` | Đọc/ghi (server): kiểm thành viên, tóm tắt nhóm, đọc chương, làm mới tiến độ Tết, trao thưởng, huy hiệu của người chơi |
| `src/app/api/story/[groupId]/route.ts` | `GET` tóm tắt nhóm |
| `src/app/api/story/[groupId]/chapters/[chapter]/route.ts` | `GET` một chương (đánh dấu đã đọc nếu đã mở) |
| `src/app/api/story/lunar-new-year/route.ts` | `GET` mục tiêu Tết của mọi nhóm của tôi |
| `src/app/friends/[id]/story/**` | Hai trang T1 |
| `src/components/story/**` | `StoryEntry`, `StoryLanterns`, `TetGroupGoals`, `TetGoalCard`, `ChipAvatar`, hook tải dữ liệu `use-story.ts` |

### API

Mọi route cần đăng nhập (người chơi chính của tài khoản), trả `Cache-Control: private, no-store`.

| Route | Trả về | Lỗi |
|---|---|---|
| `GET /api/story/[groupId]` | `{ groupId, name, kind, level, chapters: [{ n, level, unlocked, read, title, titleEn }], latest, unread, nextLevel, tet: TetGoalView \| null, lanterns }` | 401 chưa đăng nhập, 400 id sai, 404 không phải thành viên / không có nhóm |
| `GET /api/story/[groupId]/chapters/[n]` | `{ groupId, name, kind, level, chapter: {…, lines, closing} \| null (khi khoá), unlocked, unlockLevel, prev, next, todayGame: { id, title } \| null }` | như trên; 404 `story.no_chapter` khi số chương không có |
| `GET /api/story/lunar-new-year` | `{ event: { slug, start, end }, groups: [{ groupId, name, view: TetGoalView }] }` | 401 |

`TetGoalView = { phase: 'upcoming'|'live'|'ended', goal: 9, metDays, days: [{ day, n, state: 'met'|'missed'|'today'|'future' }], todayMet, reached, lanternUntil }`.

Tiến độ Tết được làm mới khi một thành viên mở bất kỳ màn nào có nó (tối đa 14 ngày × số thành viên, vài truy vấn). Chỉ tính lại các ngày chưa đủ người. Ghi bằng `INSERT … ON CONFLICT`, nên nhiều thành viên mở cùng lúc vẫn đúng; thưởng và huy hiệu `ON CONFLICT DO NOTHING`.

## 5. Quyền

- Chỉ thành viên nhóm đọc được chương, tiến độ và tên nhóm. Không phải thành viên: 404 (không phân biệt nhóm không tồn tại hay không được xem).
- Nhóm gia đình (FAMILY, có trẻ em) dùng như nhóm bạn; không có gì công khai.
- Không hiện email, tên thật hay danh sách ai đã chơi.

## 6. Ca lỗi

| Ca | Xử lý |
|---|---|
| Chưa đăng nhập | Trang hiện nút đăng nhập quay lại đúng địa chỉ; `<StoryEntry>` không hiện gì |
| Không phải thành viên / nhóm đã xoá | "Bạn không ở nhóm này"; thẻ không hiện |
| Số chương lạ (`/story/abc`, `/story/99`) | "Không có chương này" + về danh sách |
| Chương chưa mở | Hiện tiêu đề, "Mở ở cấp N", không lộ lời kể, không ghi đã đọc |
| Hôm nay chưa có `DailyChallenge` | Nút "Chơi game hôm nay" dẫn tới `/daily` |
| Ngày Tết thiếu dòng `DailyChallenge` (admin xoá) | Chỉ `PlayerDay.challengeDoneAt` được tính cho ngày đó |
| Cấp hành tinh giảm (nếu S1 đổi luật) | Chương đã mở theo cấp hiện tại; dấu đã đọc giữ nguyên |
| Lỗi mạng ở thẻ | Thẻ ẩn, trang nhóm vẫn chạy (đọc là tuỳ chọn) |
| Ngoài mùa Tết | Thẻ Tết ẩn ở `<StoryEntry>`; trang truyện hiện "bắt đầu ngày …" trong 7 ngày báo trước, sau đó kết quả |

## 7. Việc cần PM nối

1. **Trang nhóm** (`src/app/friends/[id]/group-view.tsx`, của S1): ngay dưới `<PlanetStage …/>` thêm
   `import { StoryEntry } from '@/src/components/story/story-entry';` và `<StoryEntry groupId={board.id} />` (thẻ tự ẩn khi không có gì để hiện).
2. **Đèn lồng trên hành tinh**: bọc ảnh hành tinh để lớp phủ nằm đúng chỗ, không sửa `src/components/planet/**` nếu không muốn:
   ```tsx
   import { StoryLanterns } from '@/src/components/story/story-lanterns';
   <div className="relative">
       <PlanetStage theme={…} groupName={board.name} />
       <StoryLanterns groupId={board.id} />
   </div>
   ```
   `StoryLanterns` là `absolute inset-0`, `pointer-events-none`, không chặn nút "Xem 3D"; tự ẩn khi nhóm chưa có đèn lồng. Dùng chung bộ nhớ đệm với `StoryEntry` (một lần gọi API).
3. **Trang sự kiện Tết** (`src/app/events/[slug]/event-view.tsx`): khi `slug === 'lunar-new-year-2027'`, thêm `<TetGroupGoals />` (từ `@/src/components/story/tet-group-goals`) ngay dưới khung "Chơi game hôm nay". Tự xử lý chưa đăng nhập / chưa có nhóm.
4. **Huy hiệu**: `storyBadges(playerId)` trong `src/lib/story/server.ts` trả huy hiệu nhóm của người chơi (`tet2027_group`), để trang `/gamification` hiện cạnh huy hiệu sự kiện nếu PM muốn. Khoá dịch tên huy hiệu: `story.tet.badge`.
5. **Ngân sách tải**: đã thêm `/friends/[id]/story` (182,6 kB) và `/friends/[id]/story/[chapter]` (181,5 kB) vào `tools/perf/budget.mjs`, ngưỡng 230 kB.
6. **Test điện thoại**: hai trang truyện cần đăng nhập nên chưa thêm vào `PAGES` của `tests/mobile/helpers.mjs` (file chung). Nếu muốn, PM thêm `/friends/<uuid>/story` (khi chưa đăng nhập trang hiện lời mời đăng nhập, có `<h1>`).
7. **Model Prisma** của S3 không khai quan hệ ngược trên `Player`, `FriendGroup`, `FriendGroupMember` để không sửa model chung; khoá ngoại nằm trong migration. PM có thể thêm quan hệ sau khi gộp nếu cần.
8. **Áp migration** `20261222090000_story` lên Supabase ở đợt cuối.

## 8. Quyết định khi chưa rõ (không hỏi được chủ dự án)

- **Chương 1 ở cấp 1**: đặc tả yêu cầu ít nhất 6 chương cho cấp 2–7; thêm chương mở đầu ở cấp 1 để nhóm mới cũng có thứ để đọc, tổng 7 chương.
- **"Chơi game của ngày"** trong T2: theo lời giao việc, là game của thử thách ngày (`/daily`); trong mùa Tết, thử thách ngày chính là game Tết của ngày (cùng dòng `DailyChallenge`), nên khớp với trang sự kiện. Chơi một ván là đủ (không cần xong thử thách), để mục tiêu nhóm dễ thở; xong thử thách cũng được tính.
- **Ẩn số người mỗi ngày** để giữ riêng tư cho người tạm dừng chia sẻ và trẻ em trong nhóm gia đình.
- **Tính lại khi mở màn** thay cho cron: không thêm việc đêm, không đụng `nightly`. Nếu không ai mở màn nào sau khi đạt thì thưởng được ghi ở lần mở kế tiếp (kể cả sau khi sự kiện kết thúc, dữ liệu ngày vẫn còn).
- **Đèn lồng tới 07/03/2027** (hết tháng Giêng Đinh Mùi: mùng 1 là 06/02, tháng Giêng 30 ngày).
- **Khúc chung của cả vũ trụ** (T1 điểm 2) chờ S2 có mục tiêu vũ trụ (N9); không vẽ thanh tiến độ giả.
