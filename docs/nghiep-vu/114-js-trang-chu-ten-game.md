# 114 · Tên game tự làm không còn nằm trong JS của mọi trang

Lập ngày 23/12/2026. Trước đợt này trang chủ đã sát ngân sách 192 kB và mỗi game tự làm mới thêm khoảng 0,1 kB vào **mọi** trang. Từ bản này, thêm game tự làm không làm tăng JS tải đầu của trang nào. Không nâng ngưỡng nào.

## 1. Nguyên nhân (đo bằng `ANALYZE=1 npx next build`)

| Thứ bị gói vào mọi trang | Vì sao |
| --- | --- |
| Cả tệp `src/data/own-games.ts`: tên, mô tả, kỹ năng, từ khoá của 39 game | `playPath()` nằm chung tệp, mà trang nào cũng có liên kết tới game |
| 39 khoá `owngame.<id>.title` tiếng Việt | `gameTitle()` ghép khoá lúc chạy, nên `vi-split` mang cả nhóm. Tên này trùng hệt `title` của game |

11 ngôn ngữ còn lại không nằm trong JS tải đầu: cả bộ chữ tải sau khi trang hiện (như trước).

## 2. Đã đổi gì

Bước đầu đã vào `main` cùng PR #373: hàm địa chỉ `playPath`, `idFromSlug` chuyển sang `src/data/play-path.ts`. PR #384 làm nốt phần còn lại:

- `src/data/own-game-rules.ts` (mới, nhẹ): `RETIRED_OWN_GAMES`, `OWN_GAMES_LOWER_IS_BETTER`, `OWN_GAME_SCIENCE_LINKS`. Trước đó trang chơi vẫn kéo cả `own-games.ts` vì cần các hằng số này; `/friends/[id]` cũng vậy, vì `family-panel.tsx` còn lấy `playPath` từ tệp cũ. `own-games.ts` vẫn xuất lại đủ, nên server, test và công cụ không phải đổi.
- `src/data/own-game-cards.ts` (mới, chỉ server): `ownGameCards(ids)` cho ra `id`, `title`, `image` của vài game để trang truyền qua props. `/chip`, `/me/time`, `/me/skills`, `/me/challenges`, `/me/notebook` dùng cách này.
- `gameTitle()`: tiếng Việt lấy `title` có sẵn trong dữ liệu game; ngôn ngữ khác vẫn lấy `owngame.<id>.title` của ngôn ngữ đó. Vì vậy luôn phải truyền `title` thật cho `gameTitle()`.
- Trang chơi: server tra `isOwnGame` và bảng phím `OWN_GAME_PLAY` rồi truyền qua props.

## 3. Số đo (kB gzip, `npm run perf:budget`, cùng một máy)

"Ban đầu" là main `02544d88` (39 game). "Main" là `5beb4ad7` (đã có #373 và thêm bốn game). "Bản này" là main `5beb4ad7` cộng PR #384.

| Trang | Ban đầu | Main | Bản này | Ngưỡng |
| --- | --- | --- | --- | --- |
| `/` | 191,5 | 186,7 | 184,7 | 192 |
| `/play/[id]` | 195,4 | 197,0 | 188,6 | 210 |
| `/play` | 175,8 | 170,9 | 168,9 | 180 |
| `/search` | 188,9 | 184,0 | 182,0 | 190 |
| `/events` | 175,1 | 170,3 | 168,2 | 180 |
| `/events/sky/[id]` | 174,9 | 170,1 | 168,1 | 180 |
| `/events/christmas-season` | 170,0 | 165,2 | 163,2 | 175 |
| `/daily` | 166,6 | 161,7 | 159,6 | 175 |
| `/chip` | 176,9 | 172,0 | 169,9 | 178 |
| `/chip/home` | 174,7 | 169,8 | 167,7 | 175 |
| `/chip/garage` | 171,7 | 166,8 | 164,8 | 175 |
| `/chip/station` | 175,3 | 170,5 | 168,4 | 177 |
| `/chip/family` | 163,6 | 158,7 | 156,7 | 165 |
| `/family` | 182,0 | 177,1 | 175,1 | 190 |
| `/leaderboard` | 159,9 | 155,0 | 153,0 | 165 |
| `/games/v/[list]/[sort]/[page]` | 171,2 | 166,3 | 164,2 | 175 |
| `/me/time` | 164,1 | 159,2 | 157,2 | 165 |
| `/friends/[id]` | 213,7 | 215,4 | 206,9 | 220 |
| `/friends/[id]/planet` | 141,3 | 141,3 | 141,3 | 155 |
| `/friends/[id]/story` | 165,5 | 160,6 | 158,5 | 170 |
| `/friends/[id]/story/[chapter]` | 163,9 | 159,0 | 156,9 | 170 |
| `/friends` | 166,8 | 161,9 | 159,8 | 170 |
| `/universe` | 165,9 | 161,0 | 159,0 | 170 |
| `/universe/[groupId]` | 168,7 | 163,8 | 161,8 | 170 |
| `/friends/[id]/journey/system` | 176,9 | 172,0 | 170,0 | 180 |
| `/friends/[id]/journey/[planet]` | 177,4 | 172,5 | 170,5 | 180 |
| `/journey/system` | 176,9 | 172,0 | 170,0 | 180 |
| `/journey/[planet]` | 177,4 | 172,5 | 170,5 | 180 |
| `/journey/system/lab` | 183,7 | 178,8 | 176,8 | 185 |
| `/friends/[id]/journey/system/lab` | 183,7 | 178,8 | 176,8 | 185 |
| `/journey/sky` | 169,8 | 164,9 | 162,9 | 175 |
| `/studio` | 206,4 | 201,5 | 199,5 | 207 |
| `/studio/starter-kit` | 166,3 | 161,4 | 159,4 | 170 |
| `/gamification` | 169,4 | 164,5 | 162,4 | 170 |
| `/(legal)/parents` | 163,3 | 158,4 | 156,3 | 165 |
| `/support` | 168,1 | 163,2 | 161,2 | 170 |
| `/press` | 170,0 | 165,1 | 163,1 | 171 |
| `/games/education` | 168,0 | 163,1 | 161,1 | 175 |
| `/news` | 158,8 | 153,9 | 151,8 | 163 |
| `/news/[slug]` | 162,3 | 157,4 | 155,4 | 165 |
| `/jams/[slug]` | 160,4 | 155,5 | 153,4 | 165 |

**Sau khi gộp main `8888d1d0`** (24/12/2026; thêm Sổ tay học tập, bản lưu game, hai game mới của #375 và #376, hướng dẫn học): trang chủ 184,4 · `/chip/home` 163,4 · `/play/[id]` 189,8 · `/search` 176,7 · `/gamification` 157,4 · `/studio` 196,2 · `/me/time` 153,9 · `/press` 159,0 · `/me/notebook` 158,4 kB. `/me/notebook` cũng nhận danh sách game và môn học từ server qua props. Mọi trần giữ nguyên.

**Thêm game có làm tăng không:** với PR này, trang chủ đo được 184,6 kB khi có 39 game và 184,7 kB sau khi gộp main với bốn game mới cùng các thay đổi khác. Dựng thử riêng với PR #374 (thêm một game và môn "Tin học"): trang chủ không đổi. **Môn học mới** vẫn thêm một nhãn ngắn vào trang có hàng lọc môn.

## 4. Quy tắc khi thêm game tự làm

1. Làm như cũ: thêm game vào `ownGames` và `OWN_GAME_SKILLS` (`src/data/own-games.ts`), mô tả tiếng Anh vào `own-games-en.ts`, phím vào `OWN_GAME_PLAY` (`play-extras.ts`), tên 12 ngôn ngữ vào `owngame.<id>.title` trong `src/constants/i18n/*`. Những chỗ này không còn vào JS tải đầu.
2. `id` bắt đầu bằng `g9k-`; tên tiếng Việt trong `vi.ts` giống hệt `title`.
3. Hiện tên game bằng `gameTitle(game, t)`. Không viết thẳng `t('owngame.g9k-….title')` trong code trình duyệt: tên đó sẽ theo trang.
4. File trình duyệt lấy `playPath` từ `play-path.ts`, danh sách game đã gỡ từ `own-game-rules.ts`. Cần tên hoặc ảnh của vài game: trang server gọi `ownGameCards([...])` rồi truyền props.
5. Không thêm danh sách game vào `own-game-rules.ts`. File trình duyệt không import `EDUCATION_GAMES` (`education.ts`): trang server tra môn rồi truyền props.

Test `tests/player/client-bundle.test.ts` báo đỏ, kèm chuỗi import, khi một file trình duyệt chạm tới `own-games.ts`, `OWN_GAME_PLAY` hoặc `EDUCATION_GAMES`. Ngoại lệ có ghi lý do: `kid-blocked.tsx` (chỉ tải khi hiện) và `own-games-row.tsx` (không trang nào dùng).

## 5. Kiểm chứng giao diện không đổi

So bản build trước và sau trên Chromium:

- Chữ hiện ra, nhãn và mọi đường dẫn của trang chủ, `/play/g9k-chip-runner` và `/search?term=chip` cùng `/chip`, `/me/time`, `/me/challenges` ở cả 12 ngôn ngữ (72 cặp): giống hệt.
- Ảnh ở 390×844 và 1440×900 (6 cặp): giống nhau từng điểm ảnh. Có lượt chụp lệch vài trăm điểm ở dải đèn nháy Giáng Sinh, do đèn đổi theo thời điểm chụp. Ảnh trong [`anh/home-js-split/`](anh/home-js-split/).
