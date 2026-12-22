# 68. Chip Tô Rừng · chương "Phủ chất liệu"

Lập ngày 22/12/2026. Nhánh `claude/forest-reveal-materials`. Người làm: phiên tự động (chủ dự án vắng mặt).

Chủ dự án chọn **hướng A** trong [tài liệu 67](67-xuong-to-cua-chip.md) (§2, §4A): thêm một chương mới vào **Chip Tô Rừng** (`g9k-forest-reveal`, [tài liệu 65](65-game-to-hien-hinh.md)), **không** làm game 3D riêng. Không có game mới trên kệ, không có migration: game đã có dòng `GameCuration`.

Ảnh: [`docs/screenshots/forest-reveal-materials/`](../screenshots/forest-reveal-materials/) (§5).

## 1. Cách chơi

- Chương **Phủ chất liệu** gồm **6 tranh**. Mỗi vùng có chấm nhận đúng **một chất liệu**; chấm mang **hình của chất liệu** đó (vòng gỗ, viên sỏi, chiếc lá, giọt nước, ba ngọn cỏ, bông tuyết) trên nền màu của nó.
- Dưới bàn là **thanh quả cầu chất liệu** (chỉ những chất liệu tranh có dùng, 3 quả mỗi tranh). Chọn một quả cầu, rồi chạm hoặc kéo qua các chấm cùng hình. Chấm của chất liệu đang chọn to hơn và có viền cam. Mỗi quả cầu đếm số chấm còn lại; phủ xong một chất liệu thì tự chuyển sang chất liệu còn chấm.
- **Chạm sai vẫn +5 giây** như luật cũ: chạm vùng không chấm, hoặc chạm chấm của chất liệu khác với quả cầu đang chọn (quả cầu đúng nhún lên để chỉ chỗ). Kéo ngón tay chỉ phủ chấm của chất liệu đang chọn, bỏ qua chấm khác (không phạt). Chạm vùng đã phủ để bỏ phủ.
- Phủ xong: con vật hiện ra **như kính màu nhiều chất liệu** (mỗi phần một chất liệu, đường hoa văn và đường nối giữa hai chất liệu là nét chì đậm, một vệt sáng chéo như mặt kính, mắt để trắng), rồi pháo giấy, tên con vật.
- **Thẻ "Bạn có biết?"**: câu kiến thức về con vật như cũ, thêm **một câu về chất liệu** trong môi trường sống của nó, kèm quả cầu chất liệu đó.
- Sau đó tìm 2 trái tim như mọi tranh.

**Vì sao vùng không bao giờ có hai chất liệu**: mỗi phần của hình con vật (thân, đầu, chân…) được gán một chất liệu (`mats` trong `ART`, một chữ cho một phần như chuỗi `paint` sẵn có). Đường ranh giữa hai chất liệu được tính từ đường viền của từng phần (lấy mẫu hai bên đường viền, giữ đoạn nào hai bên khác chất liệu) và thêm vào tranh như một nét hoa văn, chỉ cắt bên trong con vật. Test kiểm hơn 99% điểm ảnh của mọi vùng khớp chất liệu của vùng (thực đo: 100%).

## 2. Tranh, chất liệu, câu kiến thức

Dùng lại các con vật đã được duyệt trong game (không tranh thô: cừu, dê núi, bò Tây Tạng, báo tuyết vẫn bị loại). Hoa văn là hoa văn của môi trường sống, hạt giống mới.

| # | id | Con vật | Hoa văn | Chất liệu (số chấm) | Câu chất liệu |
|---|---|---|---|---|---|
| 1 | `mat-chip` | Cáo Chip | rừng | gỗ 12, tuyết 5, đá 2 | tuyết |
| 2 | `mat-squirrel` | Sóc | rừng | gỗ 10, lá 10, đá 2 | lá |
| 3 | `mat-bear` | Gấu nâu | rừng | gỗ 12, đá 10, tuyết 2 | gỗ |
| 4 | `mat-horse` | Ngựa | đồng cỏ | gỗ 7, đá 9, cỏ 6 | cỏ |
| 5 | `mat-turtle` | Rùa | sông | đá 6, cỏ 9, nước 8 | đá |
| 6 | `mat-seal` | Hải cẩu | biển | đá 17, tuyết 6, nước 2 | nước |

Đủ sáu chất liệu: **gỗ, đá, lá, nước, cỏ, tuyết** (id `wood`, `stone`, `leaf`, `water`, `grass`, `snow`). Vân từ bộ vân chung: `wood`, `stone`, `leaf`, `water`, `snow` giữ bảng màu mặc định; `grass` đổi sang xanh vàng đồng cỏ để khác `leaf`.

**Sáu câu kiến thức** (tiếng Việt và tiếng Anh trong `forest-reveal-materials.js`). Chọn điều sách giáo khoa và tài liệu phổ biến khoa học đều ghi, viết thận trọng:

1. **Tuyết**: Tuyết mới rơi phần lớn là không khí kẹt giữa các tinh thể băng, nên giữ nhiệt rất tốt: dưới lớp tuyết dày, mặt đất ấm hơn nhiều so với gió lạnh bên trên. (Tuyết mới có khối lượng riêng khoảng 50–200 kg/m³ so với 917 kg/m³ của băng, tức phần lớn thể tích là không khí; không ghi con số chính xác vì tuỳ loại tuyết.)
2. **Lá**: Lá cây có màu xanh vì chất diệp lục hấp thụ nhiều ánh sáng đỏ và xanh lam để quang hợp, còn ánh sáng xanh lục bị hắt lại.
3. **Gỗ**: Ở nơi có mùa rõ rệt, mỗi năm thân cây lớn thêm một lớp gỗ; cắt ngang thân sẽ thấy các vòng năm, đếm vòng là biết tuổi cây. (Ghi "ở nơi có mùa rõ rệt" vì cây vùng nhiệt đới ẩm thường không có vòng năm rõ.)
4. **Cỏ**: Cỏ mọc lên từ phần gốc sát mặt đất chứ không phải từ ngọn, nên bị ngựa gặm hay bị cắt vẫn mọc lại. (Mô phân sinh của cỏ nằm ở gốc lá và cổ rễ.)
5. **Đá**: Sỏi dưới lòng sông tròn và nhẵn vì dòng nước cuốn chúng va vào nhau và cọ với cát suốt nhiều năm. (Mài mòn cơ học.)
6. **Nước**: Nước nở ra khoảng 9% khi đóng băng, nên băng nhẹ hơn nước và nổi lên; nhiều loài hải cẩu lên tảng băng trôi để nghỉ. (917 so với khoảng 1000 kg/m³.)

## 3. Điểm, lượt, tiến độ

- **Điểm và lượt không đổi**: `round_start` một lần ở lần chạm đầu, `round_end(điểm)` đúng một lần khi xong tim hoặc bỏ qua, `round_end()` không điểm khi rời tranh giữa chừng. Cùng công thức `ForestCore.score` (cao hơn là tốt hơn), cùng sao. Mã chương chất liệu không gọi `G9K`.
- **Tranh của ngày** vẫn lấy từ 24 tranh cũ (cùng một tranh cho mọi người như trước), **Thách bạn** chạy như cũ vì dựa vào `round_end` có điểm.
- **Tiến độ** lưu trong cookie `g9k_forest` như cũ, khoá `mat-<con vật>` (`mat-chip`…), không trùng khoá cũ (`chip`, `rabbit`…). Bộ đọc giữ mọi khoá cũ; test chạy chính hàm `loadSave` của trang trên một cookie kiểu cũ và kiểm từng mục còn nguyên. Bản game cũ (nếu trình duyệt còn cache) đọc cookie mới sẽ bỏ qua các khoá `mat-…` lạ như nó vốn làm.
- Mở khoá theo danh sách riêng của chương: 3 tranh đầu mở sẵn, giải tranh k mở tới k+3. Chương mới không làm thay đổi mở khoá của 24 tranh cũ.
- Mở chương: thẻ **"Phủ chất liệu · Mới"** cạnh "Tranh của ngày" ở đầu bảng chọn tranh, mục riêng ở cuối bảng, nút ở cột bên (máy tính), và địa chỉ `?materials=0…5`.

## 4. Tải và vân

| | Trước | Sau |
|---|---|---|
| Tải đầu (trang, `shell.css`, `g9k.js`, `shell.js`, `fx.js`, `animal-shapes.js`, lõi, giao diện) | 139 785 byte (45 245 gzip) | 145 813 byte (47 141 gzip) |
| Khi mở chương | — | `forest-reveal-materials.js` 27,1 kB (9,1 kB gzip) + `procedural-textures.js` 24 kB (7,9 kB gzip, dùng chung, đã có trong cache nếu người chơi từng mở game 3D) |

- **Tải đầu tăng 6,0 kB (1,9 kB gzip)**, không phải 0: phần móc nối trong `forest-reveal.js` (thẻ chương trong bảng chọn tranh, dòng tiến độ, lớp phủ theo chất liệu trong vòng vẽ) và danh sách 6 tranh trong lõi (để đọc tiến độ khi chưa nạp chương). Mọi phần còn lại (chất liệu, đường nối, vẽ kính màu, quả cầu, CSS của chương, câu kiến thức) ở tệp riêng nạp bằng thẻ `<script>` khi mở chương. Không thêm thẻ `<script>` nào vào trang; vẫn dưới ngưỡng 150 kB / 50 kB gzip của test.
- **Vân** lấy từ bộ vân chung (tài liệu 66), không viết bộ thứ hai. Thêm vào lõi một hàm `G9KTex.canvas(name, opts)` trả về **canvas thuần** (lặp liền mép) cho game 2D dùng `ctx.createPattern`, không cần three.js; resolve `null` khi vân tắt. Bản `public/g/procedural-textures.js` build lại bằng `node tools/textures/build-procedural-textures.mjs` (test so từng byte).
- **Cỡ vân**: `G9KTex.pickSize(512)`: 256 trên điện thoại và máy yếu, 512 trên máy tính. Vẽ dần từng lát ≤ 8 ms như các game 3D (đo ở Chromium: 3 vân 256 px, 92 ms chia 11 lát, lát dài nhất 9,4 ms).
- **`?tex=off`** (hoặc `localStorage["g9k-tex"] = "off"`): không nạp `procedural-textures.js`. Mỗi chất liệu có **màu phẳng thay thế** (gỗ nâu cam, đá xám ấm, lá xanh lục, nước xanh dương, cỏ xanh vàng, tuyết trắng xanh) nên tranh vẫn là kính màu nhiều màu: [all-pictures-tex-off.webp](../screenshots/forest-reveal-materials/all-pictures-tex-off.webp). Trong lúc vân đang vẽ, game cũng dùng các màu này.
- Vẽ: mỗi chất liệu một lớp mặt nạ 500×625, phủ vân ở độ phân giải thật của màn hình (theo `devicePixelRatio`), chỉ ghép lại khi có vùng vừa đổi.

## 5. Ảnh (Playwright, 390×844 cảm ứng và 1440×900, tỉ lệ điểm ảnh 2)

Sinh bằng `node tools/games/forest-materials-shots.mjs` (tự phục vụ `public/`, không mạng).

| | Chọn chương | Đang phủ | Tranh xong | Thẻ kiến thức | Kết quả |
|---|---|---|---|---|---|
| 390×844 | [ảnh](../screenshots/forest-reveal-materials/phone-1-chapters.webp), [mục chương](../screenshots/forest-reveal-materials/phone-1b-chapter-pictures.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-2-covering.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-3-finished.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-4-fact.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-5-result.webp) |
| 1440×900 | [ảnh](../screenshots/forest-reveal-materials/desktop-1-chapters.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-2-covering.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-3-finished.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-4-fact.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-5-result.webp) |

Tờ gộp 6 tranh mới: [all-pictures.webp](../screenshots/forest-reveal-materials/all-pictures.webp) (có vân), [all-pictures-tex-off.webp](../screenshots/forest-reveal-materials/all-pictures-tex-off.webp) (tắt vân).

Đã tự xem lại: bàn chân trước của sóc ban đầu là đá, thu nhỏ trông như một hòn đá rời bên cạnh: đổi sang gỗ. Lần chụp đầu, dòng hướng dẫn đổi từ một sang hai dòng làm bàn tranh dịch xuống giữa chừng (chấm lệch chỗ chạm): dòng hướng dẫn của chương nay luôn cao hai dòng nên bàn không bao giờ dịch.

## 6. Số liệu cho cổng 5: tỉ lệ chọn chương chất liệu

**Brief nói mã tranh đã có trong `round_start`: không đúng.** `G9K.roundStart()` không mang dữ liệu nào (`{ type: 'g9k:round_start' }`), trang chơi ghi `PlayEvent` với `type = 'ROUND_START'`, `gameSlug`, `day`, `occurredAt`; bảng `PlayEvent` **không có cột nào cho tranh hay chương** (chỉ `score`, `durationMs`). Vì vậy **hiện chưa đọc được tỉ lệ chọn chương chất liệu từ `PlayEvent`**. Điểm cũng không tách được: cùng công thức, cùng khoảng điểm.

Theo yêu cầu "không thêm theo dõi mới trước khi người chơi đồng ý", phiên này **không thêm gì**. Việc cần chủ dự án quyết (đề xuất, chưa làm):

1. SDK: `G9K.roundStart({ level: 'mat-chip' })`, chỉ nhận chuỗi id tiếng Anh ≤ 32 ký tự khớp `^[a-z0-9-]+$` (id tranh, không phải dữ liệu người chơi). Trang chơi chỉ chuyển tiếp khi người chơi đã đồng ý số liệu sử dụng như các sự kiện khác.
2. Một migration thêm cột `"levelKey" varchar(32) NULL` vào `PlayEvent` (theo `CLAUDE.md`: một migration, test PGlite, chủ dự án duyệt trước khi áp).
3. Khi đã có cột, tỉ lệ đọc như sau (mỗi chương chia cho số tranh của chương, để 6 tranh so được với 5–6 tranh của chương thường):

```sql
-- Lượt bắt đầu theo chương của Chip Tô Rừng, 21 ngày gần nhất.
SELECT CASE WHEN "levelKey" LIKE 'mat-%' THEN 'materials'
            WHEN "levelKey" ~ '^d[0-9]{8}$' THEN 'daily'
            ELSE 'chapters' END            AS nhom,
       count(*)                            AS luot,
       count(DISTINCT "playerId")          AS nguoi
FROM "PlayEvent"
WHERE "gameSlug" = 'g9k-forest-reveal' AND type = 'ROUND_START' AND day >= current_date - 21
GROUP BY 1;
-- Tín hiệu 2 của tài liệu 67 §5: người chơi đã từng mở chương chất liệu / người chơi của game,
-- và lượt mỗi tranh của chương chất liệu so với lượt mỗi tranh của 5 chương thường.
```

Cho tới khi đó, chỉ đọc được số chung của cả game (lượt, thời gian chơi, D1) như mọi game khác.

## 7. Kiểm tra

- `tests/player/forest-reveal-materials.test.ts`: 6 tranh dùng con vật đã duyệt, đủ 6 chất liệu, id tiếng Anh; **mọi tranh mới tô được hết** (8–45 chấm, chấm phủ > 90% con vật, chạm vào chấm trúng vùng của nó, mỗi chất liệu ít nhất 2 chấm); **chất liệu đúng với gợi ý** (chấm mang chất liệu của phần con vật dưới nó, > 99% điểm ảnh của mỗi vùng khớp); câu kiến thức hai thứ tiếng, đúng chất liệu của tranh; **tiến độ cũ vẫn đọc được** (chạy hàm đọc của trang trên cookie cũ); một `round_start`, một `round_end` có điểm, cùng công thức điểm, chọn sai chất liệu là lỗi +5 giây; tải đầu không thêm thẻ script, chương và vân nạp khi mở, tôn trọng `?tex=off`, có màu thay thế; **không gọi mạng**, không địa chỉ ngoài, không quảng cáo hay quay thưởng, "Chip" không dấu.
- `tests/mobile/reveal-games.test.mjs`: thêm một bài cho chương chất liệu ở 390×844 cảm ứng và 1440×900, chạy trên engine do CI chọn (`ENGINES`, `launch(engine)`): không cuộn ngang, mọi nút ≥ 44 px, chọn sai chất liệu tính 1 lỗi, chơi hết tranh, đúng một `round_start` và một `round_end` có điểm, không lỗi trang.
- Nút: quả cầu 64–88 × 66 px; chữ trên quả cầu và thẻ kiến thức ≥ 14 px.

## 8. Chưa đạt, việc sau

- **Tỉ lệ chọn chương chưa đọc được** từ `PlayEvent` (§6): cần chủ dự án quyết thêm mã tranh vào `round_start` và một migration.
- **Tải đầu tăng 1,9 kB gzip** (§4), không đúng "không tăng" theo nghĩa chặt.
- Thẻ "Phủ chất liệu · Mới" đặt ở đầu bảng chọn tranh: dễ thấy nhưng làm tỉ lệ chọn chương này cao hơn nếu so thẳng với các chương ở dưới; khi đọc tín hiệu ở §6 cần nhớ điều này (hoặc bỏ chữ "Mới" sau 7 ngày).
- Vài chất liệu chỉ có 2 chấm trong một tranh (đá ở Cáo Chip và Sóc, tuyết ở Gấu, nước ở Hải cẩu).
- Hình con vật hiện ra vẫn đơn giản (hình khối cơ bản), kém tranh vẽ tay của game tô màu top; chưa so ảnh cạnh ảnh với game top (mạng chặn Poki/CrazyGames).
- Chỉ thử Chromium; WebKit sẽ chạy trên CI (`MOBILE_ENGINES`). Chữ trong game có tiếng Việt và tiếng Anh như phần còn lại của game.
