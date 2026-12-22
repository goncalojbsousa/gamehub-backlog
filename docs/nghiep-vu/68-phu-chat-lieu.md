# 68. Chip Tô Rừng · chương "Phủ chất liệu"

Lập ngày 22/12/2026. Nhánh `claude/forest-reveal-materials`. Người làm: phiên tự động (chủ dự án vắng mặt).

Chủ dự án chọn **hướng A** trong [tài liệu 67](67-xuong-to-cua-chip.md) (§2, §4A): thêm một chương mới vào **Chip Tô Rừng** (`g9k-forest-reveal`, [tài liệu 65](65-game-to-hien-hinh.md)), **không** làm game 3D riêng. Không có game mới trên kệ, không có migration: game đã có dòng `GameCuration`.

Ảnh: [`docs/screenshots/forest-reveal-materials/`](../screenshots/forest-reveal-materials/) (§5).

## 1. Cách chơi

- Chương **Phủ chất liệu** gồm **6 tranh**. Mỗi tranh là **con vật đứng trong môi trường sống của nó**: Cáo Chip trên tuyết có đá, gấu bên khúc gỗ đổ trên nền cỏ, rùa bơi trong sông với sỏi bên bờ, hải cẩu nằm trên tảng băng giữa biển…
- Vùng có chấm nằm cả trên con vật lẫn trong cảnh. Mỗi vùng nhận đúng **một chất liệu**, và chấm mang **hình của chất liệu** đó trên nền màu của nó: vòng gỗ, viên sỏi, chiếc lá, giọt nước, ba ngọn cỏ, bông tuyết.
- Dưới bàn là **thanh quả cầu chất liệu**, gồm 3 quả: đúng những chất liệu tranh có dùng. Chọn một quả cầu, rồi chạm hoặc kéo qua các chấm cùng hình.
  - Chấm của chất liệu đang chọn to hơn và có viền cam.
  - Mỗi quả cầu đếm số chấm còn lại. Phủ xong một chất liệu thì game tự chuyển sang chất liệu còn chấm.
- **Chạm sai vẫn +5 giây** như luật cũ. Chạm sai gồm chạm vùng không chấm, và chạm chấm của chất liệu khác với quả cầu đang chọn; khi đó quả cầu đúng nhún lên để chỉ chỗ.
  - Kéo ngón tay chỉ phủ chấm của chất liệu đang chọn, bỏ qua chấm khác mà không phạt.
  - Chạm vào vùng đã phủ để bỏ phủ.
- Phủ xong, cả tranh hiện ra **như kính màu nhiều chất liệu**: con vật, mặt đất, đá, nước, lá, mỗi mảnh một chất liệu; nét chì đậm ở ranh giới; một vệt sáng chéo như mặt kính; mắt để trắng. Sau đó có pháo giấy và tên con vật.
- **Thẻ "Bạn có biết?"** giữ câu kiến thức về con vật như cũ, thêm **một câu về chất liệu** của cảnh, kèm quả cầu của chất liệu đó.
- Sau đó tìm 2 hình trái tim giấu trong hoa văn như mọi tranh.

### Luật vẽ (sau góp ý của phiên cha, 22/12/2026)

- **Con vật giữ màu lông của chính nó.**
  - Thân, đầu, đuôi là **gỗ nhuộm theo màu lông**: cam cho cáo, nâu đỏ cho sóc, nâu cho gấu và ngựa, xám xanh cho hải cẩu.
  - Chân, tai, bờm là **cùng thứ gỗ đó nhưng sẫm hơn**.
  - Phần lông trắng (ngực Cáo Chip, bụng hải cẩu) là **tuyết**.
  - Chỉ **mai rùa là đá**; da rùa là cỏ.
  - Không con vật nào có bộ phận bằng đá, lá hay nước. Test kiểm luật này.
- **Thớ gỗ chạy theo chiều dài thân**: vân gỗ của bộ vân chung có thớ dọc, nên khi phủ được xoay 90°.
- **Hoa văn cũ không cắt ngang con vật nữa.** Trong con vật chỉ có nét ranh giới giữa hai chất liệu. Cảnh được chia thành ô kính bằng vài nét xiên đều nhau, cộng một đường sóng ở chỗ nước sâu. Hoa văn của chương (thân bạch dương, sóng…) vẫn chạy ở phần giấy quanh tranh.
- **Mỗi chất liệu có ít nhất 4 chấm** trong một tranh (test kiểm).
- **Không vùng nào có hai chất liệu.** Lõi tô lại từng phần của tranh lên lưới 500×625 và kẻ nét ở mọi chỗ hai chất liệu gặp nhau. Ngoài ra có đường ranh vẽ bằng vector để nhìn sắc nét. Test kiểm hơn 99% điểm ảnh của mỗi vùng khớp chất liệu của vùng; thực đo là 100%.

## 2. Tranh, chất liệu, câu kiến thức

Dùng lại các con vật đã được duyệt trong game. Các tranh thô (cừu, dê núi, bò Tây Tạng, báo tuyết) vẫn bị loại. Phần giấy quanh tranh dùng hoa văn của môi trường sống, với hạt giống mới.

| # | id | Con vật | Cảnh | Chất liệu (số chấm) | Câu chất liệu |
|---|---|---|---|---|---|
| 1 | `mat-chip` | Cáo Chip | mặt tuyết, 4 tảng đá | gỗ 6, tuyết 7, đá 7 | tuyết |
| 2 | `mat-squirrel` | Sóc | nền cỏ, 5 chiếc lá phía trên | gỗ 5, lá 5, cỏ 6 | lá |
| 3 | `mat-bear` | Gấu nâu | nền cỏ, khúc gỗ đổ, 4 tảng đá | gỗ 8, cỏ 7, đá 7 | gỗ |
| 4 | `mat-horse` | Ngựa | đồng cỏ, 4 hòn đá | gỗ 8, cỏ 6, đá 5 | cỏ |
| 5 | `mat-turtle` | Rùa | dòng sông, 5 viên sỏi bên bờ | đá 6, cỏ 4, nước 12 | đá |
| 6 | `mat-seal` | Hải cẩu | tảng băng tuyết, nước biển, khúc gỗ trôi | gỗ 6, tuyết 9, nước 13 | nước |

Cả sáu chất liệu đều có mặt: **gỗ, đá, lá, nước, cỏ, tuyết** (id `wood`, `stone`, `leaf`, `water`, `grass`, `snow`). Vân lấy từ bộ vân chung:

- `stone`, `leaf`, `water`, `snow` giữ bảng màu mặc định.
- `grass` đổi sang xanh vàng đồng cỏ để khác `leaf`.
- `wood` mỗi tranh một bảng màu theo màu lông của con vật.

**Sáu câu kiến thức** có ở cả tiếng Việt và tiếng Anh trong `forest-reveal-materials.js`. Mỗi câu là điều mà sách giáo khoa và tài liệu phổ biến khoa học đều ghi, viết thận trọng:

1. **Tuyết**: Tuyết mới rơi phần lớn là không khí kẹt giữa các tinh thể băng, nên giữ nhiệt rất tốt: dưới lớp tuyết dày, mặt đất ấm hơn nhiều so với gió lạnh bên trên.
   - Căn cứ: tuyết mới có khối lượng riêng khoảng 50–200 kg/m³, so với 917 kg/m³ của băng, tức phần lớn thể tích là không khí. Câu không ghi con số chính xác vì tuỳ loại tuyết.
2. **Lá**: Lá cây có màu xanh vì chất diệp lục hấp thụ nhiều ánh sáng đỏ và xanh lam để quang hợp, còn ánh sáng xanh lục bị hắt lại.
3. **Gỗ**: Ở nơi có mùa rõ rệt, mỗi năm thân cây lớn thêm một lớp gỗ; cắt ngang thân sẽ thấy các vòng năm, đếm vòng là biết tuổi cây.
   - Ghi "ở nơi có mùa rõ rệt" vì cây vùng nhiệt đới ẩm thường không có vòng năm rõ.
4. **Cỏ**: Cỏ mọc lên từ phần gốc sát mặt đất chứ không phải từ ngọn, nên bị ngựa gặm hay bị cắt vẫn mọc lại.
   - Căn cứ: mô phân sinh của cỏ nằm ở gốc lá và cổ rễ.
5. **Đá**: Sỏi dưới lòng sông tròn và nhẵn vì dòng nước cuốn chúng va vào nhau và cọ với cát suốt nhiều năm.
   - Căn cứ: mài mòn cơ học.
6. **Nước**: Nước nở ra khoảng 9% khi đóng băng, nên băng nhẹ hơn nước và nổi lên; nhiều loài hải cẩu lên tảng băng trôi để nghỉ.
   - Căn cứ: khối lượng riêng của băng là 917 kg/m³, của nước khoảng 1000 kg/m³.

## 3. Điểm, lượt, tiến độ

- **Điểm và lượt không đổi.**
  - `round_start` gửi một lần, ở lần chạm đầu.
  - `round_end(điểm)` gửi đúng một lần, khi tìm xong tim hoặc bỏ qua.
  - Rời tranh giữa chừng thì gửi `round_end()` không điểm.
  - Điểm dùng cùng công thức `ForestCore.score` (cao hơn là tốt hơn), cùng cách tính sao.
  - Mã chương chất liệu không gọi `G9K`.
- **Tranh của ngày** vẫn lấy từ 24 tranh cũ, nên vẫn là cùng một tranh cho mọi người như trước. **Thách bạn** chạy như cũ vì dựa vào `round_end` có điểm.
- **Tiến độ** lưu trong cookie `g9k_forest` như cũ, dưới khoá `mat-<con vật>` (`mat-chip`…). Các khoá này không trùng khoá cũ (`chip`, `rabbit`…).
  - Bộ đọc giữ mọi khoá cũ. Test chạy chính hàm `loadSave` của trang trên một cookie kiểu cũ và kiểm từng mục còn nguyên.
  - Nếu trình duyệt còn cache bản game cũ, bản đó đọc cookie mới sẽ bỏ qua các khoá `mat-…` lạ như nó vốn làm.
- **Mở khoá theo danh sách riêng của chương**: 3 tranh đầu mở sẵn, giải tranh k thì mở tới tranh k+3. Chương mới không làm thay đổi cách mở khoá 24 tranh cũ.
- **Cách mở chương**:
  - thẻ **"Phủ chất liệu · Mới"** cạnh "Tranh của ngày", ở đầu bảng chọn tranh;
  - mục riêng ở cuối bảng chọn tranh;
  - nút ở cột bên (máy tính);
  - địa chỉ `?materials=0…5`.

## 4. Tải và vân

| | Trước | Sau |
|---|---|---|
| Tải đầu (trang, `shell.css`, `g9k.js`, `shell.js`, `fx.js`, `animal-shapes.js`, lõi, giao diện) | 139 785 byte (45 245 gzip) | 148 961 byte (47 951 gzip) |
| Khi mở chương | — | `forest-reveal-materials.js` 36,7 kB (12,0 kB gzip) và `procedural-textures.js` 24 kB (7,9 kB gzip) |

- **Tải đầu tăng 9,2 kB (2,7 kB gzip)**, không phải 0. Phần tăng gồm:
  - phần móc nối trong `forest-reveal.js`: thẻ chương trong bảng chọn tranh, dòng tiến độ, lớp phủ theo chất liệu trong vòng vẽ;
  - trong lõi: danh sách 6 tranh (để đọc tiến độ khi chưa nạp chương), và cách dựng lưới có cảnh, ô kính và ranh giới chất liệu.
- Mọi phần còn lại ở tệp riêng, nạp bằng thẻ `<script>` khi mở chương: chất liệu, cảnh, đường nối, vẽ kính màu, quả cầu, CSS của chương, câu kiến thức. Trang không thêm thẻ `<script>` nào.
- Tổng tải đầu vẫn dưới ngưỡng 150 kB / 50 kB gzip của test, nhưng phần không nén còn cách ngưỡng khoảng 1 kB.
- `procedural-textures.js` dùng chung với các game 3D, nên đã có sẵn trong cache nếu người chơi từng mở một game 3D.
- **Vân** lấy từ bộ vân chung (tài liệu 66), không viết bộ thứ hai.
  - Lõi có thêm hàm `G9KTex.canvas(name, opts)`, trả về **canvas thuần** lặp liền mép cho game 2D dùng `ctx.createPattern`, không cần three.js. Hàm trả `null` khi vân tắt.
  - Bản `public/g/procedural-textures.js` được build lại bằng `node tools/textures/build-procedural-textures.mjs`; test so từng byte với lõi.
- **Cỡ vân**: `G9KTex.pickSize(512)` cho 256 trên điện thoại và máy yếu, 512 trên máy tính. Vân được vẽ dần, mỗi lát ≤ 8 ms, như các game 3D.
- **`?tex=off`** (hoặc `localStorage["g9k-tex"] = "off"`): game không nạp `procedural-textures.js`.
  - Mỗi chất liệu có **màu phẳng thay thế**; gỗ lấy màu lông của con vật. Tranh vẫn là kính màu nhiều màu: [all-pictures-tex-off.webp](../screenshots/forest-reveal-materials/all-pictures-tex-off.webp).
  - Trong lúc vân đang vẽ, game cũng dùng các màu này.
- Cách vẽ: mỗi kiểu (gỗ, gỗ sẫm, đá…) có một lớp mặt nạ 500×625, được phủ vân ở độ phân giải thật của màn hình. Các lớp chỉ được ghép lại khi có vùng vừa đổi.

## 5. Ảnh (Playwright, 390×844 cảm ứng và 1440×900, tỉ lệ điểm ảnh 2)

Sinh bằng `node tools/games/forest-materials-shots.mjs` (công cụ tự phục vụ `public/`, không cần mạng).

| | Chọn chương | Đang phủ | Tranh xong | Thẻ kiến thức | Kết quả |
|---|---|---|---|---|---|
| 390×844 | [ảnh](../screenshots/forest-reveal-materials/phone-1-chapters.webp), [mục chương](../screenshots/forest-reveal-materials/phone-1b-chapter-pictures.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-2-covering.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-3-finished.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-4-fact.webp) | [ảnh](../screenshots/forest-reveal-materials/phone-5-result.webp) |
| 1440×900 | [ảnh](../screenshots/forest-reveal-materials/desktop-1-chapters.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-2-covering.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-3-finished.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-4-fact.webp) | [ảnh](../screenshots/forest-reveal-materials/desktop-5-result.webp) |

Tờ gộp 6 tranh mới: [all-pictures.webp](../screenshots/forest-reveal-materials/all-pictures.webp) (có vân), [all-pictures-tex-off.webp](../screenshots/forest-reveal-materials/all-pictures-tex-off.webp) (tắt vân).

### Đã tự xem lại (cổng 2)

- **Vòng 1**: phiên cha chê con vật trông như tượng ghép (hải cẩu bằng đá cuội, chân gấu và chân ngựa như cột đá, tai cáo bằng đá, đuôi sóc bằng lá). Đã vẽ lại toàn bộ theo §1 "Luật vẽ": con vật giữ màu lông, các chất liệu khác chuyển ra cảnh.
- **Hải cẩu**: lúc đầu có hai khúc gỗ trôi, nhìn như hai thanh tối nằm ngang. Đã bỏ một khúc.
- **Điện thoại 390×844**: trước đây giữa dòng hướng dẫn và bàn tranh trống khoảng 65 px CSS (130 px ảnh). Đã sửa:
  - trong chương này bàn tranh nằm sát dưới dòng hướng dẫn, các quả cầu ngay dưới bàn;
  - dải tranh của chương hiện ở phần còn lại;
  - dòng hướng dẫn luôn cao hai dòng, nên đổi lời không làm bàn dịch.
- **Vấn đề còn lại khi nhìn ảnh**: chân gấu to (do hình gốc) nên mảng gỗ sẫm khá nặng. Lá trên đầu sóc trông hơi rời khỏi cảnh.

### Hai lỗi chạm đã sửa (có cả ở game gốc)

- Sau một lần chạm sai, khung tranh rung 260 ms (`FX.shake`, lệch tới 6 px). Chạm trong lúc rung bị tính lệch chỗ, có thể thành thêm một lỗi oan. Nay `gridAt` trừ phần lệch của khung khi đọc vị trí chạm.
- Chạm đúng lên nét viền cạnh một vùng mảnh (chân con vật) trước đây có thể rơi vào vùng giấy bên ngoài và bị tính lỗi. Nay `areaAt` ưu tiên vùng có chấm trong vòng 4 điểm lưới.

## 6. Số liệu cho cổng 5: tỉ lệ chọn chương chất liệu

**Brief nói mã tranh đã có trong `round_start`. Điều này không đúng.**

- `G9K.roundStart()` không mang dữ liệu nào: tin gửi đi chỉ là `{ type: 'g9k:round_start' }`.
- Trang chơi ghi vào `PlayEvent` các cột `type = 'ROUND_START'`, `gameSlug`, `day`, `occurredAt`.
- Bảng `PlayEvent` **không có cột nào cho tranh hay chương**, chỉ có thêm `score` và `durationMs`.
- Điểm cũng không giúp tách chương: cùng công thức, cùng khoảng điểm.

Vì vậy **hiện chưa đọc được tỉ lệ chọn chương chất liệu từ `PlayEvent`**.

Theo yêu cầu "không thêm theo dõi mới trước khi người chơi đồng ý", phiên này **không thêm gì**. Dưới đây là đề xuất, chưa làm, cần chủ dự án quyết:

1. SDK: `G9K.roundStart({ level: 'mat-chip' })`, chỉ nhận chuỗi id tiếng Anh ≤ 32 ký tự khớp `^[a-z0-9-]+$` (id tranh, không phải dữ liệu người chơi). Trang chơi chỉ chuyển tiếp khi người chơi đã đồng ý số liệu sử dụng, như các sự kiện khác.
2. Một migration thêm cột `"levelKey" varchar(32) NULL` vào `PlayEvent`, theo `CLAUDE.md`: một migration, test trên PGlite, chủ dự án duyệt trước khi áp.
3. Khi đã có cột, đọc tỉ lệ như dưới đây. Lượt của mỗi chương chia cho số tranh của chương, để 6 tranh chất liệu so được với 5–6 tranh của chương thường.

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

`tests/player/forest-reveal-materials.test.ts` kiểm:

- 6 tranh dùng con vật đã duyệt, có đủ 6 chất liệu, id bằng tiếng Anh.
- **Mọi tranh mới tô được hết**:
  - mỗi tranh có 12–40 chấm, và chấm phủ hơn 90% tranh;
  - chạm vào chấm thì trúng vùng của chấm đó;
  - mỗi chất liệu có ít nhất 4 chấm;
  - con vật đứng trong một cảnh.
- **Chất liệu đúng với gợi ý**: chấm mang chất liệu của phần tranh dưới nó, và hơn 99% điểm ảnh của mỗi vùng khớp chất liệu đó.
- **Con vật giữ màu lông**: gỗ, gỗ sẫm hoặc tuyết; riêng rùa có mai đá và da cỏ.
- Câu kiến thức có hai thứ tiếng và nói về đúng chất liệu của tranh.
- **Tiến độ cũ vẫn đọc được**.
- Một `round_start`, một `round_end` có điểm, cùng công thức điểm; chọn sai chất liệu là lỗi +5 giây.
- Tải đầu không thêm thẻ script; mã chương và vân chỉ nạp khi mở chương; tôn trọng `?tex=off` và có màu thay thế.
- **Không gọi mạng**, không địa chỉ ngoài, không quảng cáo hay quay thưởng, "Chip" không dấu.

`tests/mobile/reveal-games.test.mjs` có thêm một bài cho chương chất liệu, chạy ở 390×844 cảm ứng và 1440×900 trên engine do CI chọn (`ENGINES`, `launch(engine)`). Bài này kiểm:

- không cuộn ngang, mọi nút ≥ 44 px;
- chọn sai chất liệu tính đúng 1 lỗi;
- phủ hết mọi chấm và chơi hết tranh;
- đúng một `round_start` và một `round_end` có điểm;
- không có lỗi trang.

Nút quả cầu cỡ 68–88 × 74 px. Chữ trên quả cầu và thẻ kiến thức ≥ 14 px.

## 8. Chưa đạt, việc sau

- **Chưa đọc được tỉ lệ chọn chương** từ `PlayEvent` (§6): cần chủ dự án quyết việc thêm mã tranh vào `round_start` và một migration.
- **Tải đầu tăng 2,7 kB gzip** (§4). Phần không nén còn cách ngưỡng 150 kB của test khoảng 1 kB.
- Thẻ "Phủ chất liệu · Mới" đặt ở đầu bảng chọn tranh. Thẻ dễ thấy, nhưng làm tỉ lệ chọn chương này cao hơn nếu so thẳng với các chương nằm bên dưới. Khi đọc tín hiệu ở §6 cần nhớ điều này, hoặc bỏ chữ "Mới" sau 7 ngày.
- Hình con vật vẫn đơn giản (dựng từ hình cơ bản), kém tranh vẽ tay của game tô màu top. Chưa so ảnh cạnh ảnh với game top vì mạng chặn Poki/CrazyGames.
- Trên điện thoại còn khoảng 50 px trống giữa quả cầu và dải tranh, vì bàn tranh đã rộng hết cỡ màn hình.
- Chỉ thử Chromium; WebKit sẽ chạy trên CI (`MOBILE_ENGINES`). Chữ trong game có tiếng Việt và tiếng Anh như phần còn lại của game.
