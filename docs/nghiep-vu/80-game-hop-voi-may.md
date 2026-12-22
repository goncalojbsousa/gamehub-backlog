# 80 · Game hợp với máy

Ngày 22/12/2026. Chủ dự án duyệt cùng ngày; ý lấy từ Odysseus (gợi ý mô hình hợp với cấu hình máy).

**Tóm tắt:** trên máy nhẹ, kệ trang chủ và `/games` đưa game nhẹ lên trước. Game đã đo là chạy mượt có nhãn nhỏ "Chạy mượt trên máy bạn". Máy khác thấy trang như cũ. Không có migration.

## 1. Xếp máy

Mã: `src/lib/device/tier.ts`. Đây là nơi duy nhất trong trang đọc `deviceMemory`, `hardwareConcurrency` và trạng thái tiết kiệm dữ liệu.

| Mức | Điều kiện |
| --- | --- |
| Máy nhẹ | RAM dưới 4 GB, hoặc dưới 4 nhân |
| Máy vừa | Phần còn lại |
| Máy mạnh | RAM từ 8 GB và từ 8 nhân |

- **iPhone (mọi trình duyệt) và Firefox không cho biết RAM**, và Safari giới hạn số nhân báo ra. iPhone cũ và mới trông giống nhau, nên luôn xếp "vừa". Chỉ khi máy báo 1 nhân mới xếp "nhẹ". Hệ quả: **người chơi iPhone không thấy tính năng này**. Đoán theo tên máy hay cỡ màn hình thì gần với dấu vân tay, nên không làm.
- Trình duyệt làm tròn RAM (…2, 4, 8). Máy 3 GB có thể báo 2 hoặc 4.
- Tiết kiệm dữ liệu và mạng 2G nói về mạng, không nói về máy, nên không đổi mức.

Hai chỗ cũ nay dùng chung hàm này và **giữ nguyên ngưỡng cũ**: `can-render-3d.ts` (nút "Xem 3D") và `snow-plow/loader.tsx` (Chip ủi tuyết vẫn chạy trên máy 2 GB như trước).

`src/lib/procedural-textures/browser.ts` có hàm riêng để chọn cỡ vân trong game. File này được chép vào các game chạy độc lập nên không gom.

## 2. Mức nặng của game

Mã: `src/lib/shelves/weight.ts`, chỉ chạy trên máy chủ. Trình duyệt chỉ nhận một dấu `fit` trên thẻ game nhẹ.

| Loại game | Cách xếp |
| --- | --- |
| Game tự làm | Theo số đo: vẽ bằng WebGL là nặng; từ 40 fps và tối đa 2% khung chậm là nhẹ; còn lại là vừa |
| Game khác, tên có "3D" | Nặng |
| Game khác, có đủ 20 lượt tải có đo giờ | Theo điểm T (tỷ lệ tải xong trong 5 giây, dữ liệu của F4): từ 90 là nhẹ, dưới 50 là nặng |
| Game khác, chưa đủ số liệu | Vừa |

- Game HTMLGames không bao giờ lên trước, giữ luật 18/12/2026.
- `hasResultSdk` cho biết game có gửi điểm, không nói gì về độ nặng, nên không dùng.
- **Không cần thêm cột**: mọi dữ liệu đã có sẵn.

### Số đo game tự làm

`src/data/own-game-weights.json`, đo bằng `tools/perf/own-game-weight.mjs`: màn hình 390×844, CPU chậm 6 lần, không GPU, chạm liên tục 5 giây trong lúc chơi. Đây là phép thử khắt khe để so các game với nhau, **không phải fps trên máy thật**.

- **Được nhãn, đang ở trên kệ:** Tính nhẩm 60 giây, Ghép số 2048, Sudoku 4 mức, Dò mìn, Chip Tranh Ô Số.
- Lật thẻ, Chạm nhanh, Xếp bi, Rắn săn mồi và Nối số cũng đạt nhưng đã gỡ khỏi kệ từ 17/12/2026.
- Đo hai lần: game đạt có 44–60 fps, game 2D không đạt cao nhất 37 fps.
- Giọt Nước Ao đạt 60 fps ở màn chờ nhưng chỉ 15–17 fps khi chơi. Vì vậy phải xem ảnh `--shots` để chắc game đang được chơi lúc đo.

Thêm game tự làm mới hoặc sửa lớn một game:

```bash
npx next build && npx next start -p 3005 &
node --import tsx tools/perf/own-game-weight.mjs --write --shots=<thư mục có sẵn>   # khoảng 2 phút
```

Test `tests/player/device-fit.test.ts` báo đỏ nếu một game tự làm chưa có số đo.

## 3. Người chơi thấy gì trên máy nhẹ

- **`/games`:** trong từng trang, game nhẹ lên đầu. Chỉ áp dụng khi xếp theo "Chất lượng". "Mới nhất" và "Nhiều người chơi tuần này" là thứ tự người chơi tự chọn, nên giữ nguyên.
- **Trang chủ:** mỗi kệ mở bằng game nhẹ. Top 10 giữ thứ hạng. Luật "một game chỉ dẫn đầu một kệ" (18/12/2026) vẫn thắng, nên kệ phía dưới có thể không còn game nhẹ để mở đầu.
- **Không ẩn game nào.** Không popup, không chấm đỏ, không câu nào nói máy yếu.
- **Nhãn** chỉ có ở game tự làm đã đo. Game của bên khác tải nhanh chưa chắc chạy mượt, nên chỉ được lên trước, không có nhãn.

**Không có thẻ nào nhảy chỗ:**

- `/games` là trang dựng sẵn cho mọi người. Một đoạn mã ngắn (`light-script.ts`) đánh dấu máy nhẹ trước khi vẽ, CSS `.fit-grid` xếp đúng ngay, rồi React xếp lại y hệt để phím Tab đi đúng thứ tự. Đo với JavaScript tới muộn 1,5 giây: độ xê dịch bố cục (CLS) là 0; bỏ đoạn mã này thì là 0,55.
- Trên trang chủ, một kệ chỉ đổi thứ tự một lần, khi nó còn nằm dưới màn hình.

## 4. Riêng tư

- Kết quả xếp máy chỉ nằm trong bộ nhớ của trang. Không gửi lên máy chủ, không lưu, không đưa vào thống kê.
- **Clarity ghi lại màn hình**, nên nhãn và thứ tự riêng của máy nhẹ sẽ lộ mức máy. Vì vậy người đã đồng ý Clarity **không có tính năng này** và thấy trang như cũ. Clarity chỉ hỏi người lớn đã đăng nhập, nên số này nhỏ.
- Sự kiện bấm kệ `shelf_click` vẫn gửi vị trí thẻ như trước, không kèm mức máy. Vị trí vốn đã khác nhau theo sở thích từng người.

## 5. Giới hạn hiện tại

- Game bên khác cần đủ 20 lượt tải có đo giờ mới được xếp nhẹ. Lúc đầu, phần lớn game lên trước sẽ là game tự làm.
- `/games` xếp trong từng trang 36 game, không kéo game nhẹ từ trang 2 về trang 1.
- Chưa thử trên máy Android yếu thật, chỉ giả lập.

## 6. Kiểm tra

- `tests/player/device-fit.test.ts`: ba mức máy, mức nặng, nhãn, thứ tự, không gửi dữ liệu, đủ 12 ngôn ngữ.
- `tests/mobile/device-fit.test.mjs`: giả lập máy nhẹ, máy mạnh, iPhone, và người đã đồng ý Clarity.

## 7. Ảnh

Ảnh bìa game bên ngoài hiện thành ô xám vì máy chụp không có mạng.

| | Máy nhẹ | Máy mạnh |
| --- | --- | --- |
| `/games` 390×844 | ![](anh/80-games-may-nhe-390.webp) | ![](anh/80-games-may-manh-390.webp) |
| `/games` 1440×900 | ![](anh/80-games-may-nhe-1440.webp) | ![](anh/80-games-may-manh-1440.webp) |
| Trang chủ 390×844 | ![](anh/80-trang-chu-may-nhe-390.webp) | |
| Trang chủ 1440×900 | ![](anh/80-trang-chu-may-nhe-1440.webp) | |
