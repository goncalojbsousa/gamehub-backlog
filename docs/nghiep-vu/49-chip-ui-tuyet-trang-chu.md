# 49 · Chip ủi tuyết trên Game9K

Ngày: 19/12/2026. Ý tưởng của chủ dự án. Nhánh `claude/home-snow-plow`. Sửa 20/12/2026 (nhánh `claude/snow-plow-all-tiles`): ủi mọi ô game trên màn hình, tốc độ giảm dần đều, chạy cả trên điện thoại.

**Tên chính thức: "Chip ủi tuyết trên Game9K"** (chủ dự án, 20/12/2026). Đây là nhãn vùng (`snowShow.label`) mà trình đọc màn hình đọc lên, có đủ 12 ngôn ngữ. "Chip" (không dấu, luật P12) và "Game9K" giữ nguyên ở mọi ngôn ngữ: *Chip plows the snow on Game9K*, *Chip 在 Game9K 上铲雪*, *Chip чистит снег на Game9K*, *Chip이 Game9K의 눈을 치워요*…

## Chip làm gì

1. Trang đã tải xong, máy rảnh. Khi đó **mọi ô game đang hiện trên màn hình** lạnh dần, lan nhanh từ ô này sang ô kia, rồi đóng thành khối nước đá trong suốt: viền bóng, vệt sáng lướt qua, hạt lấp lánh. Ảnh game vẫn thấy rõ bên dưới. Ô bị che một phần (dưới thanh trên cùng, mép dưới màn hình, mép hàng cuộn ngang) vẫn tính nếu lộ ra từ 60% trở lên; băng chỉ phủ phần đang lộ.
   - Giới hạn: tối đa **12 ô trên máy tính, 8 ô trên điện thoại** (màn hình dưới 640px), lấy theo thứ tự đọc. Đo thật: 1440×900 đóng băng 12 ô trên 4 dòng, cả màn dài khoảng **17,7 giây**; 390×844 đóng băng 5 ô trên 3 dòng, khoảng **16 giây**.
2. Chip lái xe ủi từ dưới ô tìm kiếm (trên điện thoại là nút tìm kiếm) chạy xuống khe phía trên dòng đầu, rồi ủi **lần lượt theo đường rắn bò**: dọc dòng thứ nhất từ trái sang phải, xuống ở mép ngoài các ô, dọc dòng kế từ phải sang trái, cứ thế. Xe chỉ chạy ngang hoặc dọc, không chạy chéo qua mặt ô. Trên điện thoại, chỗ quay đầu nằm ở mép màn hình (xe ló ra ngoài tối đa 40%), hợp với lưới 2 cột và hàng cuộn ngang.
3. Xe ủi **liên tục**, không dừng ở ô nào. Băng tan dần sau lưỡi ủi, tuyết bắn lên. Ô vừa sạch băng hiện bong bóng **"▶ Chơi game này nha!"** khoảng 1,5 giây rồi mờ đi; bong bóng là đường dẫn thật tới game đó.
4. **Tốc độ giảm dần đều** theo quãng đường: nhanh lúc đầu, chậm dần tới ô cuối. Ở ô cuối, bong bóng ở lại; Chip lên phi thuyền 9KShip và bay đi.

### Lặp lại (chủ dự án, 20/12/2026, bổ sung)

- Ủi xong mọi ô thì Chip lên 9KShip bay đi, **nghỉ 5 giây**, rồi các ô đang hiện đóng băng lại và Chip ủi lại từ đầu, tốc độ giảm dần đều như lượt đầu. Cứ thế lặp.
- **Mỗi lần tải lại trang đều chạy lại.** Đã bỏ giới hạn "mỗi ngày một lần" (khoá theo ngày trong localStorage; loader xoá dấu ngày cũ nếu còn). Vẫn giữ giới hạn mùa 01/12 đến hết tháng 2.
- **"Bỏ qua" hoặc Esc:** dừng hẳn vòng lặp cho lượt xem trang đó. Tải lại trang thì chạy lại.
- **Cuộn trang:** dừng vòng đang chạy, gỡ sạch lớp phủ. Người chơi đứng yên ở đầu trang 5 giây thì chạy vòng mới với các ô đang hiện lúc đó.
- **Ẩn tab:** dừng; quay lại thì chờ 5 giây rồi chạy tiếp. **Đổi cỡ màn hình thật:** dừng, 5 giây sau làm lại theo bố cục mới. Thanh địa chỉ điện thoại trượt không tính là đổi cỡ.
- **Giảm chuyển động** (kể cả bật giữa chừng) hoặc **tiết kiệm dữ liệu:** không chạy.
- **Rời trang chủ hoặc vào game:** loader gỡ vòng lặp (`dispose`), không còn bộ hẹn giờ nào. Sự kiện `pagehide` cũng gỡ.
- **Không tích tụ:** cuối mỗi vòng mọi animation của vòng bị huỷ, lớp `.g9k-snow` bị gỡ, nên giữa hai vòng số node của lớp phủ là 0. Đo thật ở 1440×900: sau vòng 1, 2, 3 trang đều có 2886 node và 7 animation (của trang, không phải của xe ủi).
- Mã: `startSnowPlow` (vòng lặp) và `playRound` (một vòng) trong `show.ts`, `REST_MS = 5000`.

### Công thức tốc độ

Gọi `s` là quãng đường xe đã đi, `L` là tổng chiều dài lộ trình:

```
v(s) = v0 + (v1 − v0) · s / L          v0 = 0,9 px/ms, v1 = 0,3 px/ms (màn 1440px)
t(s) = L / (v0 − v1) · ln(v0 / v(s))   thời gian để tới s
```

Hai đoạn dài bằng nhau thì đoạn sau luôn tốn nhiều thời gian hơn. Màn hẹp hơn thì cả `v0` và `v1` nhân với `rộng màn / 1440`, nhỏ nhất 0,35 (điện thoại 390px: 0,32 → 0,11 px/ms), để vài ô trên điện thoại vẫn là một màn xem kịp. Mã: `speedAt`, `timeAt`, `speedScale` trong `show.ts`.

### Vì sao trước đây điện thoại không chạy hoặc chạy rất ít

- **Đổi cỡ cửa sổ là dừng.** Trên điện thoại, thanh địa chỉ trượt ra vào làm chiều cao cửa sổ đổi vài chục pixel và phát sự kiện `resize`. Bản cũ dừng ngay. Nay chỉ dừng khi chiều rộng đổi, hoặc chiều cao đổi hơn 160px (xoay máy, đổi cỡ thật).
- **`visible()` bắt ô nằm trọn trong màn hình và cách mép trên 56px.** Thanh trên cùng của điện thoại cao hơn thế, ô trong hàng cuộn ngang thường lộ một phần nên bị loại. Nay đo theo đáy thật của thanh trên cùng (`[data-testid="site-bar"]`) và nhận ô lộ từ 60%.
- **Điều kiện thiết bị.** Bản cũ đòi `deviceMemory ≥ 4` và `hardwareConcurrency ≥ 4`. Android tầm trung 3 GB báo `deviceMemory = 2`; Safari trên iPhone không có `deviceMemory` và có thể báo ít nhân. Nay: máy không báo bộ nhớ (iPhone, Firefox) chỉ cần ≥ 2 nhân; máy có báo thì cần ≥ 2 GB và ≥ 4 nhân.
- **Điểm xuất phát.** Bộ chọn cũ `header input[type="text"]` không bao giờ khớp (thanh điều hướng không dùng thẻ `<header>`), nên trên máy tính xe luôn xuất phát giữa màn hình. Nay ô tìm kiếm và nút tìm kiếm trên điện thoại mang `data-snow-start`, nên nút mới đặt cạnh ô tìm kiếm (ví dụ "Chip bay tìm Game9K") không làm lệch điểm xuất phát.

## Chạm vào ô game: lắc lư và rung (chủ dự án, 19/12/2026)

- Chạm vào bất kỳ game nào trên trang chủ (ô đầu trang, hàng game, kệ): ô lắc lư khoảng 0,4 giây và điện thoại rung nhẹ 25 ms, rồi vào game **ngay**. Không chờ hiệu ứng: đường dẫn đi như bình thường, ô lắc trong lúc trang game tải.
- Rung dùng `navigator.vibrate`, có trên trình duyệt Android. **Safari trên iPhone không cho web rung**, nên trên iPhone chỉ có lắc lư.
- Người chơi bật giảm chuyển động: không lắc, không rung.
- Một bộ nghe chung cho cả trang (`snow-plow/tap-feel.tsx`, mọi đường dẫn `/play/…`), nên không phải sửa từng thẻ game. CSS `@keyframes g9k-wiggle` nằm trong `globals.css`.

## Luật đã giữ

- **Game đi trước (P2).** Mọi lớp hiệu ứng cho chạm xuyên qua (`pointer-events: none`), nên ô đang đóng băng vẫn chạm một lần là vào game. Chỉ bong bóng gợi ý và nút "Bỏ qua" nhận chạm. Test kiểm điều này.
- **Không mẹo tâm lý (P6).** Không đếm ngược, không câu doạ mất. Lặp lại theo ý chủ dự án (20/12/2026), nhưng "Bỏ qua" (góc trái dưới, để không đè nút Chip) hoặc Esc dừng hẳn cho lượt xem trang; cuộn trang, đổi cỡ cửa sổ hoặc chuyển tab dừng vòng đang chạy ngay và không để lại gì.
- **Nhẹ (P5).** Trang chủ chỉ mang một bộ khởi động rất nhỏ (`snow-plow/loader.tsx`). Phần diễn hoạt `snow-plow/show.ts` nặng 5,2 kB gzip, chỉ tải bằng `import()` khi đủ điều kiện, không dùng thư viện. Chỉ đổi `transform`, `opacity`, `clip-path`. Cả lộ trình được tính một lần trước khi chạy: xe là **một** animation, băng mỗi ô là một animation `clip-path` hẹn giờ theo lộ trình, và **một** bộ đếm giờ chung lo tuyết bắn và bong bóng cho mọi ô (không mở một `setInterval` cho mỗi ô). Hai hình SVG (khoảng 5 kB mỗi hình) chỉ tải lúc chạy.
- **Mượt trên máy yếu.** Đo bằng Playwright, CPU chậm 4 lần: 51 khung hình/giây ở 1440×900, 60 ở 390×844 (test trong `tests/mobile/snow-plow.test.mjs`).
- **Không chạy** khi: người chơi bật giảm chuyển động; tiết kiệm dữ liệu hoặc mạng 2G; máy yếu (báo dưới 2 GB RAM hoặc dưới 4 nhân; máy không báo RAM như iPhone thì dưới 2 nhân); tab đang ẩn; đã cuộn trang; ngoài mùa tuyết (01/12 đến hết tháng 2, giờ Việt Nam); đã bấm "Bỏ qua" trong lượt xem trang này.
- **Không theo dõi:** hiệu ứng không gửi sự kiện đo nào.

## Số đo

| | main | Nhánh |
|---|---|---|
| JS tải đầu `/` (gzip, `npm run perf:budget`) | 184,6 kB (main 858c8f9) | 185,3 kB, gồm bộ khởi động và hiệu ứng chạm |
| Phần diễn hoạt, tải sau | — | 3,3 kB gzip |
| Sau bản 20/12/2026: `/` | | 185,8 / 190 kB; `/play/[id]` giữ 208,8 / 210 kB (trên main 4692910; sau khi gộp main 98380a1: 186,4 và 209,2 kB, phần tăng là của main) |
| Sau bản 20/12/2026: phần diễn hoạt | | 5,2 kB gzip (lộ trình rắn bò, tốc độ giảm dần) |

## Tệp

- `src/components/home/snow-plow/loader.tsx`: bộ khởi động.
- `src/components/home/snow-plow/show.ts`: phần diễn hoạt.
- Ô game được đánh dấu `data-snow-tile` (kèm `data-snow-title`): `featured-mosaic.tsx` (cả ô lớn), `season-feature.tsx`, `season-rail.tsx`, `own-games-row.tsx` và `play/playcombo-card.tsx` (thẻ trong mọi kệ và rail). Chỉ đánh dấu thẻ dẫn vào một game. Điểm xuất phát: `data-snow-start` trong `navbar.tsx` và `navbar-search.tsx`.
- Hình: `public/brand/chip-fox/chip-snow-plow.svg`, `chip-in-ship.svg`. Đây là bản tạm từ `docs/brand/chip-fox/`; khi có bản vẽ phương tiện chính thức thì thay (tài liệu 41).
- Test: `tests/player/snow-plow.test.ts` (tên, lộ trình rắn bò không chạy chéo, tốc độ giảm tuyến tính, một bộ đếm giờ), `tests/mobile/snow-plow.test.mjs` (1440×900 đóng băng hơn 3 ô từ 2 dòng trở lên, thời gian mỗi pixel tăng dần; 390×844 chạy, thanh địa chỉ trượt không làm dừng, không cuộn ngang, "Bỏ qua" ≥ 44px; FPS với CPU chậm 4 lần; giảm chuyển động thì không chạy; dùng đồng hồ giả `page.clock`: vòng mới bắt đầu khoảng 5 giây sau vòng trước, sau 3 vòng số node và animation không tăng, cuộn chỉ dừng vòng, "Bỏ qua" thì không có vòng mới, tải lại thì chạy lại mà không cần khoá "force"). Test ép chạy bằng `localStorage["game9k.snowPlow"] = "force"`, nhưng giảm chuyển động vẫn thắng. `SNOW_SHOTS=<thư mục>` lưu ảnh; khi chụp, ảnh bìa bên ngoài được thay bằng ảnh bìa game tự làm.

Ảnh giữa hoạt cảnh (20/12/2026):

![390x844](anh/49-chip-ui-tuyet-390x844.png)
![1440x900](anh/49-chip-ui-tuyet-1440x900.png)
