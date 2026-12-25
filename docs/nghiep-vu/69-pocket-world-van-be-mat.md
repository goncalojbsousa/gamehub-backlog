# 69 · Pocket World: vân bề mặt bằng code

Chủ dự án duyệt (22/12/2026): "Làm Pocket World vân bề mặt". Đây là phần tiếp của [tài liệu 66](66-van-be-mat-bang-code.md) (§4 ghi Pocket World "chưa làm trong đợt này"). Dùng đúng lõi chung `src/lib/procedural-textures/`; không viết bộ thứ hai, không tải ảnh, không gọi mạng.

Nhánh `claude/pocket-world-textures`. Ảnh trước/sau: `docs/screenshots/pocket-world-textures/` (`compare-390x844.webp`, `compare-1440x900.webp`; từng ảnh trong `before/`, `after/`).

## 1. Cảnh hiện có (khảo sát trên `main`)

Pocket World nay là một hành tinh nhóm mặt khối (low-poly) giữa không gian, cạnh Mặt Trời và Mặt Trăng đúng tỉ lệ (`src/features/pocket-world/README.md`). **Phòng, bàn, bậu cửa sổ và quả cầu kính đã bỏ từ 12/2026** theo yêu cầu chủ dự án, nên không còn gì để phủ vân gỗ bậu cửa hay vải rèm. Ba hàm `createWalnutTextures`, `createLinenTextures`, `createChalkyWindowsillTextures` trong `utils/textures.ts` (vân cho phòng cũ) không nơi nào gọi: **đã gỡ**. `createRoomEnvTexture` (bầu trời phản chiếu) vẫn dùng, giữ nguyên.

| Phần | Trước | Chỗ xấu nhất |
| --- | --- | --- |
| Địa hình hành tinh nhóm (`PlanetTerrain.ts`) | Màu theo đỉnh, mỗi mặt tam giác một màu phẳng | Gần thì mặt cỏ là mảng xanh trơn như nhựa. **Lợi nhiều nhất.** |
| Nước | Màu theo độ sâu, trong suốt | Phẳng, không gợn |
| Đồ vật nhỏ (`MiniatureObjects.ts`) | ~150 chất liệu màu phẳng | Đá lát, giếng, hàng rào, mái gỗ trông như nhựa |
| Xe ủi tuyết (`SnowPlowCharacters.ts`) | Màu phẳng | Lưỡi ủi, bánh xe như nhựa |
| Mặt Trời, Mặt Trăng, hành tinh trong không gian (`SpacePlanets.ts`) | Shader plasma Mặt Trời, Mặt Trăng mặt khối có hố | **Không đổi** (xem §3) |

Trang dùng: `/friends/[id]/planet` (xưởng, `planet-workshop.tsx`) và `/friends/[id]` (`planet-viewer-3d.tsx`); cả hai chỉ tải cảnh khi bấm "Xem 3D". Ảnh HD 2D `public/planets/earth-*.webp` cho máy không đủ sức vẫn như cũ (xem §6).

## 2. Đã áp

`src/features/pocket-world/three/SurfaceTextures.ts`, nạp bằng `import('./SurfaceTextures')` sau khung hình đầu của cảnh.

| Phần | Chất liệu | Cách |
| --- | --- | --- |
| Mặt cỏ | **thảm cỏ nhìn từ trên** (`turf`, chất liệu mới trong lõi): búi cỏ tròn nhỏ, đốm ngọn cỏ, loang đậm nhạt | Địa hình không có UV nên lấy mẫu theo các mặt phẳng toạ độ của lưới (triplanar, mặt phân cách sắc, bỏ mặt phẳng góp dưới 3 %). Vân **nhân lên màu đỉnh** quanh 1 (không thay màu), kèm normal map nhẹ. |
| Núi đá | đá (`stone`) | như trên |
| Tuyết, cát | tuyết (`snow`): gợn mềm, hạt lấp lánh | như trên; cát dùng gợn tuyết yếu hơn |
| Nước | sóng (`water`), chỉ normal map, trôi chậm | Giữ màu nông sâu sẵn có |
| Gỗ: hàng rào, mái giếng, cầu tàu, thân cây, thuyền, cửa | gỗ (`wood`) | Theo tên chất liệu |
| Đá: đá lát, giếng, ống khói, chân nhà | hạt granite mịn (`asphalt` đổi màu gần trắng) | Vân cuội to (`stone`) đã thử trên đồ vật: quá rối, mất vẻ đồ chơi, nên bỏ |
| Kim loại: sắt, đồng, lưỡi ủi, trục bánh | kim loại xước (`metal`) | Theo tên |
| Vải: dây thừng, buồm, bao tải, khăn, áo | vải dệt (`fabric`) | Theo tên |

- **Chọn theo tên chất liệu.** Mỗi `MeshStandardMaterial` trong `MiniatureObjects.ts` và `SnowPlowCharacters.ts` nay có `name` bằng tên biến (`woodMat`, `ironMat`…); `lookFor()` đổi tên thành loại vân. Da, tóc, mắt, kính, đèn, lông cừu, lá, cánh hoa, mây giữ màu phẳng.
- **Giữ màu đồ chơi.** Mọi bảng màu vân là xám sáng gần trắng, nên vân chỉ làm sáng tối quanh màu sẵn có: nhà hồng vẫn hồng, cối xay vẫn trắng. Test kiểm tra điều này.
- **Đồ vật đặt sau** (người chơi đặt, phát lại thế giới đã lưu): mỗi 32 khung đếm số đồ vật; đổi thì phủ vân cho chất liệu mới.
- Địa hình phân loại cỏ / đá / tuyết / cát theo màu đỉnh của từng mặt (độ sáng, độ bão hoà, xanh lá trội), nên theo được mọi chủ đề và chỗ người chơi rắc tuyết, tưới mưa. Ba lớp hạt gói vào kênh R, G, B của một ảnh, normal map hai kênh mỗi lớp: 3 ảnh mỗi mặt phẳng. Mỗi mặt tam giác phẳng nên cả mặt đi cùng nhánh; phần lớn mặt chỉ lấy 1–2 mặt phẳng (3–6 mẫu thay cho 9).
- **Chỉ trên máy hạng vừa và mạnh** (`tier() ≥ 1` của lõi, như Xe ủi tuyết ở tài liệu 66): vân địa hình và nước. Điện thoại và máy yếu chỉ có vân đồ vật (256 px, rẻ).

## 3. Hành tinh: ranh giới

- **Hành tinh nhóm được phủ vân.** Đó là thế giới đồ chơi do nhóm tự nặn (núi, hồ, nhà, cây đặt bằng tay), kể cả khi chủ đề là "Trái Đất" của nhóm: hình đất, biển là của người chơi, không phải bản đồ Trái Đất thật. Vân chỉ là **hạt chất liệu rất nhỏ** (búi cỏ, hạt đá, gợn tuyết), không bịa núi, không bịa lục địa, không đổi màu.
- **Hành tinh thật không đổi, không bịa.** Mặt Trời (shader plasma), Mặt Trăng, các hành tinh trong `SpacePlanets.ts` không nhận vân: `SurfaceTextures.ts` chỉ nhận địa hình, nước và nhóm đồ vật, cư dân, xe ủi; test kiểm tra. Chủ đề mang tên một hành tinh thật khác (Sao Thuỷ, Sao Kim, Sao Hoả, Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương) **giữ màu phẳng** (`textureRules.ts`, `terrainTexturesAllowed`): không chắc thì không đổi. Hành trình Hệ Mặt Trời vẫn dùng ảnh thật như tài liệu 66 §4.

## 4. Chạy trên máy người chơi

- **Tải đầu không tăng.** Lõi vân và `SurfaceTextures.ts` là một chunk riêng (18,1 kB, 7,6 kB gzip), chỉ nạp sau khung hình đầu của cảnh 3D, mà cảnh chỉ nạp khi bấm "Xem 3D". `npm run perf:budget`: không trang nào tăng so với `main` (`/friends/[id]` 207,8 → 207,6 kB; `/friends/[id]/planet` 141,4 → 140,1 kB; chênh lệch nhỏ ở mọi trang là do hai lần build, không do việc này). Chunk cảnh 3D: 229 941 → 232 929 byte (61,4 → 62,3 kB gzip), phần tăng là tên chất liệu và đoạn nạp vân.
- **Theo hạng máy**: địa hình và nước chỉ khi `tier() ≥ 1`, cỡ `pickSize(512)` (512 máy vừa, không quá 512); điện thoại, máy yếu chỉ có vân đồ vật. Đồ vật luôn 256.
- **Tạo dần**: mỗi lát ≤ 8 ms rồi nhường luồng chính (lõi chung). Trong lúc chờ, cảnh vẫn hiện bằng màu phẳng như cũ.
- **Tắt**: `?tex=off` hoặc `localStorage["g9k-tex"] = "off"` thì không nạp gì. `?tex=on` ép bật cả địa hình trên mọi máy và bỏ canh FPS (chỉ dùng cho công cụ chụp, đo).
- **FPS thấp**: `fpsGuard()` gỡ mọi vân. Lõi có thêm `onStrip(undo)` để shader riêng (địa hình, nước) cũng được gỡ cùng lúc, biên dịch lại như cũ.

## 5. Đo

Máy đo: Chromium **không GPU** (SwiftShader, vẽ bằng CPU). FPS ở đây thấp hơn máy thật rất nhiều, chỉ để so trước/sau trên cùng máy; trên máy này `fpsGuard` sẽ gỡ vân ngay, nên đo "sau" dùng `?tex=on`.

| Cảnh (390×844) | Trước (`?tex=off`) | Sau, bản đầu (ba mặt phẳng, 9 mẫu) | Sau, bản cuối (bỏ mặt phẳng không góp) |
| --- | --- | --- | --- |
| Toàn cảnh hành tinh | 6,3–6,8 FPS (khung trung vị 150 ms) | 4,9 FPS (200 ms) | 5,2 FPS (183 ms) |
| Làng, rất gần | 4,3 FPS (233 ms) | 2,7 FPS (367 ms) | 3,2 FPS (317 ms) |

- Đã thử lấy mẫu hai mặt phẳng trội (biplanar, `textureGrad`): trên máy này **chậm hơn** (làng 1,6 FPS), vì phải tính độ mịn ảnh tay và rẽ nhánh theo số nguyên, nên bỏ. Bản cuối bỏ mặt phẳng góp dưới 3 %; hình gần như không đổi so với ảnh "sau" đã chụp.
- Máy này vẽ từng điểm ảnh bằng CPU nên chi phí shader hiện rất rõ. Trên máy có GPU phần này nhẹ hơn nhiều; nhưng **chưa đo trên điện thoại thật**. Điện thoại và máy yếu nay không nhận vân địa hình, nước (§4); máy vừa nào thật sự chậm (khung trung vị trên 45 ms) thì `fpsGuard` gỡ vân sau 90 khung và cảnh trở về đúng như trước.

Thời gian vẽ vân trên Node (chưa chia lát): 256 px gồm 4 lớp địa hình, nước và 4 chất liệu đồ vật tổng khoảng 0,3 s; 512 px (máy vừa, chỉ địa hình và nước) khoảng 0,5 s. Tất cả chia lát 8 ms.

Cách đo lại: `DEBUG=1 node tools/planets/shoot-textures.mjs <thư-mục> tex=off` và `... tex=on` (in FPS từng cảnh).

## 6. Ảnh HD 2D và bộ chụp

- `public/planets/earth-*.webp` (ảnh cho máy không chạy được 3D) không đổi và vẫn hoạt động; chụp lại bằng `node tools/planets/shoot.mjs earth` nếu muốn ảnh 2D cũng có vân (bộ chụp đó không ép `?tex=on`, nên trên máy không GPU sẽ ra ảnh không vân).
- Ảnh trước/sau: `node tools/planets/shoot-textures.mjs docs/screenshots/pocket-world-textures/after tex=on`. Cùng hạt giống `Math.random`, cùng góc máy cho 7 cảnh: `planet` (toàn cảnh), `village` (đồ vật rất gần), `surface` (mặt đất gần vừa), `winter` (địa hình tuyết), `plow` (xe ủi tuyết), `space` (Mặt Trời), `moon` (Mặt Trăng). Ảnh "trước" chụp trên `main`. Cư dân, xe, mây (có lúc là mây mưa) vẫn chuyển động theo thời gian, mà ảnh "sau" phải chờ vân vẽ xong lâu hơn, nên vị trí nhỏ có thể lệch giữa hai ảnh. Cảnh `plow` được rắc lại tuyết ngay trước khi chụp.

## 7. Kiểm tra

`tests/player/pocket-world-textures.test.ts`: tôn trọng `?tex=off`, có `fpsGuard` và `onStrip`; lõi nạp bằng `import()`, không có trong chunk của các trang nhóm sau `next build`; Mặt Trời, Mặt Trăng, `SpacePlanets.ts` và chủ đề hành tinh thật không nhận vân; chọn chất liệu theo tên; bảng màu gần trắng; không gọi mạng, không tệp ảnh; ba hàm vân cũ đã gỡ. `tests/player/procedural-textures.test.ts` thêm chất liệu `turf` và kiểm bản build `public/g/procedural-textures.js` vẫn khớp lõi từng byte.

## 8. Chưa làm

- Ảnh HD 2D `public/planets/earth-*.webp` chưa chụp lại có vân (§6).
- Chưa đo trên điện thoại thật có GPU; số FPS ở §5 là máy không GPU.
- Ảnh "sau" chụp với bản shader đầu (ba mặt phẳng đủ); bản cuối cho hình gần như y hệt nên chưa chụp lại.
- Cư dân (người, thú) giữ màu phẳng: vân vải trên áo người tí hon gần như không thấy mà thêm chi phí.
