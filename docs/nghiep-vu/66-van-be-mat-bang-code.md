# 66 · Vân bề mặt viết bằng code cho các game 3D

Chủ dự án duyệt (22/12/2026): "Vân bề mặt viết bằng code cho các game 3D đang có". Vân (texture) và chất liệu được sinh bằng code ngay trong trình duyệt: không tải thêm ảnh, không gọi mạng.

Nhánh `claude/procedural-textures`. Ảnh trước/sau: `docs/screenshots/procedural-textures/` (`compare-390x844.webp`, `compare-1440x900.webp`, và từng ảnh trong `before/`, `after/`).

## 1. Khảo sát (trước khi sửa, trên `main`)

### Chất liệu của từng cảnh

| Cảnh | Chất liệu trước | Chỗ xấu nhất |
| --- | --- | --- |
| Cờ vua 3D (`chess-3d-scene.js`) | Quân: vài nét cong vẽ tay làm "vân đá". Bàn: ô màu phẳng kem/nâu, lấm tấm chấm. Đế: màu phẳng. Không normal map. | Bàn như giấy in, quân như nhựa xám. **Lợi nhiều nhất.** |
| Cờ vua Thang Đấu (`chess-ladder-3d.js`) | Thớ gỗ vẽ bằng nét `lineTo` trên canvas cho ô, bàn và quân. Không normal map. | Mặt bàn lớn tối đen, không thấy gỗ; ô có thớ thẳng đều. |
| Chip Taxi 3D (`chip-taxi-puzzle-3d.js`) | Toàn màu phẳng (`MeshStandardMaterial` màu). | Bãi đỗ như nhựa phẳng. |
| Chip Giao Hàng (`games/chip-courier`) | Đường, vỉa hè, cầu gỗ đã có vân canvas. Nước: màu phẳng. Cỏ: bump map đất sét, không màu vân. | Mặt nước phẳng chiếm nửa màn hình. |
| Xe ủi tuyết (`snow-plow.js`) | Shader tuyết riêng: màu theo độ cao, ánh lấp lánh theo toạ độ. Không vân. | Trên điện thoại, mặt tuyết trắng loá một mảng. |
| Pocket World (`src/features/pocket-world`) | Địa hình màu theo đỉnh (`vertexColors`). `utils/textures.ts` có `createWalnutTextures`, `createLinenTextures`, `createChalkyWindowsillTextures` nhưng **không nơi nào gọi**; chỉ `createRoomEnvTexture` đang dùng. | Không xấu; phong cách đồ chơi. |
| Hành trình Hệ Mặt Trời (`journey/solar`) | Ảnh bề mặt thật (Solar System Scope, CC BY 4.0, từ dữ liệu NASA; Trái Đất: NASA Blue Marble), phía sau là bản đồ vẽ bằng code đúng khoa học (`textures.ts`: đất liền Natural Earth, Vết Đỏ Lớn ở 22° Nam…). | Đã đẹp và đúng. |
| Bầu trời hành tinh xa, Phòng thí nghiệm quỹ đạo | Shader bầu trời, chấm sáng, vật màu phẳng nhỏ. | Không có bề mặt lớn để phủ vân. |

### Nặng bao nhiêu khi tải

Đo bằng `tools/perf/own-3d-measure.cjs` (Chromium không GPU, 390×844, CPU chậm 4×): tổng byte trình duyệt nhận được tới lúc đang chơi trong cảnh 3D (kể cả three.js, font).

| Game | Trước | Sau | Tải đầu của trang (HTML + script ban đầu) |
| --- | --- | --- | --- |
| Cờ vua 3D | 742 kB (194 kB gzip) | 768 kB (203 kB gzip) | không đổi: vân nạp cùng three.js khi mở bàn 3D |
| Cờ vua Thang Đấu | 786 kB (213 kB gzip) | 814 kB (221 kB gzip) | không đổi: vân nạp sau khi cảnh đã hiện |
| Chip Taxi 3D | 752 kB (200 kB gzip) | 777 kB (209 kB gzip) | không đổi: vân nạp sau khi bãi đã hiện |
| Chip Giao Hàng | 985 kB (300 kB gzip) | 996 kB (305 kB gzip) | `game.js` 897 055 → 897 802 byte (+0,7 kB); mã vân là tệp riêng `procedural-textures.js` (10,5 kB, 5 kB gzip) nạp bằng `import()` |
| Xe ủi tuyết | 1 115 kB (271 kB gzip) | 1 140 kB (279 kB gzip) | không đổi: vân nạp sau khi cảnh đã hiện |

Phần tăng là đúng một tệp `public/g/procedural-textures.js` (23 kB, 7,8 kB gzip), dùng chung và được trình duyệt cache cho mọi game. Không có tệp ảnh nào mới. Xe ủi tuyết đã trên 1 MB từ trước (fonts, nhạc tạo bằng code, three.js); việc này không làm tải đầu của nó tăng.

## 2. Bộ vân dùng chung

**Một lõi TypeScript, hai nơi dùng:**

- `src/lib/procedural-textures/core.ts`: thuần tính toán, không DOM, không three.js. Nhiễu value, gradient (kiểu Perlin), fBm, nhiễu rối, Worley; lưới nhiễu cuộn theo chu kỳ nguyên nên mọi vân lặp liền mép.
- `src/lib/procedural-textures/browser.ts`: tạo dần, cache, cỡ theo máy, bật/tắt, canh FPS, nối với three.js (r128 trong `public/g/` và 0.18x trong `src/`, chip-courier).
- `public/g/procedural-textures.js` (`window.G9KTex`) là **bản build** của đúng hai tệp trên: `node tools/textures/build-procedural-textures.mjs`. Test so từng byte nên bản build không thể lệch lõi.
- Chip Giao Hàng import lõi qua `games/chip-courier/src/game/procedural-textures.ts`.

**12 chất liệu** (`MATERIALS`): gỗ có vòng năm, đá cẩm thạch, đá cuội, nhựa đường, lá có gân, nước gợn sóng, cỏ, thảm cỏ nhìn từ trên (`turf`, thêm cho Pocket World, tài liệu 69), tuyết có hạt lấp lánh, vải dệt, kim loại xước, vảy. Mỗi chất liệu cho ảnh màu sRGB, độ cao, và normal map tính từ độ cao (Sobel, kiểu OpenGL như three.js). Đổi màu bằng `colors` cùng thứ tự `PALETTES`.

**Chạy trên máy người chơi:**

- **Cỡ theo máy** (`pickSize`): 256 trên điện thoại và máy yếu, 512 máy vừa, 1024 máy mạnh (≥ 8 GB, ≥ 8 nhân, không màn cảm ứng). Game truyền giới hạn trên, hiện là 512.
- **Không giữ luồng chính quá 50 ms**: mỗi lát vẽ tối đa 8 ms rồi nhường (`MessageChannel`), xếp hàng từng vân một. Đo ở CPU chậm 4×: lát dài nhất 14–27 ms. Trong lúc chờ, cảnh vẫn hiện bằng màu và vân cũ; vân mới phủ lên khi xong.
- **Cache trong bộ nhớ** theo (tên, cỡ, hạt giống, màu, độ nổi): hai chất liệu dùng cùng vân thì chỉ vẽ một lần.
- **Tắt vân**: `?tex=off` trên địa chỉ game, hoặc `localStorage["g9k-tex"] = "off"` (`setEnabled(false)` gỡ ngay).
- **Tự hạ chất lượng**: `fpsGuard()` đo 90 khung liền; nếu khung trung vị chậm hơn 45 ms (dưới khoảng 22 FPS) thì gỡ mọi vân, trả chất liệu về như cũ. Xe ủi tuyết nối vào bậc hạ chất lượng sẵn có (`degradeOnce`): gỡ vân là bậc đầu tiên.
- **Cùng hạt giống, cùng kết quả**: hàm băm số nguyên 32 bit, không `Math.random`.

**Giấy phép**: Game9K tự viết toàn bộ, không chép mã nguồn nào. Thuật toán theo mô tả công khai (value noise; gradient noise của Ken Perlin; cellular noise của Steven Worley; fBm). Không dùng simplex noise: lưới simplex khó cuộn theo chu kỳ, mà vân cần lặp liền mép; gradient noise có chu kỳ thay được. Không GPL.

## 3. Đã áp vào (theo thứ tự lợi ích)

1. **Cờ vua 3D**: ô sáng là cẩm thạch kem, ô sẫm cẩm thạch nâu, viền và đế gỗ óc chó tối, quân trắng cẩm thạch, quân đen cẩm thạch xanh than (độ sáng giữ như quân cũ để dễ phân biệt), normal map nhẹ trên quân và mặt bàn.
2. **Cờ vua Thang Đấu**: ô gỗ phong và óc chó có vòng năm (thớ ô sẫm chạy ngang như bàn ghép thật), viền gỗ tối, mặt bàn lớn thấy vân gỗ nhưng vẫn tối để giữ không khí phòng buổi tối, thớ gỗ mun trên quân đen, vân ngà mịn trên quân trắng, đồng chải trên đèn, nỉ dưới đế.
3. **Chip Taxi 3D**: nhựa đường xanh than lấm tấm hạt đá và nứt mảnh cho bãi, ô đỗ, đường ra; viền bê tông. Màu bám màu cũ để vẫn là bãi đêm.
4. **Chip Giao Hàng**: mặt nước có normal map sóng trôi chậm, bám theo thế giới (mặt nước đi theo camera nên vân được bù toạ độ); ô cỏ có lá cỏ (màu vân gần trắng vì mỗi ô đã có màu riêng).
5. **Xe ủi tuyết**: shader tuyết lấy mẫu vân tuyết theo ba mặt phẳng toạ độ thế giới (tuyết không có UV), thêm gợn bột tuyết và hạt sáng bám mặt cầu. Chỉ bật trên máy hạng vừa và mạnh (`QUALITY.tier`), hoặc khi có `?tex=on`.

Luật chơi, điểm, lượt, `g9k.js` không đổi: chỉ chất liệu đổi.

## 4. Không đổi, và vì sao

- **Hành tinh (Hành trình Hệ Mặt Trời, Bầu trời hành tinh xa): không đổi.** Đang dùng ảnh bề mặt thật có giấy phép hợp lệ (CC BY 4.0, NASA) và bản đồ vẽ bằng code đã đúng khoa học (Sao Mộc có dải mây và Vết Đỏ Lớn ở 22° Nam, Sao Hoả đỏ có chỏm băng, Sao Thổ có vành, đất liền Trái Đất từ Natural Earth). Thêm normal map địa hình từ nhiễu sẽ là núi non bịa, không phải dữ liệu thật; theo luật "không chắc thì không đổi hành tinh".
- **Pocket World: làm ở đợt sau, xem [tài liệu 69](69-pocket-world-van-be-mat.md).** Ghi chép lúc đó: Địa hình tô màu theo đỉnh, phong cách đồ chơi, không xấu; cảnh chỉ tải khi bấm "Xem 3D" và có bộ chụp riêng (`tools/planets/shoot.mjs`). Ba hàm vân gỗ/vải/bậu cửa trong `utils/textures.ts` đang không được gọi: nên gỡ hoặc thay bằng lõi chung ở một đợt sau.
- **Phòng thí nghiệm quỹ đạo**: không có bề mặt lớn để phủ vân.

## 5. Đo

| Game | FPS trước → sau | Khung chậm nhất | Vân đã vẽ (CPU chậm 4×) |
| --- | --- | --- | --- |
| Cờ vua 3D | 54 → 51,7 | 50 → 67 ms | 5 vân 256 px, tổng 1,23 s chia 120 lát, lát dài nhất 27 ms |
| Cờ vua Thang Đấu | 48,4 → 48,4 | 67 → 67 ms | 8 vân, 1,0 s / 112 lát, dài nhất 14 ms |
| Chip Taxi 3D | 11,8 → 9,6 | 117 → 133 ms | 4 vân, 0,96 s / 97 lát, dài nhất 21 ms |
| Chip Giao Hàng | 22,3 → 20,2 | 250 → 300 ms | (mô-đun riêng, không có `window.G9KTex` để đọc số) |
| Xe ủi tuyết | 5,9 → 5,5 | 1 317 → 1 217 ms | 1 vân, 0,2 s / 20 lát, dài nhất 20 ms |

- Máy đo là Chromium **không có GPU** (SwiftShader, vẽ bằng CPU) và CPU chậm 4×: FPS ở đây thấp hơn máy thật nhiều, chỉ dùng để so trước/sau trên cùng máy. Chênh lệch nằm trong dao động giữa các lần đo.
- Thời gian vẽ trên Node (CPU đủ nhanh, `node --import tsx tools/textures/bench.ts`): 256 px 20–85 ms một vân, 512 px 64–260 ms, 1024 px 240 ms–1 s. Tất cả chia lát nên không có khung nào bị giữ quá lát.
- Cách đo lại: chạy `python3 -m http.server 8765` trong `public/`, rồi `node tools/perf/own-3d-measure.cjs` và `node tools/screens/shot3d.cjs <thư-mục>`.

## 6. Kiểm tra

`tests/player/procedural-textures.test.ts`: cùng hạt giống cho cùng từng byte, hạt khác cho vân khác; mọi chất liệu có chi tiết và normal map hợp lệ; nhiễu cuộn đúng chu kỳ và vân lặp không lộ mép; tạo dần dừng đúng hạn và cho cùng kết quả với tạo một lần; bản `public/g` khớp lõi từng byte; không gọi mạng, không tệp ảnh, có dòng giấy phép, không GPL; các cảnh đều tôn trọng `?tex=off` và có đường gỡ vân khi FPS thấp; tải đầu của các trang không thêm thẻ `<script>`; hành tinh không dùng bộ vân.
