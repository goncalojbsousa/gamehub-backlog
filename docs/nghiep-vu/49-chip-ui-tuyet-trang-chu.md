# 49 · Chip ủi tuyết trên trang chủ

Ngày: 19/12/2026. Ý tưởng của chủ dự án. Nhánh `claude/home-snow-plow`.

## Chip làm gì

1. Trang đã tải xong, máy rảnh. Khi đó vài ô game nhỏ trong vùng đang nhìn thấy (tối đa 3) lạnh dần. Ô đổi màu xanh băng rồi đóng thành khối nước đá trong suốt: có viền bóng, vệt sáng lướt qua và hạt lấp lánh. Ảnh game vẫn thấy rõ bên dưới.
2. Chip lái xe ủi tuyết từ dưới thanh tìm kiếm chạy xuống. Xe đi theo khe giữa các nút và giữa các ô game, ủi qua một ô. Băng tan dần sau lưỡi ủi, tuyết bắn lên.
3. Ô vừa sạch băng hiện bong bóng **"▶ Chơi game này nha!"**. Đây là một đường dẫn thật tới game đó.
4. Chip ủi tiếp sang ô khác và gợi ý tiếp. Cuối cùng Chip lên phi thuyền 9KShip và bay đi. Cả lượt khoảng 12 giây.

## Luật đã giữ

- **Game đi trước (P2).** Mọi lớp hiệu ứng cho chạm xuyên qua (`pointer-events: none`), nên ô đang đóng băng vẫn chạm một lần là vào game. Chỉ bong bóng gợi ý và nút "Bỏ qua" nhận chạm. Test kiểm điều này.
- **Không mẹo tâm lý (P6).** Không đếm ngược, không câu doạ mất. Mỗi ngày chạy tối đa một lần. Dừng ngay và không để lại gì khi bấm "Bỏ qua" (góc trái dưới, để không đè nút Chip), bấm Esc, cuộn trang, đổi cỡ cửa sổ hoặc chuyển tab.
- **Nhẹ (P5).** Trang chủ chỉ mang một bộ khởi động rất nhỏ (`snow-plow/loader.tsx`). Phần diễn hoạt `snow-plow/show.ts` nặng 3,3 kB gzip, chỉ tải bằng `import()` khi đủ điều kiện, không dùng thư viện. Chỉ đổi `transform`, `opacity`, `clip-path`. Hai hình SVG (khoảng 5 kB mỗi hình) chỉ tải lúc chạy.
- **Không chạy** khi: người chơi bật giảm chuyển động; tiết kiệm dữ liệu hoặc mạng 2G; máy dưới 4 GB RAM hoặc dưới 4 nhân; tab đang ẩn; đã cuộn trang; ngoài mùa tuyết (01/12 đến hết tháng 2, giờ Việt Nam); hôm nay đã chạy rồi.
- **Không theo dõi:** hiệu ứng không gửi sự kiện đo nào.

## Số đo

| | main | Nhánh |
|---|---|---|
| JS tải đầu `/` (gzip, `npm run perf:budget`) | 184,9 kB | 184,8 kB |
| Phần diễn hoạt, tải sau | — | 3,3 kB gzip |

## Tệp

- `src/components/home/snow-plow/loader.tsx`: bộ khởi động.
- `src/components/home/snow-plow/show.ts`: phần diễn hoạt.
- Ô game được đánh dấu `data-snow-tile` trong `featured-mosaic.tsx`.
- Hình: `public/brand/chip-fox/chip-snow-plow.svg`, `chip-in-ship.svg`. Đây là bản tạm từ `docs/brand/chip-fox/`; khi có bản vẽ phương tiện chính thức thì thay (tài liệu 41).
- Test: `tests/player/snow-plow.test.ts`, `tests/mobile/snow-plow.test.mjs`. Test ép chạy bằng `localStorage["game9k.snowPlow"] = "force"`, nhưng giảm chuyển động vẫn thắng. `SNOW_SHOTS=<thư mục>` lưu ảnh; khi chụp, ảnh bìa bên ngoài được thay bằng ảnh bìa game tự làm.

![390x844](anh/49-chip-ui-tuyet-390x844.png)
![1440x900](anh/49-chip-ui-tuyet-1440x900.png)
