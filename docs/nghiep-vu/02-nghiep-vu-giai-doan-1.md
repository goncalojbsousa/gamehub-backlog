# Nghiệp vụ Giai đoạn 1 · Chơi ngay · Thấy mình tiến bộ · Rủ bạn cùng chơi

Ngày: 15/12/2026. Căn cứ:

- Thiết kế đã duyệt: `docs/design/duyet-thiet-ke-v2.md`.
- Nghiên cứu: `reports/Game9K tính năng và lan truyền.md`.
- Kiến trúc dữ liệu: `01-kien-truc-du-lieu.md`.

Phạm vi gồm A1–A8, B1–B6, C1–C3, C5 (Giáng Sinh 2026), D1 và D3. **Không làm C4** (phòng chơi chung) cho đến khi luật sư trả lời.

Ký hiệu trạng thái code: **[mới]** là code mới; **[sửa]** là sửa code có sẵn (ghi kèm file); **[giữ]** là không đổi.

---

## 0. Quy ước chung

### 0.1 Vai trò

| Vai trò | Nhận biết | Được làm |
|---|---|---|
| **Khách** | Player `GUEST`, không có phiên đăng nhập | Chơi mọi game trên kệ, có kỷ lục, XP, chuỗi ngày, thử thách, link chia sẻ và link thách đấu. Tất cả lưu theo UUID ẩn danh, đồng bộ lên server. |
| **Người chơi** | Phiên NextAuth và player `LINKED` | Như khách, cộng: hồ sơ, đánh giá (B6), nhóm bạn (C3), lịch sử thách đấu, dùng nhiều máy. |
| **Dưới 18 tuổi** | Người chơi có `User.birthYear` cho tuổi < 18 trong năm hiện tại | Như người chơi, nhưng có giới hạn giờ cứng (D3), hồ sơ luôn riêng tư, chỉ vào nhóm bằng mã mời, không thấy game nhãn 18+, không có quảng cáo cá nhân hoá. |
| **Quản trị** | `User.role = ADMIN` | Chọn thử thách ngày, sửa `GameCuration`, xem thống kê và hệ số K. |

Studio (E1–E4) thuộc Giai đoạn 2.

### 0.2 Ngày và giờ

“Một ngày” tính theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), từ 00:00 đến 23:59. Thử thách, chuỗi ngày và giới hạn giờ đều theo ngày này. Sổ XP cũ vẫn dùng ngày UTC cho trần ngày của 4 loại sự kiện cũ; sự kiện mới dùng ngày Việt Nam.

### 0.3 Luật XP Giai đoạn 1 ([sửa] `src/lib/gamification/rules.ts`)

HP bị bỏ: không trừ, không hiện. `SESSION_ABANDONED` ngừng ghi.

| Sự kiện | XP | Trần | Ghi chú |
|---|---|---|---|
| `ROUND_FINISHED` | +2 | 20 lượt/ngày (40 XP) | Mỗi `ROUND_END`: game báo hết lượt qua SDK, hoặc người chơi bấm “Xong lượt?” ở game chưa có SDK (A3). |
| `NEW_GAME_TRIED` | +5 | 5 game/ngày | Lần đầu chơi một game, để thưởng khám phá. |
| `PERSONAL_BEST` | +5 | 5 lần/ngày | Phá kỷ lục cá nhân của một game. Điểm bị cờ “bất thường” không tính. |
| `DAILY_CHALLENGE_DONE` | +20 | 1/ngày | B3. |
| `STREAK_MILESTONE` | +30 | Mỗi mốc 7, 30, 100 ngày | Một lần mỗi mốc mỗi chuỗi. |
| `GAME_STARTED`, `GAME_COMPLETED`, `REVIEW_CREATED` | 5, 30, 10 | như cũ | [giữ] Dùng cho danh sách game IGDB và đánh giá. |
| `THINKING_GAME_PLAYED` | — | — | Ngừng ghi, thay bằng `ROUND_FINISHED`. |

Cấp độ [sửa 18/12/2026]: 9 cấp, mỗi cấp số đi cặp với một danh hiệu, hiển thị "Cấp 3 · Người Tập Sự" ("Con đường Gieo Sáng"). Sàn XP: 1 Hạt Giống 0 · 2 Mầm Xanh 100 · 3 Người Tập Sự 400 · 4 Người Khám Phá 1.225 · 5 Người Giữ Vườn 2.500 · 6 Người Thắp Đèn 4.900 · 7 Người Dẫn Đường 9.025 · 8 Ngôi Sao Sáng 15.625 · 9 Người Gieo Ánh Sáng 25.600. Không có hệ số thứ hai, không tụt cấp. Mã: `LEVEL_FLOORS`, `levelForXp`, `levelTitleKey` trong `src/lib/gamification/rules.ts`. Mọi XP chỉ do server cộng, theo sự kiện đã kiểm tra; client không tự báo số XP.

### 0.4 Sự kiện đo lường (`TrackEvent`)

Tên viết `snake_case`. `props` tối đa 2 KB và không chứa tên, email hay số điện thoại.

| Tên | Props | Màn |
|---|---|---|
| `page_view` | `route`, `ref` (mã share nếu có) | mọi màn |
| `shelf_impression` / `shelf_click` | `shelf`, `gameSlug`, `pos` | A1, A5 |
| `game_load` (sự kiện chơi `GAME_LOAD`) | `durationMs` | A3 |
| `result_card_view` | `gameSlug`, `isBest` | A4 |
| `save_prompt_view` / `save_prompt_accept` / `save_prompt_dismiss` | `trigger: 'round3'\|'first_best'` | A8 |
| `share_sheet_open` | `surface: 'A3'\|'A4'\|'A6'\|'B5'\|'C2'` | C1 |
| `share_click` | `channel`, `kind`, `code` | C1 |
| `share_template_select` | `template` (1–7), `article` (slug), `surface` | Tài liệu 94 |
| `share_template_copy` | `template` (1–7), `article` (slug), `channel`, `code`, `surface` | Tài liệu 94 |
| `share_link_open` | `code`, `isNewPlayer` | C1, C2 |
| `challenge_view` / `challenge_accept` / `challenge_result` | `code`, `won` | C2 |
| `group_create` / `group_join` / `group_leave` | `groupSize` | C3 |
| `daily_view` / `daily_start` / `daily_done` | `day` | B3 |
| `recap_view` / `recap_share` | `period: 'week'\|'year'` | B5 |
| `sign_in_view` / `sign_in_start` / `sign_in_done` | `provider`, `from` | D1 |
| `age_gate_view` / `age_gate_submit` | `bucket: '<13'\|'13-15'\|'16-17'\|'18+'` (không gửi năm sinh) | D3 |
| `time_limit_warn` / `time_limit_hit` | `scope: 'game'\|'day'` | D3 |

### 0.5 Chỉ số và hệ số K (tính hằng tuần, hiện ở E5 Thống kê)

| Chỉ số | Công thức |
|---|---|
| Lời mời/người | số `share_click` ÷ số người chơi hoạt động trong tuần |
| Chuyển đổi | số `Referral` có `firstPlayAt` trong tuần ÷ số `share_click` |
| **K** | lời mời/người × chuyển đổi = người mới chơi lượt đầu nhờ link ÷ người hoạt động. Mục tiêu thực tế 0,1–0,3. |
| **K chặt** | như K, nhưng chỉ đếm `Referral.status = 'QUALIFIED'` (người được mời quay lại vào một ngày khác) |
| D1, D7, D30 | tỷ lệ player quay lại vào ngày thứ 1, 7, 30 sau `Player.createdAt`, tính theo cả nguồn link chia sẻ và theo game |

---

## A · Chơi ngay

### A1 · Trang chủ kệ theo nhu cầu `/` — [sửa] `src/app/home.tsx`, `page.tsx`

**Mục tiêu:** vào là có game hợp nhu cầu trong 1 chạm; người cũ thấy ngay “chơi tiếp”.

**Kệ, từ trên xuống:**

1. **Chơi tiếp.** Lấy từ `recent` (IndexedDB). Chỉ hiện khi đã chơi ít nhất 1 game.
2. **Thử thách hôm nay** (B3). Thẻ lớn, có chuỗi ngày.
3. **Giải trí 5 phút.** Game có trung vị độ dài lượt ≤ 5 phút.
4. **Rèn trí nhớ và logic.** Game có `primarySkill` ∈ {MEMORY, LOGIC, MATH}.
5. **Chơi cùng bạn.** Game có `hasResultSdk` để thách đấu (C2).
6. **Mới lên kệ.** `shelf = 'TRIAL'`, 30 ngày.
7. **Game đáng chờ** (IGDB). Một kệ cuối trang.

**Thứ tự game trong mỗi kệ:** 0,45 × độ hợp gu + 0,30 × Q + 0,15 × xu hướng 7 ngày + 0,10 × độ mới. Dành 10–15% số ô cho game “khám phá” chọn ngẫu nhiên trong nhóm Q ≥ 65.

- Độ hợp gu lấy từ kỹ năng của các game người chơi đã chơi trong `gameStats`.
- Khi chưa có dữ liệu, độ hợp gu = 0,5 cho mọi game.

**Dữ liệu:** `GameCuration` (cache 10 phút ở server), `GameQualitySnapshot` mới nhất, `gameStats` và `recent` local.

**API:** `GET /api/shelves?for=home` trả về danh sách slug theo kệ, đã lọc `shelf ∉ {REMOVED, HIDDEN}` và lọc theo nhãn tuổi của người xem. Thứ tự theo gu được làm lại ở client từ dữ liệu local, nên server không cần biết người xem là ai.

**Nghiệm thu:**
- Trang đầu (LCP) dưới 2,5 giây trên điện thoại 4G.
- Có “Chơi tiếp” sau lần chơi thứ nhất, không cần đăng nhập.
- Người dưới 18 tuổi không thấy game 18+.
- Kệ IGDB nằm cuối trang.

### A2 · Kho game đã tuyển chọn `/play` — [sửa] `src/app/play/page.tsx`, `src/data/playcombo*`

**Quy tắc:**

- **Ẩn 39 game danh mục Bài:** `GameCuration.shelf = 'HIDDEN'`, `hiddenReason = 'Chờ luật sư: NĐ 147'`.
- Đổi tên danh mục “Bạn gái” thành “Thời trang & trang điểm”.
- Bắn súng giữ, có nhãn `12+`/`16+`.

**Thẻ game:**
- Hiện Q (nếu có đủ 200 phiên trở lên) hoặc nhãn “Đang thử”.
- Bấm vào Q mở sheet “Vì sao game này lên kệ”, gồm 6 thành phần E, D, S, T, P, M.

**Seed:** migration dữ liệu ban đầu tạo 444 dòng `GameCuration`:
- `shelf = 'SHELF'`, trừ danh mục Bài là `HIDDEN`.
- Kỹ năng gán theo danh mục: puzzle/2048 → LOGIC; memory → MEMORY; quiz → LANGUAGE; math → MATH; action/shooter → REFLEX; dress-up → CREATIVITY.
- Quản trị sửa tay sau.

**Gỡ hẳn game bài và cá cược (chủ dự án chốt 15/12/2026):**
- Gỡ cả danh mục Bài (39 game) và 4 game khác có yếu tố bài hoặc cá cược: Liar's Bar, Merge Royal, Solitaire Puzzle 2048, Foot Chinko World Cup. Tổng 43 game, `shelf = 'REMOVED'`.
- Code loại chúng khỏi danh mục bằng `REMOVED_CATEGORIES` và `REMOVED_GAME_IDS` trong `src/data/playcombo.ts`, nên quản trị đổi `shelf` trong DB cũng không đưa chúng trở lại.
- Kỷ lục đã ghim trên các game này bị bỏ ghim; không ghim mới được.
- Game ghép xúc xắc kiểu 2048 (Merge Dice, 20482048) vẫn giữ vì không có cược.

**Nghiệm thu:** không game nào trong 43 game trên xuất hiện ở bất kỳ kệ, kết quả tìm kiếm, thử thách hay lộ trình. Vào `/play/[id]` của chúng trả trang “Game đã gỡ” và gợi ý game khác. Game do quản trị ẩn vẫn trả “Game tạm ẩn”.

**Nhập thêm 1519 game (chủ dự án yêu cầu 15/12/2026, “lọc game xịn như Netflix”):**
- Nguồn: các trang của repo `giochi-playcombo` (5040 game không trùng). Công cụ lọc ở `tools/catalog/` (`extract` → `score` → `select` → `build` → `migration`).
- Loại bỏ: game đã có, game nhiều người chơi online, game đã gỡ khỏi nhà phát hành (link chết), game nhái thương hiệu (IP), game bài và cá cược, game người lớn hoặc bạo lực, game chữ không phải tiếng Anh, trang mô tả quá sơ sài.
- Điểm chất lượng từ nhà phát hành: GamePix `quality_score` ≥ 0,45; GameMonetize `0,6 × hạng chơi nhiều + 0,4 × hạng hay nhất` ≥ 0,15. Mỗi series tối đa 3 game, mỗi nhóm tên tối đa 25 game.
- Tất cả game mới vào `shelf = 'TRIAL'` (“Đang thử”) và hiện ở kệ “Mới lên kệ” 30 ngày. Q đêm quyết định game nào ở lại. Bắn súng gắn `12+`. Kỹ năng gán theo danh mục như seed.
- Kho có 1963 game; 1920 game đang hiện (401 trên kệ, 1519 đang thử), 43 game đã gỡ.
- Để trang nhẹ, danh mục không còn nằm trong bundle client: `/play` gửi 12 game đầu mỗi danh mục, phần còn lại tải qua `GET /api/arcade` (theo danh mục, theo từ khoá hoặc theo danh sách id; cache 10 phút). `/play/[id]` dựng khi có người mở (ISR 10 phút).

### A3 · Màn chơi `/play/[id]` — [sửa] `src/app/play/[id]/play-game-frame.tsx`

**Thời gian tải:**
- Đo `GAME_LOAD` = từ lúc gắn iframe đến sự kiện `load`.
- Sau 5 giây chưa tải xong: hiện “Tải chậm, thử game nhẹ hơn?” với 3 gợi ý (F4).

**Đếm giờ chơi:**
- Chỉ đếm khi tab hiển thị (Page Visibility) và cửa sổ đang focus.
- Mỗi 60 giây cộng vào bộ đếm local.
- Mỗi 5 phút, hoặc khi rời trang, ghi một sự kiện `PLAY_TIME` vào outbox.

**Quảng cáo:**
- Chỉ dùng quảng cáo có thưởng, do người chơi bấm.
- Không có quảng cáo trước lần chơi đầu và không có quảng cáo chen giữa màn.
- Người dưới 18 tuổi không thấy quảng cáo cá nhân hoá.

**Cầu nối SDK:** nhận `postMessage` từ iframe, chỉ nhận khi `event.origin` thuộc danh sách origin của game:
- `{type:'g9k:round_start'}` → `ROUND_START`.
- `{type:'g9k:round_end', score}` → `ROUND_END` → mở A4.

Game chưa có SDK: mỗi 3 phút chơi hiện nút nhỏ “Xong lượt?” để mở A4, không có điểm.

**Nghiệm thu:**
- Rời trang giữa chừng vẫn không mất thời gian chơi: outbox có `PLAY_TIME`.
- Thông điệp từ origin lạ bị bỏ qua.

### A4 · Kết thúc lượt · thẻ kết quả (trên `/play/[id]`) — [mới], thay nút “Đã chơi xong” của v1

**Nội dung:**
- Điểm lượt này, kỷ lục cá nhân và mức tiến (“+120 so với kỷ lục cũ”).
- XP vừa nhận và chuỗi ngày.
- Ba nút: **Chơi lại** (to nhất) · **Thách bạn** (C2) · **Chia sẻ** (C1).

**Dữ liệu:**
- Tính ngay ở client từ `gameStats` local để không chờ mạng.
- Server xác nhận sau khi đồng bộ; nếu khác (ví dụ điểm bị cờ bất thường), số trên hồ sơ theo server.

**Quy tắc:**
- Kỷ lục mới thì có hiệu ứng nhẹ, không có âm thanh mặc định.
- Không hiện so sánh với người lạ. Chỉ so với chính mình, hoặc với bạn trong nhóm (C3) nếu người chơi đã vào nhóm.

**Nghiệm thu:** hiện trong 300 ms sau `round_end`; chạy được khi offline; sự kiện vào outbox.

### A5 · Cửa danh mục `/games?category=…` — [sửa] `src/app/games`

Mặc định sắp theo Q giảm dần. Chưa có Q thì dùng `panelScore` (P); chưa có P thì theo tên. Thêm lựa chọn sắp “Mới nhất” và “Nhiều người chơi tuần này”. Phân trang giữ như cũ.

### A6 · Tìm kiếm + Lộ trình luyện tập `/search?term=…` — [sửa] `src/lib/gamePlan.ts`, `gamePlanProgress.ts`

- Lưu tiến độ lộ trình từ `localStorage` sang IndexedDB store `plans` (gắn `playerId`). Tiến độ đồng bộ lên server như một `TrackEvent` `plan_stage_done` có `{termKey, stage}`; server dựng lại từ đó khi đăng nhập ở máy khác.
- Viết lại câu chữ S0–S12 cho người chơi đại chúng: bỏ giọng nói với trẻ em và phụ huynh.
- Từ B2: kỹ năng yếu nhất có nút “Lộ trình luyện {kỹ năng}”, mở `/search?term=…` dựng sẵn.

**Đã làm:**
- `gamePlanProgress.ts` chỉ còn giữ bộ nhớ đệm trong tab. Dữ liệu thật nằm ở IndexedDB `plans` (`src/lib/player/plans.ts`), khoá `[playerId, termKey]`. Khi gộp hai nguồn, chặng nào đã ✓ ở một nơi thì giữ ✓.
- `PlanSync` (gắn trong `layout.tsx`): đổi người chơi thì nạp lại. Bản ghi `localStorage` cũ (`g9k:plan:v1:*`) được chuyển sang IndexedDB một lần rồi xoá, đồng thời gửi lại thành sự kiện. Người có tài khoản thì kéo thêm từ `GET /api/player/plans`, nơi server dựng lại tiến độ từ `plan_stage_done` (hàm thuần `plansFromEvents`).
- Câu chữ: “Hỏi con…” → “Ngẫm lại: Hôm nay thử thách nào…”, “Gửi cho bố mẹ” → “Gửi cho bạn bè”, “Người thân đã chia sẻ” → “Một người bạn đã chia sẻ”, huy hiệu Truyền tin “Chia sẻ 10 lộ trình với bạn bè”.

### A7 · Chi tiết game IGDB `/game/[slug]` — [giữ]

Chỉ gom 4 tab trên điện thoại thành accordion và đưa lối vào xuống menu “Game PC/console”. Không đổi dữ liệu.

**Đã làm:**
- Dưới `lg`, 4 khối Thông tin, Giới thiệu, Giá tốt nhất và Game liên quan là accordion, mỗi lúc mở một khối. Mặc định mở Giới thiệu, hoặc Thông tin nếu game không có mô tả. Từ `lg` trở lên bố cục giữ nguyên.
- Trang mới `/pc` có ô tìm kiếm và 3 danh sách IGDB: đang được quan tâm, mới phát hành, đáng chờ. Trên điện thoại vào từ menu “Game PC/console”; trên máy tính, mục này chỉ hiện ở màn rất rộng (`2xl`).

### A8 · Lưu tiến trình sau khi chơi khách (tấm trượt trên `/play/[id]`) — [mới]

**Điều kiện hiện:**
- Khách, sau lượt chơi xong thứ 3 (tính trên mọi game) **hoặc** lần đầu phá kỷ lục.
- Tối đa 1 lần mỗi 24 giờ (`meta.savePromptShownAt`).
- **Không bao giờ** hiện khi đang trong lượt; chỉ hiện trên A4.

**Câu chữ:** “Tiến trình của bạn đang lưu trên máy này. Đăng nhập Zalo để giữ kỷ lục và chuỗi ngày khi đổi máy.” Hai nút: **Đăng nhập** và **Để sau**.

**Sau khi đăng nhập:** chạy luồng liên kết hoặc gộp (kiến trúc §3.4), quay về đúng game, hiện “Đã lưu N lượt chơi vào tài khoản”.

**Nghiệm thu:**
- Bấm “Để sau” 3 lần thì giãn ra 7 ngày.
- Khách vẫn chơi được trọn vẹn khi không đăng nhập.

---

## B · Tiến bộ bản thân

### B1 · Hồ sơ `/user/[username]` — [sửa] `src/app/user`

**Công khai:** cấp độ, huy hiệu và tối đa 3 kỷ lục được ghim (`PlayerGameStat.pinned`).

**Không công khai:** thời gian chơi và điểm kỹ năng chi tiết.

**Riêng tư:**
- Mặc định “Hồ sơ công khai” là **tắt** với tài khoản mới (D4).
- Dưới 18 tuổi thì luôn riêng tư với người ngoài nhóm bạn.

Nút “Ghim” trên A4 và trên trang chi tiết game, tối đa 3 game, cần đăng nhập.

### B2 · Hồ sơ kỹ năng `/me/skills` — [mới]

**Sáu kỹ năng:** Trí nhớ, Logic, Phản xạ, Ngôn ngữ, Tính nhẩm, Sáng tạo. Không có chỉ số tổng, không có “tuổi não”.

**Điểm kỹ năng tuần**, tính bằng job đêm và ghi vào `PlayerSkillSnapshot`:
1. Lấy các game có nhãn kỹ năng đó (chính: trọng số 1; phụ: trọng số 0,5).
2. Với mỗi game, lấy phân vị kỷ lục trong tuần của người chơi so với mọi người chơi game đó trong 28 ngày, đổi sang thang 0–100.
3. Điểm kỹ năng là trung bình có trọng số của các phân vị đó.
4. Cần ít nhất 3 lượt trong tuần, nếu không thì để trống.

**Hiển thị:** 6 đường tiến bộ, 12 tuần. Kỹ năng ít dữ liệu ghi “Chơi thêm để thấy”. Kỹ năng thấp nhất có gợi ý lộ trình (A6) và 3 game.

**Quyền:** chỉ chủ hồ sơ xem được. Khách cũng xem được, theo UUID ẩn danh.

### B3 · Thử thách hằng ngày & chuỗi ngày `/daily` — [mới]

- Mỗi ngày một thử thách (`DailyChallenge`). Quản trị lên lịch trước, ít nhất 14 ngày.
- Nếu hôm nay chưa có, job 23:00 hôm trước tự chọn: game Q ≥ 80 chưa được chọn trong 30 ngày, xoay vòng kỹ năng.
- Mục tiêu dạng `SCORE` (đạt điểm), `ROUNDS` (chơi N lượt) hoặc `PLAY_MINUTES`.
- Hoàn thành:
  - Server kiểm tra ở bước sync: có `ROUND_END` của đúng game trong ngày đạt mục tiêu.
  - Ghi `PlayerDay.challengeDoneAt` và cộng +20 XP.
- Chuỗi ngày theo kiến trúc §4.3, gồm 1 ngày nghỉ tự động mỗi tuần. **Không bán ngày nghỉ.**
- Nhắc: banner trong app lúc 19:00 nếu chưa chơi. Không email. Thông báo đẩy để Giai đoạn 2. Tắt được ở D4 bằng một chạm.

**Nghiệm thu:**
- Xong thử thách lúc 23:59 vẫn tính cho hôm đó, theo `occurredAt`, kể cả khi sync sau nửa đêm.
- Bỏ một ngày vẫn giữ chuỗi; bỏ hai ngày liên tiếp thì về 0.

### B4 · Cấp độ, XP & huy hiệu `/gamification` (gộp `/passport`) — [sửa] `src/app/gamification`, `src/lib/passport.ts`

- Bỏ HP khỏi giao diện và API (`/api/gamification/me` không còn `hp`).
- `/passport` chuyển hướng 308 về `/gamification#badges`.
- Huy hiệu tính lại từ dữ liệu, không lưu cờ “đã mở”:
  - giữ các huy hiệu lộ trình cũ;
  - thêm **Người khám phá** (10, 50, 100 game khác nhau);
  - thêm **Bền bỉ** (chuỗi 7, 30, 100 ngày);
  - thêm **Kỷ lục gia** (20 kỷ lục cá nhân);
  - thêm **Người dẫn đường** (3 người được mời đạt QUALIFIED; phần thưởng trang trí).
- Dữ liệu lấy từ `GET /api/player/me`; khách cũng xem được.

### B5 · Tổng kết tuần & năm `/me/recap` — [mới]

**Tổng kết tuần:**
- Trong app, xem từ thứ Hai cho tuần trước.
- Nội dung: số lượt, phút chơi, game chơi nhiều nhất, kỷ lục mới, kỹ năng tiến nhiều nhất và chuỗi ngày.
- Không email, không thông báo đẩy.

**Tổng kết năm:**
- Mở từ 15/12 đến 15/2 (để đi cùng Tết, C5).
- Có thẻ ảnh 1080×1920, chia sẻ qua C1 (`ShareLink.kind = 'RECAP'`).
- Ảnh dựng ở server bằng `next/og`, không chứa tên thật nếu người chơi không bật.

**Dữ liệu:** `PlayerDay`, `PlayerGameDay`, `PlayerSkillSnapshot`.

### B6 · Đặt trạng thái & viết đánh giá — [sửa] `GameStatusControls`, `ReviewForm`

- Trên điện thoại, form đánh giá mở dạng tấm trượt từ đáy.
- Gợi ý viết đánh giá sau lượt chơi xong thứ 3 của **cùng một game**, không hỏi sau lượt đầu. Tối đa 1 lần cho mỗi game.
- Cần đăng nhập. Nếu là khách thì mở A8 với câu chữ “Đăng nhập để đánh giá”.
- Điểm sao trung bình đi vào thành phần P của Q (E3), dùng trung bình Bayes với m = 50.

**Đã làm:** `reviewPromptDue` (lượt thứ 3 của cùng game, mỗi game một lần, không hiện cùng lúc với lời mời lưu tiến trình). Khách bấm “Viết đánh giá” được đưa đi đăng nhập rồi quay về `#reviews-section`. Trong `compute_quality`, P = trung bình của điểm hội đồng và điểm sao Bayes (tiên nghiệm là trung bình sao toàn kho, mặc định 3); chỉ có một nguồn thì dùng nguồn đó.

---

## C · Rủ bạn & lan truyền

### C1 · Bảng chia sẻ (Zalo đầu tiên) — [mới]

**Thứ tự nút:** Zalo → Messenger → Facebook → TikTok → Sao chép link. Trên điện thoại có thêm “Khác…” dùng `navigator.share`.

**Mỗi lần bấm một kênh tạo một `ShareLink`**, mã base62 10 ký tự sinh ở client. Link được lưu vào store `shares` và outbox. Server nhận qua `POST /api/share` (idempotent theo `code`).

**Link** có dạng `https://game9k.com/s/{code}`:
- Server render Open Graph đúng loại: ảnh thẻ kết quả, tên game và điểm, để Zalo và Facebook hiện preview đẹp.
- Sau đó chuyển hướng tới game, `/c/{code}` hoặc trang recap.

**Ghi nhận người được mời:**
- Lần đầu một trình duyệt **mới** (player được tạo trong 10 phút trước, chưa có sự kiện chơi) mở `/s/{code}`: tạo `Referral` với trạng thái `VISITED`.
- Lượt chơi xong đầu tiên chuyển sang `PLAYED`.
- Có hoạt động vào một ngày Việt Nam **khác** ngày đến chuyển sang `QUALIFIED`.

**Phần thưởng người mời:**
- Chỉ đồ trang trí: khung avatar, huy hiệu “Người dẫn đường”.
- Tối đa 5 lần thưởng mỗi tháng; lần thứ 6 trở đi là `REJECTED_CAP` (vẫn đếm vào K).
- Chỉ mở khi `QUALIFIED`.

**Chặn gian lận:**
- Tự mời mình (lộ ra khi gộp tài khoản) → `REJECTED_SELF`.
- Người đã có tài khoản từ trước → `REJECTED_EXISTING`.
- Một trình duyệt chỉ được ghi nhận 1 người mời (first-touch).

**Nghiệm thu:**
- Preview hiện đúng trên Zalo (thử bằng công cụ debug link của Zalo và Facebook).
- Bấm link khi chưa có UUID thì vẫn ghi nhận được, vì UUID được tạo ngay ở trang đích.

### C2 · Link thách đấu `/c/{code}` — [mới]

**Tạo:**
- Từ A4, nút “Thách bạn”, chỉ với game có `hasResultSdk`.
- Khách cũng tạo được.
- `ShareLink.kind = 'CHALLENGE'`, có `gameSlug`, `score` và `expiresAt` = 7 ngày.

**Người nhận:**
- Thấy “{biệt danh} đạt {điểm} ở {game}. Bạn vượt được không?” và nút **Nhận thách đấu**.
- Chơi xong thì A4 so với điểm thách. Kết quả ghi vào `ChallengeAttempt` (lấy điểm tốt nhất), kèm nút “Thách lại” để tạo link ngược.

**Hết hạn:** link vẫn mở được nhưng chỉ còn “Chơi game này”.

**Lịch sử:** cần đăng nhập, ở `/me/challenges`. Khách chỉ thấy link mình tạo trên máy này.

**Biệt danh:** khách dùng “Bạn của bạn”, người đăng nhập dùng biệt danh tự đặt. Không dùng tên thật mặc định. Người dưới 18 và người chưa khai năm sinh cũng hiện “Bạn của bạn”, như trên bảng xếp hạng (chủ dự án duyệt 23/12/2026; áp dụng cho mọi link chia sẻ, thách đấu và tổng kết).

**Chống gian lận:** điểm có cờ bất thường (`flags & 2`) không tạo được link thách.

### C3 · Nhóm bạn `/friends` — [sửa] từ Góc gia đình (`src/lib/gamification/family.ts`, `src/app/family`)

**Hai menu (chủ dự án yêu cầu 16/12/2026):** “Nhóm bạn” ở `/friends`, “Nhóm gia đình” ở `/family`. Cùng một cơ chế nhóm, phân biệt bằng `FriendGroup.kind` (`FRIENDS`, `FAMILY`), chọn khi tạo nhóm và không đổi. Mã mời dùng được ở cả hai trang, vào xong mở đúng trang của nhóm. Giới hạn 5 nhóm tính chung.

Nhóm gia đình có thêm ba việc, xem [06-nhom-gia-dinh.md](06-nhom-gia-dinh.md): ba mẹ đồng hành (giờ chơi, giới hạn mỗi ngày), gửi game cho nhau.

**Giới hạn:**
- Cần đăng nhập.
- Mỗi người tối đa 5 nhóm; mỗi nhóm tối đa 50 người.
- Mã mời 8 ký tự, chỉ lưu hash, hạn 24 giờ, tối đa 49 lượt dùng, thu hồi được.
- Mỗi nhóm chỉ có **một** mã còn hiệu lực tại một thời điểm, cả nhóm thấy cùng mã. Mã được tính lại từ id lời mời và AUTH_SECRET (HMAC), nên không cần lưu mã gốc. Chỉ khi mã hết hạn, hết lượt hoặc bị thu hồi mới tạo được mã mới; các mã cũ còn mở bị đóng lúc đó. (16/12/2026)
- Có QR như mã gia đình cũ.

**Thấy được:** biệt danh, chuỗi ngày, XP tuần này và kỷ lục ghim. Không nhắn tin, không thấy thời gian chơi. Mỗi người tự tạm dừng chia sẻ bằng `sharePaused`.

**Bảng xếp hạng tuần trong nhóm:** theo XP tuần, reset thứ Hai.

**Dưới 18 tuổi:** chỉ vào nhóm bằng mã mời, không có danh sách nhóm công khai (vốn không có).

**Chuyển dữ liệu cũ:** mỗi `FamilyLink` thành một nhóm 2 người tên “Gia đình”. `FamilyInvite` còn hạn thì bỏ, người dùng tạo mã mới.

**Giới hạn và đua:** kiểm tra số thành viên trong transaction có khoá dòng `FriendGroup` (`SELECT … FOR UPDATE`).

**Nghiệm thu:**
- Thành viên thứ 51 bị từ chối với thông báo rõ.
- Rời nhóm thì biến mất khỏi bảng ngay.
- Chủ nhóm rời thì quyền chủ chuyển cho thành viên vào sớm nhất. Nhóm hết người thì xoá.

### C5 · Sự kiện Giáng Sinh 2026 `/events/christmas-2026` — [mới]

Chủ dự án chốt 15/12/2026: sự kiện đầu tiên là Giáng Sinh 2026, không nhà tài trợ, không giải thưởng (thay cho Tết 2027 trong bản trước).

**Thời gian:** 18/12 → 31/12/2026 (14 ngày, giờ Việt Nam). Banner trang chủ hiện từ 7 ngày trước khi bắt đầu đến hết ngày cuối.

**Nội dung:**
- Mỗi ngày một thử thách B3 với game Giáng Sinh hoặc mùa đông, nhãn tuổi ALL, xoay vòng kỹ năng. Lịch nằm trong `DailyChallenge` (migration `20261215210000_christmas_2026_challenges`); quản trị đổi game của một ngày như mọi thử thách khác.

| Ngày | Game | Mục tiêu |
|---|---|---|
| 18/12 | Christmas Matching Game | 3 lượt |
| 19/12 | Santa Run | 10 phút |
| 20/12 | Christmas Match 3 | 3 lượt |
| 21/12 | Christmas Mysteries | 10 phút |
| 22/12 | Rotate Puzzle - Winter Fun | 10 phút |
| 23/12 | Santa Gift Breaker | 3 lượt |
| 24/12 | Christmas Buster | 10 phút |
| 25/12 | Christmas Brain Teasers | 3 lượt |
| 26/12 | Winter Blast | 3 lượt |
| 27/12 | Downhill Christmas Dash | 3 lượt |
| 28/12 | Christmas Merge | 10 phút |
| 29/12 | Jewel Christmas Story | 3 lượt |
| 30/12 | Christmas Fishing | 10 phút |
| 31/12 | Jewel Christmas Mania | 3 lượt |

- **Lịch 14 ô:** ngày đã qua và hôm nay hiện game, dấu ✓ và điểm; ngày chưa tới hiện hộp quà “Chưa mở” (không lộ game trước).
- **Điểm sự kiện:** +100 khi hoàn thành thử thách của ngày; +10 mỗi lượt chơi trong ngày, tối đa +50/ngày. Tính từ `PlayerDay` (`challengeDoneAt`, `rounds`), không lưu thêm bảng.
- **Bảng nhóm bạn:** mỗi nhóm C3 một bảng, xếp theo điểm sự kiện. Chỉ thành viên nhóm xem được (cần đăng nhập), không có bảng công khai, nên thành viên dưới 18 tuổi không lộ ra ngoài nhóm. Thành viên tạm dừng chia sẻ chỉ hiện biệt danh.
- **Huy hiệu “Giáng Sinh 2026”:** hoàn thành thử thách ít nhất 10/14 ngày. Huy hiệu tính lại từ dữ liệu (B4), chỉ hiện trong danh sách huy hiệu từ ngày 18/12.

**API:** `GET /api/events/{slug}` trả lịch, thử thách hôm nay, điểm của người chơi (khách hoặc tài khoản) và bảng nhóm bạn (chỉ tài khoản).

**Không có:** giải thưởng, phí tham gia, cá cược, quay số hay hộp quà ngẫu nhiên. Điểm không đổi được ra thứ gì.

**Nghiệm thu:** banner hiện từ 11/12; trang hiện đúng giai đoạn (sắp bắt đầu, đang diễn ra, đã kết thúc); hoàn thành thử thách ngày → ô lịch có ✓ và +100 điểm trong vài giây; ngày chưa tới không lộ game; bảng nhóm không hiện điểm của người tạm dừng chia sẻ.

---

## D · Tài khoản & người dưới 18 tuổi

### D1 · Đăng nhập `/auth/sign-in` — [sửa] `src/lib/auth/authConfig.ts`, trang sign-in

- **Thêm Zalo** và đặt lên đầu:
  - Dùng Zalo OAuth v4 (PKCE), viết provider tuỳ biến cho Auth.js.
  - Lấy `id`, `name`, `picture`; **không** xin số điện thoại.
  - Cần `AUTH_ZALO_ID` và `AUTH_ZALO_SECRET` (App ID và Secret từ developers.zalo.me).
- Sau đó là Google. Discord và Steam đưa vào “Cách khác”. Magic-link email ẩn ở Giai đoạn 1 (D2).
- Câu dẫn: “Giữ kỷ lục và chuỗi ngày của bạn trên mọi máy”.
- Ngay sau lần đăng nhập đầu tiên chạy luồng liên kết hoặc gộp (kiến trúc §3.4), rồi tới D3 nếu chưa có năm sinh.
- `callbackUrl` giữ nguyên cơ chế `safeReturnPath` hiện có.

**Nghiệm thu:**
- Đăng nhập xong quay đúng trang trước.
- Tiến trình khách đã nằm trong tài khoản.
- Không có provider nào bị lỗi kéo hỏng các provider khác (giữ `buildProviders`).

### D3 · Năm sinh & giới hạn giờ dưới 18 tuổi — [mới]

**Hỏi năm sinh:**
- Một lần, ngay sau lần đăng nhập đầu, bằng tấm trượt không có nút đóng ngoài “Xác nhận”.
- Chọn năm từ danh sách (không cần ngày, tháng).
- Lưu `User.birthYear` và `birthYearSetAt`.
- Sửa được 1 lần trong 30 ngày. Sửa từ dưới 18 thành trên 18 cần quản trị duyệt, để tránh lách giới hạn.

**Tuổi:** `năm hiện tại − birthYear`, làm tròn về phía an toàn: người sinh năm 2008 coi là dưới 18 cho tới hết năm 2026.

**Giới hạn cứng (Nghị định 147) cho tài khoản dưới 18 tuổi:**
- 60 phút mỗi game mỗi ngày.
- 180 phút mỗi ngày trên toàn Game9K.

**Cách tính:**
- Client đếm theo A3 và chặn ngay khi đủ, kể cả offline.
- Server kiểm tra ở `GET /api/player/me` và khi mở `/play/[id]`, bằng tổng `PlayerGameDay`/`PlayerDay` của **tất cả máy**. Server thắng nếu số lớn hơn.

**Nhắc:**
- Còn 10 phút: “Còn 10 phút cho hôm nay”.
- Hết giờ: màn nghỉ, kèm gợi ý xem tổng kết (B5). Không có nút “chơi thêm”.

**Khách** (sửa 19/12/2026, chủ dự án duyệt; chi tiết ở `50-hoi-tuoi-khach.md`):
- Chơi đủ 10 phút thì thẻ kết quả hỏi "Bạn bao nhiêu tuổi?" (Dưới 13 / 13–15 / 16–17 / 18+ / Không muốn nói / Đóng). Không hỏi trước hay giữa ván. Bỏ qua thì hỏi lại sau ít nhất 24 giờ, ở ván đầu tiên của ngày, tối đa 3 lần; sau đó chỉ còn mục "Tuổi của bạn" trong menu.
- Khoảng tuổi chỉ lưu trên máy (`localStorage`), không gửi đi, không vào sự kiện đo hay outbox, không API nào đọc.
- Khách dưới 18: giới hạn cứng như tài khoản dưới 18, chỉ đếm trên máy. Khách 18+: không giới hạn. Chưa biết tuổi: chơi 60 phút liền thì Chip nhắc nghỉ mắt bằng một dòng, không khoá game.
- Đăng nhập: khoảng tuổi không được gửi lên, D3 vẫn hỏi năm sinh, năm sinh tài khoản thắng.

**Kèm theo với tài khoản dưới 18:** hồ sơ riêng tư, ẩn game 18+, không quảng cáo cá nhân hoá, chỉ vào nhóm bằng mã mời.

**Trang `/me/time`:** phút đã chơi hôm nay theo từng game và tổng; lịch sử 7 ngày.

**Nghiệm thu:**
- Chơi 60 phút ở máy A rồi sang máy B cùng tài khoản: game đó bị chặn ở máy B.
- Đổi giờ máy không vượt được giới hạn, vì server dùng giờ nhận khi giờ máy lệch.

---

## E · Phần hệ thống dùng chung cho Giai đoạn 1

| Việc | Ghi chú |
|---|---|
| `GET /api/player/me`, `POST /api/player/register`, `POST /api/player/sync`, `POST /api/player/link` | [mới] Kiến trúc §3–4. |
| `GET /api/shelves`, `POST /api/share`, `GET /s/[code]`, `GET /c/[code]` | [mới] A1, C1, C2. |
| Job đêm (Vercel Cron, 02:00 giờ Việt Nam) | Tính Q (E3), điểm kỹ năng tuần (B2), dọn guest không hoạt động, `Referral` QUALIFIED và thưởng. |
| E5 Thống kê | Thêm K, K chặt, phễu chia sẻ theo kênh, D1/D7/D30 theo nguồn. |
| Chuyển dữ liệu | localStorage → IndexedDB (client, một lần); `FamilyLink` → `FriendGroup` (server, một lần); seed `GameCuration` 444 game. |

## F · Thứ tự làm

1. Database và lớp đồng bộ (kiến trúc): register, sync, link, me, IndexedDB và outbox.
2. A3 đo giờ chơi, A4 thẻ kết quả, A8 lời nhắc lưu, B4 bỏ HP.
3. B3 thử thách và chuỗi ngày, A1 kệ.
4. C1 chia sẻ và C2 thách đấu (đo K từ tuần đầu).
5. D1 Zalo, D3 năm sinh và giới hạn giờ.
6. C3 nhóm bạn, B2 kỹ năng, B5 tổng kết, A2/A5 Q và seed curation.
7. C5 Tết, nếu đủ điều kiện.

Cần chủ dự án cung cấp:

- Zalo App ID và Secret.
- Quyền thêm biến môi trường trên Vercel.
- Ý kiến luật sư cho 4 câu hỏi trong tài liệu duyệt thiết kế.
