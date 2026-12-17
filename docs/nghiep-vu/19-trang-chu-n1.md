# 19 · Trang chủ N1: dải "Nhóm của bạn", hàng "Mới ra mắt · Tiến sĩ xác nhận", dấu xác nhận trên thẻ

Luồng S5 (đợt 2), nhánh `claude/g9k-s5-trang-chu`. Thiết kế: [docs/design/v5/README.md § N1](../design/v5/README.md), ảnh `docs/design/v5/N1-trang-chu.jpg`. Phụ thuộc: S1 (hành tinh nhóm, [doc 14](14-hanh-tinh-nhom.md)) và S4 (xác nhận của tiến sĩ, [doc 17](17-tien-si-xac-nhan-game.md)).

## 1. Mục tiêu

Trang chủ giữ nguyên khung cổng game (menu, chip thể loại, game chọn hôm nay, lưới game, các hàng). Chỉ thêm ba thứ:

1. **Dải mỏng "Nhóm của bạn"** cho người đã đăng nhập và ở ít nhất 1 nhóm.
2. **Hàng "Mới ra mắt · Tiến sĩ xác nhận"**, đứng ngay sau hàng sự kiện.
3. **Dấu nhỏ "Tiến sĩ xác nhận"** ở góc trái trên thẻ game đã có phiếu xác nhận.

Khách, hoặc người đã đăng nhập nhưng chưa ở nhóm nào, thấy trang chủ y như trước (trừ hàng và dấu xác nhận, vốn là của mọi người, và chỉ hiện khi đã có game được xác nhận).

## 2. Thứ tự trên trang

```
Menu
Chip thể loại
Game chọn hôm nay + lưới 4/6 ô        (dấu xác nhận trên ô nếu có)
[Dải "Nhóm của bạn"]                  (chỉ khi đăng nhập + có nhóm; chèn sau khi tải)
Hàng sự kiện (Giáng Sinh / Tết)       (như cũ)
[Hàng "Mới ra mắt · Tiến sĩ xác nhận"] (chỉ khi có ≥ 1 game được xác nhận)
Chơi tiếp · thử thách hôm nay · Top 10 · các hàng nhu cầu · các hàng thể loại   (dấu xác nhận trên thẻ)
Hàng IGDB
```

Dải nhóm đặt ngay dưới lưới "game chọn hôm nay" như ảnh thiết kế; hàng xác nhận đặt sau hàng sự kiện theo "Đề xuất (đặc tả)".

## 3. Dải "Nhóm của bạn"

### 3.1 Khi nào hiện

| Trường hợp | Kết quả |
|---|---|
| Khách (chưa đăng nhập) | Không gọi API nào, không tải mã của dải, không có gì trên trang |
| Đã đăng nhập, 0 nhóm | Gọi `GET /api/friends` một lần, nhận danh sách rỗng, không hiện gì |
| Đã đăng nhập, ≥ 1 nhóm | Hiện một dải cho **một** nhóm (xem 3.3) |
| API lỗi, 401, mạng rớt | Không hiện gì, không báo lỗi (trang chủ không có ngõ cụt) |

### 3.2 Nội dung (cao ≤ 80px trên mọi khổ)

- Ảnh hành tinh nhỏ `planetImage(theme, 600)` (`src/lib/planet/themes.ts`), hiện 56px, `loading="lazy"`, `decoding="async"`, có `width/height` cố định.
- Tên nhóm + toạ độ `X Y Z` (chip màu như thiết kế). Nhóm chưa có toạ độ thì bỏ chip.
- Dòng phụ: "Nhóm của bạn · 8 người · còn 4 ngày" (nhóm gia đình: "Gia đình · …"). Không hiện tên thật, email hay biệt danh của ai.
- Thanh tiến độ mục tiêu chung tuần: `planet.week.xp / planet.week.goal` (đã đạt thì thanh đầy, chữ "Đã đạt mục tiêu tuần").
- Chuỗi nhóm: "🔥 12 ngày" (từ `GET /api/friends/streaks`; chuỗi 0 ngày hoặc không lấy được thì bỏ).
- Cả dải là **một** liên kết: nhóm bạn → `/friends/[id]`, nhóm gia đình → `/family/[id]`. Không có nút lồng bên trong (một chạm, một đích).
- Không có hình đại diện thành viên và nút "Chơi góp XP" như ảnh thiết kế: bỏ để giữ ≤ 80px trên điện thoại 390px và để dải là một liên kết duy nhất; lối "chơi góp XP" đã có ngay trên trang nhóm.

### 3.3 Chọn nhóm nào (Đề xuất (đặc tả))

Người chơi ở tối đa 5 nhóm, dải chỉ có chỗ cho một. Chọn theo thứ tự `GET /api/friends` (tham gia sớm nhất trước), ưu tiên nhóm **chưa đạt** mục tiêu tuần (nhóm cần góp XP nhất); nếu mọi nhóm đã đạt thì lấy nhóm đầu. Lý do: dải là lời nhắc nhẹ "cùng chơi để đạt mục tiêu", không phải bảng xếp hạng.

### 3.4 Tải lười, không chặn LCP, CLS ≈ 0

- Trang chủ vẫn là ISR tĩnh (`revalidate = 600`); không đọc phiên ở server.
- `GroupStripLoader` (client, rất nhỏ) chờ `useUser()` báo đã đăng nhập, rồi chờ lúc rảnh (`requestIdleCallback`, tối đa 2 giây) mới gọi song song `/api/friends` và `/api/friends/streaks`.
- Chỉ khi có ≥ 1 nhóm mới `import()` phần hiển thị (`group-strip.tsx`, `next/dynamic`, `ssr: false`): khách không tải byte nào của dải.
- Ảnh LCP (game chọn hôm nay) nằm trên dải, nên chèn dải không đổi LCP.
- Dải chèn **dưới** lưới game đầu trang: trên điện thoại vị trí này nằm dưới màn hình đầu, không tính vào CLS; trên desktop dịch phần dưới tối đa ~96px một lần. Khách: CLS không đổi (không chèn gì). Số đo ở mục 8.
- Kết quả được nhớ trong `sessionStorage` (chỉ số liệu tổng hợp của nhóm, không có tên người) để lần quay lại trang chủ trong phiên hiện ngay sau hydrate, rồi làm mới ngầm.

## 4. Hàng "Mới ra mắt · Tiến sĩ xác nhận"

- Dữ liệu: `expertVerifiedSlugs()` (`src/lib/expert/verified.ts`, S4, cache 10 phút, tag `expert-verified`; lỗi đọc trả mảng rỗng). Gọi ở `src/app/page.tsx` cùng lúc với các dữ liệu khác.
- Game của hàng: các slug đã xác nhận, theo thứ tự xác nhận mới nhất trước, chỉ giữ game **đang chơi được** (`playableGames()`: đã bỏ game bị ẩn), lọc bỏ game theo tuổi như các hàng khác, tối đa 12 (`SHELF_SIZE`).
- **0 game** → không có hàng (không tiêu đề, không chữ giả, không khung rỗng). Có từ 1 game là hiện (hàng này hiếm và đáng giá, không dùng ngưỡng `SHELF_MIN` = 4 của hàng thể loại).
- Trình bày như mọi hàng: `GameRail` trong khung bo góc, tiêu đề "Mới ra mắt · Tiến sĩ xác nhận", dòng phụ "Game mới đã qua phiếu xác nhận của tiến sĩ". Mỗi thẻ có dấu xác nhận. Bấm thẻ ghi `shelf_click` với `shelf: "expert_verified"`.

## 5. Dấu "Tiến sĩ xác nhận" trên thẻ

- Component `ExpertMark` của S4 (`src/components/expert/expert-mark.tsx`, không JS), nhãn `t('xp.badge.short')`.
- Tập slug đã xác nhận truyền từ server (`page.tsx` → `HomePage` → `VerifiedProvider` context trong `src/components/home/verified.tsx`). Không có API riêng, không gọi gì cho từng thẻ.
- Có dấu trên: mọi `GameRail` của trang chủ (Chơi tiếp, Top 10, chơi cùng nhau, "vì bạn đã chơi", hàng nhu cầu, hàng thể loại, hàng sự kiện, hàng xác nhận) và các ô của lưới "game chọn hôm nay". Ô có cả nhãn "Mới" thì nhãn "Mới" chuyển sang góc phải.
- `GameRail` dùng ở trang khác (không có `VerifiedProvider`) thì tập rỗng: không đổi gì.
- **Không** gắn vào `src/components/game-card.tsx`: thẻ này là game IGDB (game PC/console, chơi ở nơi khác); phiếu xác nhận X3 của S4 chỉ dành cho bản build game chơi trên Game9K, slug của hai bên không cùng không gian, gắn vào chỉ thêm một phép tra luôn rỗng.

## 6. API và dữ liệu

| Nguồn | Dùng gì | Ai |
|---|---|---|
| `GET /api/friends` | `groups[].id, name, kind, members, planet.{level,pos,theme,week}` | S1, có sẵn |
| `GET /api/friends/streaks` | `groups[].groupId, streak.days` | S1, có sẵn |
| `expertVerifiedSlugs()` | danh sách slug | S4, có sẵn |

Không thêm bảng, không migration, không route API mới.

Logic thuần (chọn nhóm, ghép chuỗi, tính phần trăm, chọn game cho hàng xác nhận) ở `src/lib/shelves/verified.ts` và `src/components/home/group-strip-model.ts`, có test `tests/player/s5-home.test.ts`.

## 7. Quyền và riêng tư

- Dải chỉ dùng API đã yêu cầu đăng nhập của S1 (`friendsRoute`, `Cache-Control: private, no-store`). Trang chủ vẫn tĩnh, không lẫn dữ liệu của ai vào HTML.
- Không hiện tên thật, email, biệt danh thành viên. `sessionStorage` chỉ giữ id nhóm, tên nhóm, số liệu tuần, toạ độ, chủ đề, số ngày chuỗi; mất khi đóng tab.
- Hàng và dấu xác nhận là dữ liệu công khai (S4 chỉ đọc phiếu `VERIFIED`, không tên tiến sĩ).

## 8. Hiệu năng (đo 16/12/2026)

JS lần tải đầu, `npm run perf:budget` (kB gzip):

| Trang | Ngân sách | Trước S5 | Sau S5 |
|---|---|---|---|
| `/` | 230 | 213,9 | 215,4 (+1,5: context dấu xác nhận, hàng xác nhận, loader dải nhóm) |
| `/search` | 230 | 213,9 | 215,2 (dùng chung `GameRail`) |
| `/play/[id]` | 235 | 224,8 | 224,8 (không đổi) |

Phần hiển thị của dải nhóm là chunk riêng, chỉ tải khi đã đăng nhập và có nhóm; khách không tải và không gọi `/api/friends` (đã kiểm bằng Playwright).

CLS đo bằng `PerformanceObserver` (Playwright, build `next start`, giả lập `/api/auth/session` và `/api/friends`):

| Ca | Điện thoại 390×844 | Desktop 1280×900 |
|---|---|---|
| Khách | 0,000 | 0,361 |
| Đã đăng nhập, 1 nhóm (có dải) | 0,000–0,028 | 0,393 |

- Dải nhóm thêm ≤ 0,03 (một lần chèn, dưới lưới đầu trang). Dải cao 72px trên điện thoại, 80px trên desktop.
- 0,36 trên desktop **có từ trước S5**: hàng sự kiện (`SeasonRail`, `useSeason()` chỉ biết ngày ở trình duyệt) không có trong HTML server, chèn sau hydrate đẩy khối hàng game xuống. Không thuộc file của S5: xem mục 10.

Ảnh chụp (điện thoại + desktop, khách + đã có nhóm, và một bản build tạm có 5 slug giả để thấy hàng và dấu xác nhận) đã xem; DB thật không có ở máy chạy thử nên bản build thật không có hàng xác nhận, đúng như ca "0 game".

## 9. Ca lỗi

- `expertVerifiedSlugs()` lỗi hoặc quá 2,5 giây → mảng rỗng → không hàng, không dấu. Trang vẫn dựng.
- Slug đã xác nhận nhưng game bị ẩn hoặc đã gỡ → bỏ khỏi hàng.
- `/api/friends` 401 (phiên hết hạn) hoặc 5xx → không dải.
- `/api/friends/streaks` lỗi → dải vẫn hiện, không có chuỗi.
- Nhóm chưa có toạ độ (`pos: null`) → không chip XYZ.
- `planet: null` → bỏ nhóm đó khi chọn; không nhóm nào có hành tinh → không dải.

## 10. Việc cần PM nối

1. **CLS của hàng sự kiện (có từ trước, không thuộc S5)**: `src/components/season/season-rail.tsx` chỉ hiện sau hydrate, CLS desktop khoảng 0,36. Gợi ý: tính sự kiện của ngày ở server trong `src/app/page.tsx` (trang đã `revalidate = 600`, dựng theo ngày) và truyền xuống, hoặc giữ chỗ bằng `min-height` khi trong mùa sự kiện. Cần người sở hữu `src/components/season/**` làm.
2. Không có thay đổi database, không route API mới, không file của luồng khác cần nối.

## 11. Việc còn dở

- `game-card.tsx` (thẻ IGDB) không gắn dấu, lý do ở mục 5.
- Chưa thấy hàng xác nhận với dữ liệu thật (cần DB có phiếu `VERIFIED`); đã kiểm bằng build tạm có slug giả.
