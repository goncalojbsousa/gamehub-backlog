# 134 · Số liệu phụ và Chip của bạn trên thẻ kết quả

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

## B. Chip của bạn trên thẻ kết quả

Người chơi mặc đồ cho Chip ở Garage (tài liệu 44). Sau lượt chơi, Chip hoa tiêu trên thẻ kết quả mặc đúng bộ đồ đó.

**Không món đồ hay màu nào đi vào game.** Bản đầu có lệnh `G9K.chip()` để game vẽ Chip của người chơi; đã bỏ ngày 24/12/2026 vì tài liệu 44 mục 2 giữ nguyên (chủ dự án: "ý tôi là tô màu ở Vật phẩm, Gara Chip ngoài Game", theo tin của phiên điều phối).

| # | Luật | Cách làm |
| --- | --- | --- |
| 1 | Chỉ để nhìn, chỉ ngoài khung game | `src/lib/chip-items/worn.ts` chỉ được thẻ kết quả dùng; `g9k.js` và cầu tin nhắn không có gì về đồ của Chip (có test) |
| 2 | Chưa chọn món nào, hoặc dữ liệu hỏng: Chip chỉ tay như cũ | `wornLayers()` trả `null` |
| 3 | Bước nghỉ vẫn là Chip ngủ | Tranh ngủ có ý nghĩa riêng |
| 4 | Không gọi API | Đồ đọc từ máy (IndexedDB); chỉ tải tranh SVG của món đang mặc, sau khi hết ván |

Đồ đang mặc lưu trên từng máy (có từ tài liệu 44), nên máy mới thấy Chip mặc định. Thẻ không tính lại món nào đã mở khoá, vì phải gọi thêm `/api/journey`; Garage chỉ cho mặc đồ đã có.

## Test

- `tests/player/result-stats.test.ts`, `tests/player/my-chip.test.ts`.
- `tests/mobile/result-stats.test.mjs`: chơi thật ở 390×844.

Ảnh: `docs/nghiep-vu/anh/134-*.webp`, chụp bằng `node tools/screens/result-stats-shots.cjs <thư mục>`.

Trái là trước, phải là sau:

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Thẻ kết quả | ![](anh/134-the-ket-qua-390.webp) | ![](anh/134-the-ket-qua-1440.webp) |
| Kỷ lục mới | ![](anh/134-ky-luc-390.webp) | ![](anh/134-ky-luc-1440.webp) |
| Chip mặc đồ | ![](anh/134-chip-cua-ban-390.webp) | ![](anh/134-chip-cua-ban-1440.webp) |
