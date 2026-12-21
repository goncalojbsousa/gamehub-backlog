# 49 · Chip ủi tuyết trên Game9K

Ngày: 19/12/2026. Ý tưởng của chủ dự án. Nhánh `claude/home-snow-plow`. Sửa 20/12/2026 (nhánh `claude/snow-plow-all-tiles`): ủi mọi ô game trên màn hình, tốc độ giảm dần đều, chạy cả trên điện thoại. Sửa lần nữa 20/12/2026 (nhánh `claude/snow-plow-slow-ship-jump`): xe chậm còn một nửa, cảnh kết mới (Chip nhảy khỏi xe, leo lên 9KShip, phi thuyền nghiêng 45° bay đi, sang trái hoặc phải ngẫu nhiên), bỏ nút "Bỏ qua".

**Tên chính thức: "Chip ủi tuyết trên Game9K"** (chủ dự án, 20/12/2026). Đây là nhãn vùng (`snowShow.label`) mà trình đọc màn hình đọc lên, có đủ 12 ngôn ngữ. "Chip" (không dấu, luật P12) và "Game9K" giữ nguyên ở mọi ngôn ngữ: *Chip plows the snow on Game9K*, *Chip 在 Game9K 上铲雪*, *Chip чистит снег на Game9K*, *Chip이 Game9K의 눈을 치워요*…

## Chip làm gì

1. Trang đã tải xong, máy rảnh. Khi đó **mọi ô game đang hiện trên màn hình** lạnh dần, lan nhanh từ ô này sang ô kia, rồi đóng thành khối nước đá trong suốt: viền bóng, vệt sáng lướt qua, hạt lấp lánh. Ảnh game vẫn thấy rõ bên dưới. Ô bị che một phần (dưới thanh trên cùng, mép dưới màn hình, mép hàng cuộn ngang) vẫn tính nếu lộ ra từ 60% trở lên; băng chỉ phủ phần đang lộ.
   - Giới hạn: tối đa **12 ô trên máy tính, 8 ô trên điện thoại** (màn hình dưới 640px), lấy theo thứ tự đọc. Đo thật (bản xe chậm một nửa, đồng hồ thật, từ lúc lớp phủ hiện tới lúc gỡ): 1440×900 đóng băng 12 ô trên 4 dòng, cả màn dài **31,2 giây** (xe chạy 22,6 s); 390×844 đóng băng 5 ô trên 3 dòng, **28,1 giây** (xe chạy 19,6 s). Xem bảng "Thời lượng" bên dưới.
2. Chip lái xe ủi từ dưới ô tìm kiếm (trên điện thoại là nút tìm kiếm) chạy xuống khe phía trên dòng đầu, rồi ủi **lần lượt theo đường rắn bò**: dọc dòng thứ nhất từ trái sang phải, xuống ở mép ngoài các ô, dọc dòng kế từ phải sang trái, cứ thế. Xe chỉ chạy ngang hoặc dọc, không chạy chéo qua mặt ô. Trên điện thoại, chỗ quay đầu nằm ở mép màn hình (xe ló ra ngoài tối đa 40%), hợp với lưới 2 cột và hàng cuộn ngang.
3. Xe ủi **liên tục**, không dừng ở ô nào. Băng tan dần sau lưỡi ủi, tuyết bắn lên. Ô vừa sạch băng hiện bong bóng **"▶ Chơi game này nha!"** khoảng 1,5 giây rồi mờ đi; bong bóng là đường dẫn thật tới game đó.
4. **Tốc độ giảm dần đều** theo quãng đường: nhanh lúc đầu, chậm dần tới ô cuối. Ở ô cuối, bong bóng ở lại (đặt lệch sang bên cạnh xe để không che cảnh kết) và Chip chuyển cảnh sang 9KShip (mục dưới).

### Cảnh kết: Chip nhảy khỏi xe, lên 9KShip, bay nghiêng 45° sang trái hoặc phải (chủ dự án, 20/12/2026)

Thay cho cảnh cũ (xe mờ đi, phi thuyền hiện ra rồi bay lên góc phải):

1. **Xe dừng hẳn** ở chỗ quay đầu cuối cùng (0,4 s, xe không nhúc nhích nữa).
2. **9KShip hạ xuống** cạnh xe, phía xe vừa đi qua (phía trong màn hình), đứng ngang nóc xe (0,65 s).
3. **Chip nhảy ra khỏi xe:** xe đổi sang hình xe trống (ghế không còn Chip), Chip bật lên theo **đường cong parabol** rồi đáp xuống chân phi thuyền, nhún một cái (0,7 s + 0,22 s).
4. **Chip leo lên phi thuyền:** hai bước nhảy ngắn dọc thân tàu tới ô cửa tròn, nhỏ dần rồi chui vào (0,8 s). Phi thuyền đổi sang hình có Chip trong ô cửa và lửa động cơ (0,25 s), chờ 0,35 s.
5. **Cất cánh:** phi thuyền bay thẳng lên một chút, nghiêng 45 độ rồi **bay theo hướng mũi** ra khỏi màn hình, mờ dần ở cuối (0,9 s + 0,9–1,7 s). **Hướng chọn ngẫu nhiên 50/50 mỗi vòng** ("Hướng bay lên trái hay phải thì xoay tua random"):
   - **trái:** `rotate(-45deg)`, mũi chếch lên trên bên trái, bay ra mép trên hoặc mép trái;
   - **phải:** `rotate(45deg)`, mũi chếch lên trên bên phải, bay ra mép trên hoặc mép phải.

   Quãng bay (`flyDistance`) bằng nhau theo chiều ngang và chiều dọc, đủ để tàu ra khỏi màn hình ở mép nào tới trước. Chỉ là hoạt hình trang trí, không có thưởng hay rút thăm gì gắn với hướng bay. Code nhận `startSnowPlow(text, { direction: 'left' | 'right' })`; trang thật không truyền nên mỗi vòng tự chọn. Test và ảnh chụp cố định hướng bằng `localStorage["game9k.snowPlow.direction"]`. Lớp phủ ghi `data-direction`.
6. Chờ 1,5 s rồi gỡ lớp phủ, nghỉ 5 s, vòng mới.

**Hướng nghiêng là chủ dự án chỉ định; cần chủ dự án xác nhận qua ảnh và clip bên dưới (cả hai hướng).**

### Bỏ nút "Bỏ qua" (chủ dự án, 20/12/2026)

Nút "Bỏ qua" ở góc dưới trái đã bỏ, để góc dưới trống chỗ cho Chip phóng sao (9KShip). Khoá dịch `snowShow.skip` cũng đã xoá ở cả 12 ngôn ngữ (và trong `tools/i18n/batches/snow-plow-show.json`). Những điểm vẫn giữ:

- **Esc** vẫn dừng hẳn màn diễn cho lượt xem trang đó.
- Màn diễn không chặn thao tác: mọi lớp cho chạm xuyên qua, chỉ bong bóng gợi ý nhận chạm.
- Giảm chuyển động thì không có màn diễn.
- Trên điện thoại không có Esc; người chơi cuộn trang là vòng đang chạy dừng ngay.

- Hình đã duyệt trong `public/brand/chip-fox/`: `chip-cheer.svg` (Chip đứng riêng), `ship-9kship.svg` (phi thuyền chưa có Chip), `chip-in-ship.svg` (có Chip). Hình mới duy nhất là **`snow-plow-empty.svg`**: đúng xe ủi cũ, chỉ thay đầu Chip bằng lưng ghế màu cam; sinh từ `tools/brand/chip-fox/make.cjs` (`plow9k({ pilot: false })`, bản tài liệu `docs/brand/chip-fox/xe-ui-tuyet-trong.svg`), cùng nét và bảng màu.
- Chỉ Web Animations trên `transform` và `opacity`, trong lớp phủ `pointer-events: none` (không chặn chạm, không đổi bố cục). Bốn hình của cảnh kết tải trước lúc vòng bắt đầu (vẫn chỉ trong phần tải lười).
- Mỗi bước ghi `data-scene` trên lớp phủ (`ship`, `jump`, `climb`, `boarded`, `fly`) để test và ảnh chụp bám theo.
- Giảm chuyển động: vẫn không có màn diễn nào. Nút 9KShip góc dưới trái giữ nguyên; màn ủi tuyết vẫn chờ khi 9KShip bận (`data-chip-ship`) và dừng vòng khi có sự kiện `g9k:chip-ship`.

### Lặp lại (chủ dự án, 20/12/2026, bổ sung)

- Ủi xong mọi ô thì Chip lên 9KShip bay đi, **nghỉ 5 giây**, rồi các ô đang hiện đóng băng lại và Chip ủi lại từ đầu, tốc độ giảm dần đều như lượt đầu. Cứ thế lặp.
- **Mỗi lần tải lại trang đều chạy lại.** Đã bỏ giới hạn "mỗi ngày một lần" (khoá theo ngày trong localStorage; loader xoá dấu ngày cũ nếu còn). Vẫn giữ giới hạn mùa 01/12 đến hết tháng 2.
- **Esc:** dừng hẳn vòng lặp cho lượt xem trang đó. Tải lại trang thì chạy lại.
- **Cuộn trang:** dừng vòng đang chạy, gỡ sạch lớp phủ. Người chơi đứng yên ở đầu trang 5 giây thì chạy vòng mới với các ô đang hiện lúc đó.
- **Ẩn tab:** dừng; quay lại thì chờ 5 giây rồi chạy tiếp. **Đổi cỡ màn hình thật:** dừng, 5 giây sau làm lại theo bố cục mới. Thanh địa chỉ điện thoại trượt không tính là đổi cỡ.
- **Giảm chuyển động** (kể cả bật giữa chừng) hoặc **tiết kiệm dữ liệu:** không chạy.
- **Rời trang chủ hoặc vào game:** loader gỡ vòng lặp (`dispose`), không còn bộ hẹn giờ nào. Sự kiện `pagehide` cũng gỡ.
- **Không tích tụ:** cuối mỗi vòng mọi animation của vòng bị huỷ, lớp `.g9k-snow` bị gỡ, nên giữa hai vòng số node của lớp phủ là 0. Đo thật ở 1440×900: sau vòng 1, 2, 3 trang đều có 2886 node và 7 animation (của trang, không phải của xe ủi).
- Mã: `startSnowPlow` (vòng lặp) và `playRound` (một vòng) trong `show.ts`, `REST_MS = 5000`.

### Công thức tốc độ

Gọi `s` là quãng đường xe đã đi, `L` là tổng chiều dài lộ trình:

```
v(s) = v0 + (v1 − v0) · s / L          v0 = 0,45 px/ms, v1 = 0,15 px/ms (màn 1440px)
t(s) = L / (v0 − v1) · ln(v0 / v(s))   thời gian để tới s
```

Hai đoạn dài bằng nhau thì đoạn sau luôn tốn nhiều thời gian hơn. Màn hẹp hơn thì cả `v0` và `v1` nhân với `rộng màn / 1440`, nhỏ nhất 0,35 (điện thoại 390px: 0,16 → 0,05 px/ms), để vài ô trên điện thoại vẫn là một màn xem kịp. Mã: `speedAt`, `timeAt`, `speedScale` trong `show.ts`.

Chủ dự án 20/12/2026: **giảm tốc độ còn 1/2** trên cả máy tính lẫn điện thoại (trước là 0,9 → 0,3 px/ms). Cùng lộ trình thì thời gian xe chạy đúng gấp đôi (test kiểm). Không bớt ô.

### Thời lượng (đo thật, ép chạy, đồng hồ thật)

| | Số ô | Xe chạy, trước | Cả màn, trước | Xe chạy, sau | Cả màn, sau |
|---|---|---|---|---|---|
| 1440×900 | 12 | 11,3 s | **17,5 s** | 22,6 s | **31,2 s** |
| 390×844 | 5 | 9,8 s | **15,9 s** | 19,6 s | **28,1 s** |

Cả màn = 1,9 s đóng băng + xe chạy + cảnh kết (trước khoảng 4,3 s, nay khoảng 6,6 s gồm 1,5 s chờ cuối). Màn diễn nay dài gần **gấp đôi** (khoảng 28–31 giây một vòng); theo yêu cầu không tự bớt ô, chủ dự án quyết nếu thấy dài.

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

- **Game đi trước (P2).** Mọi lớp hiệu ứng cho chạm xuyên qua (`pointer-events: none`), nên ô đang đóng băng vẫn chạm một lần là vào game. Chỉ bong bóng gợi ý nhận chạm (nút "Bỏ qua" đã bỏ). Test kiểm điều này.
- **Không mẹo tâm lý (P6).** Không đếm ngược, không câu doạ mất. Lặp lại theo ý chủ dự án (20/12/2026), nhưng Esc dừng hẳn cho lượt xem trang; cuộn trang, đổi cỡ cửa sổ hoặc chuyển tab dừng vòng đang chạy ngay và không để lại gì.
- **Nhẹ (P5).** Trang chủ chỉ mang một bộ khởi động rất nhỏ (`snow-plow/loader.tsx`). Phần diễn hoạt `snow-plow/show.ts` nặng 5,2 kB gzip, chỉ tải bằng `import()` khi đủ điều kiện, không dùng thư viện. Chỉ đổi `transform`, `opacity`, `clip-path`. Cả lộ trình được tính một lần trước khi chạy: xe là **một** animation, băng mỗi ô là một animation `clip-path` hẹn giờ theo lộ trình, và **một** bộ đếm giờ chung lo tuyết bắn và bong bóng cho mọi ô (không mở một `setInterval` cho mỗi ô). Hai hình SVG (khoảng 5 kB mỗi hình) chỉ tải lúc chạy.
- **Mượt trên máy yếu.** Đo bằng Playwright, CPU chậm 4 lần: 51 khung hình/giây ở 1440×900, 60 ở 390×844 (test trong `tests/mobile/snow-plow.test.mjs`).
- **Không chạy** khi: người chơi bật giảm chuyển động; tiết kiệm dữ liệu hoặc mạng 2G; máy yếu (báo dưới 2 GB RAM hoặc dưới 4 nhân; máy không báo RAM như iPhone thì dưới 2 nhân); tab đang ẩn; đã cuộn trang; ngoài mùa tuyết (01/12 đến hết tháng 2, giờ Việt Nam); đã bấm Esc trong lượt xem trang này.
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
- Hình: `public/brand/chip-fox/chip-snow-plow.svg`, `chip-in-ship.svg`; cảnh kết thêm `snow-plow-empty.svg`, `chip-cheer.svg`, `ship-9kship.svg`. Đây là bản tạm từ `docs/brand/chip-fox/`; khi có bản vẽ phương tiện chính thức thì thay (tài liệu 41).
- Test: `tests/player/snow-plow.test.ts` (tên, lộ trình rắn bò không chạy chéo, tốc độ giảm tuyến tính, một bộ đếm giờ; tốc độ bằng nửa bản đầu và cùng lộ trình thì thời gian đúng gấp đôi; đường nhảy cong; cảnh kết có đủ các bước, xoay ±45°, bay theo mũi, không còn cảnh bay lên góc phải; hướng 50/50 và cố định được; ở cả hai hướng `flyDistance` đưa tàu ra khỏi màn hình; không còn nút và khoá dịch "Bỏ qua"), `tests/mobile/snow-plow.test.mjs` (1440×900 đóng băng hơn 3 ô từ 2 dòng trở lên, thời gian mỗi pixel tăng dần; 390×844 chạy, thanh địa chỉ trượt không làm dừng, không cuộn ngang, "Bỏ qua" ≥ 44px; FPS với CPU chậm 4 lần; giảm chuyển động thì không chạy; dùng đồng hồ giả `page.clock`: vòng mới bắt đầu khoảng 5 giây sau vòng trước, sau 3 vòng số node và animation không tăng, cuộn chỉ dừng vòng, "Bỏ qua" thì không có vòng mới, tải lại thì chạy lại mà không cần khoá "force"; cảnh kết ở 390×844 và 1440×900: xe đổi sang hình trống và đứng yên, Chip là `chip-cheer.svg` không nhận chạm, Chip vào tàu rồi mới bay; với từng hướng trái/phải: góc −45°/+45° ±1°, tàu đi lên và sang bên đó cùng một quãng, cuối đường bay tàu đã ra khỏi màn hình; không cuộn ngang; không có nút nào, Esc xoá màn diễn). Test ép chạy bằng `localStorage["game9k.snowPlow"] = "force"`, nhưng giảm chuyển động vẫn thắng. `SNOW_SHOTS=<thư mục>` lưu ảnh; khi chụp, ảnh bìa bên ngoài được thay bằng ảnh bìa game tự làm.

Ảnh bản xe chậm một nửa và cảnh kết mới (20/12/2026, deviceScaleFactor 2):

| | 390×844 | 1440×900 |
|---|---|---|
| Đang ủi | ![](anh/49-chip-ui-tuyet-390x844-1-dang-ui.webp) | ![](anh/49-chip-ui-tuyet-1440x900-1-dang-ui.webp) |
| Chip nhảy ra khỏi xe | ![](anh/49-chip-ui-tuyet-390x844-2-chip-nhay-ra.webp) | ![](anh/49-chip-ui-tuyet-1440x900-2-chip-nhay-ra.webp) |
| Chip leo lên 9KShip | ![](anh/49-chip-ui-tuyet-390x844-3-chip-len-phi-thuyen.webp) | ![](anh/49-chip-ui-tuyet-1440x900-3-chip-len-phi-thuyen.webp) |
| 9KShip bay sang trái (−45°) | ![](anh/49-chip-ui-tuyet-390x844-4-bay-nghieng-45-trai.webp) | ![](anh/49-chip-ui-tuyet-1440x900-4-bay-nghieng-45-trai.webp) |
| 9KShip bay sang phải (+45°) | ![](anh/49-chip-ui-tuyet-390x844-4-bay-nghieng-45-phai.webp) | ![](anh/49-chip-ui-tuyet-1440x900-4-bay-nghieng-45-phai.webp) |

Clip chuyển cảnh (WebP động, 10 khung/giây): 390×844 [trái](anh/49-chip-ui-tuyet-390x844-chuyen-canh-trai.webp) · [phải](anh/49-chip-ui-tuyet-390x844-chuyen-canh-phai.webp); 1440×900 [trái](anh/49-chip-ui-tuyet-1440x900-chuyen-canh-trai.webp) · [phải](anh/49-chip-ui-tuyet-1440x900-chuyen-canh-phai.webp). Ảnh chụp sau khi đã bỏ nút "Bỏ qua".

Ảnh giữa hoạt cảnh của bản trước (20/12/2026):

![390x844](anh/49-chip-ui-tuyet-390x844.png)
![1440x900](anh/49-chip-ui-tuyet-1440x900.png)
