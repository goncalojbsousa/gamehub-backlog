# Xe ủi tuyết: Chip lái 9KPlow (hướng A)

Ngày 19/12/2026. Nhánh `claude/snow-plow-9kplow`. Mã: `buildChipRacerMesh()` trong `public/g/snow-plow.js`.

## Đã làm

1. **Xe của Chip là 9KPlow A "Xe Ủi Lưỡi Cong"**, dựng bằng three.js trong mã theo bản vẽ `PLOWS.a` (`tools/brand/9kship/ships.cjs`, `public/brand/chip-items/plow.svg`):
   - hai dải xích màu đêm, bánh tì kem, bánh sao xanh, vấu xích xanh chạy khi xe chạy;
   - cabin kem phía sau, cửa kính viền xanh, **tai cáo trên nóc cabin** (cam, trong kem, chóp nâu);
   - nắp máy kem có vạch tản nhiệt, ống xả, đèn vàng, **huy hiệu 9K** (ô xanh có sao vàng, không chữ);
   - **cờ đuôi cáo** cam chóp kem trên cột xanh, bay theo gió;
   - **lưỡi ủi cong màu cam** theo đúng đường cong 2D, mép cắt xanh, **đống tuyết trước lưỡi** to lên khi đang ủi.
   - Lưỡi cong thay cho lưỡi hộp cam ở cấp 1. Cấp 2–6 (Trục xoắn, Ủi chữ V…) vẫn dùng chung với phi công khác và gắn lên cùng tay đẩy.
2. **Chip khớp avatar cáo mới** (`mascot.tsx`, `public/brand/chip-fox/*.svg`):
   - đầu rộng theo tỉ lệ 1,24 : 1;
   - mặt nạ kem hai thuỳ dưới mắt, má nhọn màu kem, má hồng;
   - mắt màu đêm có ánh sao vàng và chấm trắng, đốm mày kem, mũi tam giác bo, miệng "w";
   - tai cao chóp nâu xoè ra ngoài như avatar;
   - giữ khăn xanh có ghim sao vàng, đuôi chóp kem, tay chân nâu và viền đậm toon.
   - Giữ nguyên toàn bộ hoạt ảnh: chớp mắt, liếc, gật đầu, tai giật, đuôi vẫy hai khớp, khăn bay, choáng.
3. **`SnowPlowCharacters.ts` không sửa.** File này (Pocket World) chỉ có 5 nhân vật riêng: bác tài, gấu Bắc Cực, mèo, chim cánh cụt, thỏ. Không có Chip hay xe của Chip nên không có gì để cho khớp.

## Lệch có chủ ý so với bản 2D

Bản 2D vẽ Chip ngồi sau ô kính cabin. Trong game, camera lái nhìn gần như từ trên xuống, nên nóc cabin kín sẽ che mất Chip. Vì vậy cabin có **cửa nóc viền xanh** và Chip đứng lên từ đó, hai tay bám mép cửa. Ô kính vẫn còn ở trước và hai bên cabin.

Tai cáo trên cabin xoè và ngả về sau, cờ đuôi cáo nghiêng mặt lên, để camera trên cao vẫn thấy.

## Hiệu năng (cổng 4)

- Phần tĩnh của xe được gộp theo vật liệu thành mỗi màu một mesh (`mergeToonParts`).
- Mesh đang hiện của Chip cùng xe: **129 → 117**, tính cả viền và quả cầu tuyết kéo sau.
- Tam giác: 22 nghìn → 29 nghìn. Phần tăng chủ yếu do góc bo của xe.
- Số draw call màn chọn phi công đo bằng Chromium: 247 → 235 (390 px), 315 → 303 (1440 px).
- Không thêm file, ảnh hay thư viện nào. Mạng chơi chung (`snow-plow-net.js`), `round_start` và `round_end` không đổi.

## Ảnh (Playwright, deviceScaleFactor 2)

| Ảnh | 390×844 | 1440×900 |
|---|---|---|
| Màn chọn phi công, đang chọn Chip | [select 390](snow-plow-select-chip-390.png) | [select 1440](snow-plow-select-chip-1440.png) |
| Đang lái 9KPlow | [driving 390](snow-plow-driving-9kplow-390.png) | [driving 1440](snow-plow-driving-9kplow-1440.png) |
| Cận cảnh Chip | [closeup 390](snow-plow-chip-closeup-390.png) | [closeup 1440](snow-plow-chip-closeup-1440.png) |
| Trước / sau, màn chọn | [390](snow-plow-before-after-select-390.png) | [1440](snow-plow-before-after-select-1440.png) |
| Trước / sau, cận cảnh | [390](snow-plow-before-after-closeup-390.png) | [1440](snow-plow-before-after-closeup-1440.png) |

[`snow-plow-2d-vs-3d.png`](snow-plow-2d-vs-3d.png) đặt avatar 2D và bản vẽ 9KPlow A cạnh bản 3D: mặt, ba phần tư, ngang, sau. Bản 3D dựng bằng chính scene và vật liệu của game, chỉ thêm camera.

## Tự chấm

**So với avatar 2D:** đọc ngay là Chip. Đúng bảng màu, mặt nạ hai thuỳ, mắt sao, má hồng, tai chóp nâu, khăn và ghim sao. Vệt sáng tròn trên đỉnh đầu là ánh phản chiếu chung của shader toon, mọi phi công đều có.

**So với 9KPlow A:** đủ các ý nhận diện: xích, lưỡi cong cam, đống tuyết, tai cáo trên cabin, cờ đuôi cáo, huy hiệu 9K. Riêng chỗ ngồi của Chip lệch như ghi ở trên.

**So với game ủi tuyết hoặc đua xe 3D top trên Poki/CrazyGames** (nhận xét theo hiểu biết chung; máy chụp không vào được các trang đó nên không có ảnh đặt cạnh):
- **Bằng:** xe có hình khối rõ, viền đậm, màu phẳng, ít chi tiết vụn; nhìn từ xa vẫn ra lưỡi, cabin, xích. Có chuyển động phụ (xích chạy, cờ bay, đuôi vẫy, tuyết dồn).
- **Chưa bằng:** camera khi lái xa và gần như thẳng đứng, nên xe khá nhỏ trên điện thoại. Nếu muốn khoe xe hơn, nên hạ góc camera ở một PR riêng, vì việc đó ảnh hưởng cả 4 phi công.
