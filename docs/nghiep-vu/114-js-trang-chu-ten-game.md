# 114 · Tên game tự làm không còn nằm trong JS của mọi trang

Lập ngày 23/12/2026. Trang chủ đã sát ngân sách 192 kB và mỗi game tự làm mới thêm khoảng 0,1 kB vào **mọi** trang. Từ bản này, thêm game tự làm không làm tăng JS tải đầu của trang nào. Không nâng ngưỡng nào.

## 1. Nguyên nhân (đo bằng `ANALYZE=1 npx next build`)

| Thứ bị gói vào mọi trang | Vì sao |
| --- | --- |
| Cả tệp `src/data/own-games.ts`: tên, mô tả, kỹ năng, từ khoá của 39 game | `playPath()` nằm chung tệp, mà trang nào cũng có liên kết tới game |
| 39 khoá `owngame.<id>.title` tiếng Việt | `gameTitle()` ghép khoá lúc chạy, nên `vi-split` mang cả nhóm. Tên này trùng hệt `title` của game |

11 ngôn ngữ còn lại không nằm trong JS tải đầu: cả bộ chữ tải sau khi trang hiện (như trước).

## 2. Đã đổi gì

- `src/data/own-game-paths.ts` (mới, nhẹ): `playPath`, `idFromSlug`, `RETIRED_OWN_GAMES`, `OWN_GAMES_LOWER_IS_BETTER`, `OWN_GAME_SCIENCE_LINKS`. Code trình duyệt import từ đây. `own-games.ts` vẫn xuất lại đủ, nên server, test và công cụ không phải đổi.
- `src/data/own-game-cards.ts` (mới, chỉ server): `ownGameCards(ids)` cho ra `id`, `title`, `image` của vài game để trang truyền qua props. `/chip`, `/me/time`, `/me/skills`, `/me/challenges` dùng cách này.
- `gameTitle()`: tiếng Việt lấy `title` có sẵn trong dữ liệu game; ngôn ngữ khác vẫn lấy `owngame.<id>.title` của ngôn ngữ đó.
- Trang chơi: server tra `isOwnGame` và bảng phím `OWN_GAME_PLAY` rồi truyền qua props.

## 3. Số đo (kB gzip, `npm run perf:budget`, cùng một máy, main `02544d88`)

| Trang | Trước | Sau | Ngưỡng (không đổi) |
| --- | --- | --- | --- |
| `/` | 191.5 | 184.6 | 192 |
| `/play/[id]` | 195.4 | 188.5 | 210 |
| `/play` | 175.8 | 168.8 | 180 |
| `/search` | 188.9 | 182.0 | 190 |
| `/events` | 175.1 | 168.1 | 180 |
| `/events/sky/[id]` | 174.9 | 167.9 | 180 |
| `/events/christmas-season` | 170.0 | 163.1 | 175 |
| `/daily` | 166.6 | 159.6 | 175 |
| `/chip` | 176.9 | 170.0 | 178 |
| `/chip/home` | 174.7 | 167.8 | 175 |
| `/chip/garage` | 171.7 | 164.8 | 175 |
| `/chip/station` | 175.3 | 168.4 | 177 |
| `/chip/family` | 163.6 | 156.7 | 165 |
| `/family` | 182.0 | 175.1 | 190 |
| `/leaderboard` | 159.9 | 153.0 | 165 |
| `/games/v/[list]/[sort]/[page]` | 171.2 | 164.2 | 175 |
| `/me/time` | 164.1 | 157.2 | 165 |
| `/friends/[id]` | 213.7 | 206.7 | 220 |
| `/friends/[id]/planet` | 141.3 | 141.3 | 155 |
| `/friends/[id]/story` | 165.5 | 158.5 | 170 |
| `/friends/[id]/story/[chapter]` | 163.9 | 156.9 | 170 |
| `/friends` | 166.8 | 159.9 | 170 |
| `/universe` | 165.9 | 159.0 | 170 |
| `/universe/[groupId]` | 168.7 | 161.8 | 170 |
| `/friends/[id]/journey/system` | 176.9 | 170.0 | 180 |
| `/friends/[id]/journey/[planet]` | 177.4 | 170.5 | 180 |
| `/journey/system` | 176.9 | 170.0 | 180 |
| `/journey/[planet]` | 177.4 | 170.5 | 180 |
| `/journey/system/lab` | 183.7 | 176.8 | 185 |
| `/friends/[id]/journey/system/lab` | 183.7 | 176.8 | 185 |
| `/journey/sky` | 169.8 | 162.9 | 175 |
| `/studio` | 206.4 | 199.5 | 207 |
| `/studio/starter-kit` | 166.3 | 159.4 | 170 |
| `/gamification` | 169.4 | 162.5 | 170 |
| `/(legal)/parents` | 163.3 | 156.4 | 165 |
| `/support` | 168.1 | 161.2 | 170 |
| `/press` | 170.0 | 163.1 | 171 |
| `/games/education` | 168.0 | 161.1 | 175 |
| `/news` | 158.8 | 151.9 | 163 |
| `/news/[slug]` | 162.3 | 155.4 | 165 |
| `/jams/[slug]` | 160.4 | 153.5 | 165 |

**Thử thêm một game:** dựng bản này cộng với PR #374 (game "Chip Ra Lệnh", kèm môn mới "Tin học"): trang chủ vẫn 184,6 kB và mọi trang khác không đổi, trừ `/play` 168,8 → 168,9 kB. Phần tăng đó hợp với nhãn môn mới (`edu.subject.computing`), không phải tên game: **môn học mới** vẫn thêm một nhãn ngắn vào trang có hàng lọc môn.

## 4. Quy tắc khi thêm game tự làm

1. Làm như cũ: thêm game vào `ownGames` và `OWN_GAME_SKILLS` (`src/data/own-games.ts`), mô tả tiếng Anh vào `own-games-en.ts`, phím vào `OWN_GAME_PLAY` (`play-extras.ts`), tên 12 ngôn ngữ vào `owngame.<id>.title` trong `src/constants/i18n/*`. Những chỗ này không còn vào JS tải đầu.
2. `id` bắt đầu bằng `g9k-`; tên tiếng Việt trong `vi.ts` giống hệt `title`.
3. Hiện tên game bằng `gameTitle(game, t)`. Không viết thẳng `t('owngame.g9k-….title')` trong code trình duyệt: tên đó sẽ theo trang.
4. File trình duyệt cần `playPath` hay danh sách game đã gỡ: import từ `own-game-paths.ts`. Cần tên hoặc ảnh của vài game: trang server gọi `ownGameCards([...])` rồi truyền props.
5. Không thêm danh sách game vào `own-game-paths.ts`. File trình duyệt không import `EDUCATION_GAMES` (`education.ts`): trang server tra môn rồi truyền props.

Test `tests/player/client-bundle.test.ts` báo đỏ, kèm chuỗi import, khi một file trình duyệt chạm tới `own-games.ts`, `OWN_GAME_PLAY` hoặc `EDUCATION_GAMES`. Ngoại lệ có ghi lý do: `kid-blocked.tsx` (chỉ tải khi hiện) và `own-games-row.tsx` (không trang nào dùng).

## 5. Kiểm chứng giao diện không đổi

So bản build trước và sau trên Chromium:

- Chữ hiện ra, nhãn và mọi đường dẫn của trang chủ, `/play/g9k-chip-runner` và `/search?term=chip` ở cả 12 ngôn ngữ (36 cặp): giống hệt.
- Ảnh ở 390×844 và 1440×900 (6 cặp): giống nhau từng điểm ảnh. Ảnh trong [`anh/home-js-split/`](anh/home-js-split/).
