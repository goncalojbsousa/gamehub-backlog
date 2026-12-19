# Xe ủi tuyết: góc camera lúc lái

Ngày 19/12/2026. Nhánh `claude/snow-plow-camera`, làm tiếp PR #207 (Chip lái 9KPlow A). Mã: `CAMERA_PRESETS` và `updateCamera()` trong `public/g/snow-plow.js`.

## Vấn đề

Camera cũ đặt cao 17,8 đơn vị trên mặt hành tinh (bán kính 18,5) và nhìn gần như thẳng xuống. Hệ quả:
- Xe nào cũng nhỏ.
- 9KPlow chỉ còn một thanh cam và cái đầu Chip; không thấy xích, cabin hay dáng lưỡi cong.

## Điều không đổi

- Game lái theo màn hình: đẩy cần lên thì xe chạy lên phía trên màn hình, bấm S thì xe quay đầu chạy xuống.
- Khung camera cố định theo hướng "bắc" của màn hình. Vì vậy xe quay đầu thì hành tinh không quay theo, người chơi không bị chóng mặt.
- Cả hai điều trên áp dụng cho cả 4 phi công và được giữ nguyên.

## Ba phương án

Thử nhanh bằng tham số URL: `/g/snow-plow.html?cam=near|high|chase`. Mặc định là `near`.

| | Độ cao | Lùi về sau | Nhìn trước | Đặc điểm |
|---|---|---|---|---|
| **high** (cũ) | 17,8 | 9,2 | 1,35 | Thấy gần nửa hành tinh, xe rất nhỏ |
| **near** (mặc định mới) | 10,6 | 6,4 | 1,6 | Nghiêng khoảng 30°, xe to gần gấp đôi, khung cố định như cũ |
| **chase** (bỏ) | 6,2 | 9,6 | 3,4 | Thấp, sau lưng xe; khung xoay dần theo hướng xe |

Cả ba vẫn tự lùi xa khi quả cầu tuyết to lên. Cả ba vẫn có lớp chống che: camera tự nâng lên khi quả cầu nằm giữa camera và xe.

### Vì sao chọn `near`

- **Nhận ra 9KPlow:**
  - khi chạy ngang hoặc chạy xuống, thấy rõ xích, cabin có ô kính xanh, huy hiệu 9K, tay đẩy và lưỡi cam;
  - khi chạy lên, thấy lưỡi rộng hơn thân xe, xích hai bên, tai cáo và đuôi.
- **Vẫn đủ tuyết phía trước:** từ xe tới đường chân trời vẫn thấy rõ mặt tuyết, cây và các phi công khác ở gần.
- **Không chóng mặt:** khung giữ cố định như cũ, cách lái không đổi.
- **HUD không che xe:** đã xem ở 390×844 và 1440×900, cả khi quả cầu tuyết rất to.
- **Nhẹ hơn:** nhìn hẹp hơn nên số draw call lúc lái giảm. Đo trong Chromium: 448 → 387 ở 390 px, 983 → 832 ở 1440 px.

### Vì sao bỏ `chase`

- Thấy xe to nhất, nhưng vì điều khiển theo màn hình nên khung phải xoay theo xe. Mỗi lần rẽ, cả hành tinh xoay trên màn hình.
- Khi quay đầu, tôi chặn không cho camera xoay 180°. Kết quả là xe quay mặt về phía camera, rất khó lái.
- Muốn dùng được kiểu camera này phải đổi sang lái kiểu xe tăng (trái/phải là bẻ lái). Đó là đổi lối chơi của cả 4 phi công, không làm trong PR này.

## Chip ngồi sau ô kính như bản 2D?

**Chưa nên.** Góc `near` vẫn nhìn từ trên xuống khoảng 60°. Phần lớn thời gian camera thấy nóc và lưng cabin, chỉ thấy ô kính trước khi xe chạy xuống. Nếu đóng nóc và đặt Chip sau kính, Chip sẽ bị che gần như suốt lượt chơi. Chip là thứ người chơi gắn bó nhất, nên giữ Chip đứng ở cửa nóc. Ô kính trước và hai bên vẫn có, và nhìn rõ hơn ở góc mới.

## Ảnh (Playwright, deviceScaleFactor 2; mỗi ảnh có 3 cảnh: chạy lên, chạy sang phải, chạy xuống)

| Phương án | 390×844 | 1440×900 |
|---|---|---|
| high (cũ) | [high 390](snow-plow-camera-high-390.png) | [high 1440](snow-plow-camera-high-1440.png) |
| near (mặc định) | [near 390](snow-plow-camera-near-390.png) | [near 1440](snow-plow-camera-near-1440.png) |
| chase (bỏ) | [chase 390](snow-plow-camera-chase-390.png) | [chase 1440](snow-plow-camera-chase-1440.png) |
