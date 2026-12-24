# 138 · Số liệu phụ trên thẻ kết quả, và "Chip của bạn trong game"

Trạng thái (24/12/2026): chủ dự án duyệt hai ý tưởng ngày 24/12/2026, theo tin của phiên điều phối. Chỉ lấy ý, không lấy mã từ repo nào. Giao diện **chờ chủ dự án xem ảnh trong PR**. Không có SQL.

## A. Số liệu phụ trên thẻ kết quả

Người chơi vừa xong một ván muốn biết ván đó *diễn ra thế nào*, không chỉ được bao nhiêu điểm. Game gửi kèm tối đa **3** số, thẻ kết quả hiện chúng ngay dưới điểm chính.

```js
G9K.roundEnd(1250, { stats: { time: 83, cells: 214, collected: 7 } });
```

### Luật

| # | Luật | Vì sao |
| --- | --- | --- |
| 1 | Game chỉ gửi **khoá** trong danh sách cho phép; chữ do trang dịch ra 12 ngôn ngữ | Trang không bao giờ hiện chữ tự do của game, như `G9K.learn` (tài liệu 101) |
| 2 | Tối đa 3 số, theo thứ tự game ghi; khoá lạ, khoá trùng, giá trị sai thì bỏ riêng số đó | Một số hỏng không làm mất cả ván |
| 3 | Giá trị là số hữu hạn từ 0 tới 9.999.999, làm tròn; chữ, `NaN`, vô cực, số âm bị bỏ | Kiểm hai lần: trong `g9k.js` (báo lỗi ở bảng điều khiển) và trên trang (không tin game) |
| 4 | Không gửi gì thì tin nhắn và thẻ kết quả **y như cũ** | Tương thích ngược |
| 5 | **Điểm và kỷ lục chỉ tính theo điểm chính.** Số phụ không vào sự kiện `ROUND_END`, không lưu, không lên máy chủ, không lên bảng xếp hạng, XP hay link Thách bạn | Yêu cầu của chủ dự án |
| 6 | **Không chấm hạng** (S tới F), không sao, không màu tốt/xấu, không so với lần trước. Danh sách không có khoá kiểu "số câu đúng", "số lỗi", "độ chính xác" | Luật P8: không biến ván chơi thành bài kiểm tra |
| 7 | Ván hai người cùng máy (`G9K.together(true)`) vẫn không gửi gì | Luật 23/12/2026, tài liệu 98 |

### Danh sách khoá

| Khoá | Nhãn tiếng Việt | Cách hiện |
| --- | --- | --- |
| `time` | Thời gian | giây → `1:23` |
| `steps` | Số bước | số |
| `moves` | Số nước đi | số |
| `cells` | Số ô đã đi | số |
| `distance` | Quãng đường | mét → `120 m` |
| `level` | Màn | số |
| `combo` | Chuỗi dài nhất | số |
| `collected` | Đã nhặt | số |
| `placed` | Đã xếp | số |
| `cleared` | Đã dọn | số |

Thêm khoá: sửa `STAT_KEYS` trong `src/lib/player/result-stats.ts` và `STATS` trong `public/g/g9k.js` (test canh hai danh sách khớp nhau), rồi dịch `result.stat.<khoá>` bằng `tools/i18n/add-keys.mjs`.

Game gửi đầu tiên: **Mê cung Giáng Sinh** (`g9k-me-cung-giang-sinh`): thời gian, số ô đã đi, số bông tuyết đã nhặt. Game dùng `Round()` của `shell.js` thì gửi qua `round.end(điểm, { stats: {...} })`.

## B. Chip của bạn trong game

Người chơi mặc đồ cho Chip ở Garage (tài liệu 44), rồi thấy đúng Chip đó chạy trong game.

```html
<script src="../g9k.js"></script>
<script src="../chip-look.js"></script>
```

```js
G9K.chip().then(function (look) {
    // look.items:  { vehicle, head, face, neck, back, paint, decal }: mã món đồ trong catalog.ts, hoặc null
    // look.colors: { hull, trim }: hai màu của lớp sơn đang dùng
});
```

`G9K.chip()` nằm ở tệp riêng `public/g/chip-look.js`, không nằm trong `g9k.js`: game studio không phải tải phần không dùng được, và các game sẵn có giữ trần dung lượng.

### Luật

| # | Luật | Cách làm |
| --- | --- | --- |
| 1 | Chỉ trả **mã món đồ và màu**. Không tên, tuổi, email, mã người chơi, cấp, XP | Trang dựng câu trả lời từ đúng 7 ô đồ; mỗi mã phải có trong danh mục và đúng ô |
| 2 | Chưa có đồ, dữ liệu hỏng, hay không ai trả lời sau 4 giây: **bộ mặc định** (khăn xanh, 9KShip, sơn gốc, sao vàng) | `DEFAULT_LOADOUT`; `G9K.chip()` không bao giờ báo lỗi |
| 3 | Game **không có quyền ghi**: không có lệnh đổi đồ | Cầu chỉ có một câu hỏi, không tham số |
| 4 | Chỉ cho game tự làm cùng nguồn trong `/g/` | Ba lớp: `chip-look.js` không gửi câu hỏi khi trang ngoài khác nguồn; trang chỉ trả lời khi game là game tự làm, khung cùng nguồn, địa chỉ ở `/g/`, tin đến từ đúng khung đó; câu trả lời gửi tới đúng nguồn của trang |
| 5 | **Không gọi mạng khi chơi** | Đồ đọc từ máy (IndexedDB). Game hỏi một lần lúc mở; hỏi lại thì nhận câu cũ. Mã đọc đồ là một gói nhỏ, chỉ tải khi có game hỏi |

### Hai điều cần biết

- **Đồ đang mặc lưu trên từng máy** (từ tài liệu 44). Mở máy khác mà chưa vào Garage thì Chip mặc bộ mặc định. Đây là giới hạn có sẵn, không thêm bảng để sửa.
- **Không tính lại món nào đã mở khoá.** Garage tính lại từ số liệu trên máy chủ; ở màn chơi làm vậy phải gọi thêm `/api/journey`. Garage chỉ cho mặc đồ đã có nên bản lưu đã đúng. Người tự sửa dữ liệu trên máy mình chỉ thấy Chip của chính mình đội mũ khác, không được điểm hay XP.

### Game dùng thử: Chip Khám Phá Cơ Thể

Chip là nhân vật chạy suốt game này (tài liệu 93). Mũ, kính và ba lô lấy đúng hình ở Garage (`public/brand/chip-items/`, mỗi hình dưới 1,5 KB, tải lúc mở game và chỉ khi đang mặc; `tools/brand/chip-items/make.cjs` nay ghi thêm kích thước vào hình để vẽ được lên canvas ở mọi trình duyệt). Khăn và áo khoác vẽ lại bằng code vì khăn phải bay, tay phải cử động. Luật chơi, điểm, va chạm, bản lưu và Em Đậu giữ nguyên; người chưa có đồ thấy Chip y như trước.

## Test

- `tests/player/result-stats.test.ts`, `tests/player/chip-in-game.test.ts`.
- `tests/mobile/result-stats-my-chip.test.mjs`: chơi thật ở 390×844.

Ảnh: `docs/nghiep-vu/anh/138-*.webp`, chụp bằng `node tools/screens/result-stats-shots.cjs <thư mục>`.

Trái là trước, phải là sau:

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Thẻ kết quả | ![](anh/138-the-ket-qua-390.webp) | ![](anh/138-the-ket-qua-1440.webp) |
| Kỷ lục mới | ![](anh/138-ky-luc-390.webp) | ![](anh/138-ky-luc-1440.webp) |
| Chip mặc đồ, màn đầu | ![](anh/138-chip-man-dau-390.webp) | ![](anh/138-chip-man-dau-1440.webp) |
| Chip mặc đồ, đang chạy | ![](anh/138-chip-dang-chay-390.webp) | ![](anh/138-chip-dang-chay-1440.webp) |
