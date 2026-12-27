# 145 · Ngọc lục giác

Ngày 26/12/2026. Game lấy ý từ danh sách ứng viên OpenGame mà chủ dự án đã duyệt. Trong danh sách đó, "Hexa Clear" được chấm 81 điểm, đứng đầu. Bản này làm lại từ đầu trên Game9K, tên tiếng Việt **Ngọc lục giác**, mã `g9k-hex-gems`.

## 1. Vì sao làm

- Game xếp khối vào bàn lưới là dạng dễ hiểu, chơi được ngay trên điện thoại, và hợp với kệ Logic và Sáng tạo.
- Không có quảng cáo, không có tiền ảo, không may rủi để có thưởng. Điểm chỉ phụ thuộc vào cách đặt ngọc.

## 2. Nguồn và giấy phép

- Ý tưởng luật (bàn lục giác, ba hướng nổ hàng, khay ba cụm) lấy từ template `hexa-clear-puzzle` của OpenGame, giấy phép Apache-2.0.
- Mã trong `public/g/hex-gems/` được viết lại từ đầu, **không sao chép** mã và tài nguyên của template đó. Hình ngọc, nền, âm thanh đều do Game9K làm.
- Bộ hình (16 cụm) và bảng màu (5 màu ngọc) là thiết kế riêng của bản này.

## 3. Luật chơi

- **Bàn:** tọa độ trục (q, r). Ô thuộc bàn khi `max(|q|, |r|, |q+r|) <= R`. Có ba trục hàng: q, r, −q−r.
- **Khay:** luôn có ba cụm ngọc. Cụm đặt xong thì khay lấy cụm mới. Hết ba cụm thì bốc thêm ba cụm mới.
- **Đặt:** cụm chỉ được đặt khi mọi ô của nó nằm trên bàn và chưa có ngọc.
- **Nổ:** hàng đầy theo bất kỳ trục nào thì nổ. Ô nổ bị xóa.
- **Chặng:** một lượt đi qua 10 chặng. Đủ số hàng của chặng thì sang chặng sau, bàn mới, điểm và số hàng được giữ.
- **Thua:** hết nước đi (không cụm nào trong khay đặt được) thì lượt dừng. Lượt này vẫn được tính điểm.
- **Thắng:** qua hết 10 chặng.

### Chặng

| Chặng | Tên | Bán kính | Hàng cần |
| ---: | --- | ---: | ---: |
| 1 | Ánh sáng đầu tiên | 3 | 2 |
| 2 | Dòng chảy xanh | 3 | 3 |
| 3 | Giao thoa lăng kính | 3 | 4 |
| 4 | Vườn đá quý | 3 | 5 |
| 5 | Kho tím | 4 | 7 |
| 6 | Vết nứt hổ phách | 4 | 8 |
| 7 | Kinh tuyến hoa hồng | 4 | 10 |
| 8 | Hoa cực | 4 | 12 |
| 9 | Vương miện mặt trời | 4 | 14 |
| 10 | Lăng kính vô hạn | 4 | 16 |

Bán kính 3 là bàn 37 ô, bán kính 4 là bàn 61 ô. Mỗi chặng có vài ô đã có ngọc sẵn (đường nối và viên đá), không có hàng nào đầy sẵn khi bắt đầu.

### Điểm

- Mỗi ô đặt: **10 điểm**.
- Mỗi hàng nổ: **100 điểm**, mỗi ô nổ: **12 điểm**, nhân với **combo** (số lượt liên tiếp có hàng nổ).
- Điểm cuối lượt là tổng điểm mọi chặng. Không có điểm thưởng ngẫu nhiên.

## 4. Kiểm tra luật

Kiểm tra bằng Node trên `core.js`:

- Số ô mỗi chặng đúng (37 hoặc 61), không có hàng nào đầy sẵn.
- Một bộ giải tham lam (luôn chọn nước nổ nhiều hàng nhất) thắng cả 10 chặng, kết quả 3488 điểm trong 22 nước.
- Lưu và tiếp tục (`pack` / `resume`) trả đúng chặng, điểm, số hàng, số nước.

Các kiểm tra này được đưa vào `tests/player/hex-gems.test.ts`, chạy cùng `npm run test:player`.

## 5. Điều khiển

- **Cảm ứng và chuột:** kéo cụm từ khay vào bàn, hoặc chạm cụm rồi chạm ô.
- **Bàn phím:** phím 1, 2, 3 chọn cụm; phím mũi tên di chuyển con trỏ trên bàn; Enter đặt.
- Bàn vẽ bằng canvas, vẽ lại khi đổi kích thước màn hình.

## 6. Tích hợp với Game9K

- Vòng chơi dùng `Round()` trong `public/g/shell.js`. `Round()` tự gọi `G9K.roundStart()` khi bắt đầu lượt và `G9K.roundEnd(điểm, {stats})` khi kết thúc. Game không gọi hai hàm này trực tiếp, để không báo đôi.
- Số liệu kèm theo: nước đi, số hàng, combo tốt nhất.
- Lưu tiến trình qua `G9K.load` / `G9K.save`. Đạt chặng nào thì hiện trên thẻ game (`reached`, `label`).
- Gọi `G9K.ready()` sau khi lượt bắt đầu.
- Không có mạng, không có quảng cáo, không dùng `localStorage`, không dùng camera.

## 7. Dữ liệu và thứ tự làm

1. Mã nguồn: `public/g/hex-gems/` (`core.js`, `game.js`, `game.css`, `index.html`).
2. Danh mục: `src/data/own-games.ts` (mục, kỹ năng `LOGIC` và `CREATIVITY`, mô tả tiếng Việt), `src/data/own-games-en.ts` (mô tả tiếng Anh), `src/components/play/play-extras.ts` (điều khiển).
3. Tên trong 12 ngôn ngữ: `owngame.g9k-hex-gems.title` trong `src/constants/i18n/*.ts`. Tiếng Việt là `Ngọc lục giác`.
4. Ảnh bìa: `tools/images/hex-gems-cover.mjs` vẽ từ chính `core.js` bằng SVG và sharp, nên không cần trình duyệt. Kết quả là `public/g/covers/hex-gems.png`, `.webp`, `-320.webp`.
5. Cơ sở dữ liệu: `prisma/migrations/20270304090000_own_game_hex_gems/migration.sql` thêm một dòng `GameCuration` (SHELF `ALL`, LOGIC và CREATIVITY, DESC, hasResultSdk = true). Kiểm thử trên PGlite: `tools/db-test/own_game_hex_gems.test.sql`. Migration này chưa áp lên Supabase, sẽ áp một lần khi xong toàn bộ thay đổi.

## 8. Chưa làm và rủi ro

- **Chưa kiểm tra trên trình duyệt thật.** Sandbox không có Chromium. Cần mở `/g/hex-gems/index.html` trên bốn cỡ màn hình (điện thoại dọc, điện thoại ngang, máy tính bảng, máy tính) để xem bố cục và chạm.
- **Chưa đo độ nặng.** `src/data/own-game-weights.json` chưa có dòng cho game này, nên `device-fit.test.ts` báo lỗi cho tới khi đo. Chạy `node --import tsx tools/perf/own-game-weight.mjs http://localhost:3005 --only=g9k-hex-gems --write` trên máy có Chromium, rồi chạy `npm run perf:budget`. Bản này nhẹ (không có phông ngoài, không có ảnh lớn), nhưng con số thật phải do máy đo.
- **Độ khó:** bộ giải tham lam thắng cả 10 chặng. Người chơi thật có thể khó hơn nhiều, cần theo dõi số lượt thua ở chặng 5 trở đi.
- **Chỉ mục danh mục:** bộ hình và luật viết mới, chưa có người chơi thật nào thử.
