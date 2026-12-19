# Phim 08 · bản motion graphics dựng bằng code (17/12/2026)

Bản xem được đầu tiên của [kịch bản 08](../08-phim-gia-tri-cot-loi.md), dựng hoàn toàn trong máy bằng [`tools/film/`](../../../tools/film/README.md). Ba bản 16:9, 1920×1080, 30 khung/giây, H.264 + AAC:

| Bản | Cảnh | File (không commit, tạo lại bằng `node tools/film/render.mjs`) |
| --- | --- | --- |
| 90 giây | 1 → 10 | `tools/film/out/game9k-08-90s.mp4` |
| 30 giây | 2 (5s) · 3 (5s) · 4 (6s) · 7 (6s) · 9 (4s) · 10 (4s) | `tools/film/out/game9k-08-30s.mp4` |
| 15 giây | 2 (4s) · 7 (5s) · 10 (6s) | `tools/film/out/game9k-08-15s.mp4` |

Mỗi bản kèm phụ đề rời `.srt` cùng tên. **Chưa có lời đọc**: lời đọc nằm ở phụ đề cứng trên hình (lời Chip có hình Chip nhỏ bên cạnh).

## Từng cảnh

| # | Ảnh | Đã có | Nên thay sau |
| --- | --- | --- | --- |
| 1 | `s01.png` | Thẻ game xoay vào, logo hiện tại bật lên kèm "pop", vòng sáng, chữ GAME9K | Logo mới (xem dưới) |
| 2 | `s02.png` | Đông chí: cả nhà treo ngôi sao giấy, mẹ cầm nến, ngôi sao đầu tiên sáng ("ting"), Chip bay ngoài cửa sổ, gió đêm | Hoạt hình 3D gia đình hoặc AI video (prompt mục 7 file 08) |
| 3 | `s03.png` | Bạn nhỏ ngáp bên chồng sách, trang sách bay lên hoá ô game xoay quanh, Chip nói | AI video / hoạt hình 3D |
| 4a | `s04-a.png` | **Quay màn hình thật** Tính nhẩm 60 giây, ngón tay chạm đáp án đúng, con số bay lên | Giữ; có thể quay lại trên điện thoại thật |
| 4b | `s04-b.png` | Trái Đất 3D thật của Game9K (bản build local `src/features/pocket-world`), mây kéo mưa | Quay trên máy có GPU: máy dựng phim không có GPU nên chỉ có 53 khung (phát chậm 0,5×) |
| 4c | `s04-c.png` | **Quay màn hình thật** `/journey/system`, "Xem 3D", kéo xoay | Giữ |
| 4d | `s04-d.png` | Minh hoạ chuỗi hạt cam và xanh tự gấp gọn, ghi **Sắp ra mắt** | Quay game Gấp chuỗi khi ra mắt |
| 5 | `s05.png` | Ruy băng protein 3D (Three.js), hàng nghìn chấm sáng bay tới gấp lại, bảng "hơn 10 năm" → "3 tuần", chữ nguồn *Nature Structural & Molecular Biology, 2011* | Có thể giữ; hoặc AI video theo prompt cảnh 5 |
| 6 | `s06.png`, `s06-b.png` | **Quay màn hình thật** trang chủ (ảnh bìa game bên thứ ba bị làm mờ), cuộn kệ game, chạm "Ghép số 2048", trang game mở và chơi thật | Giữ |
| 7 | `s07.png`, `s07-b.png`, `s07-c.png` | Cháu dạy bà chạm màn hình, cả nhà cười; hai bạn đập tay; bản đồ Việt Nam ban đêm (có Hoàng Sa, Trường Sa), một sao mời hai, hai mời bốn | Cảnh người: quay thật một gia đình (ánh sáng ấm, giờ sinh hoạt bình thường) hoặc AI video |
| 8 | `s08.png` | Bạn trẻ bấm "Nộp game", chấm người chơi đầu tiên sáng trên bản đồ, ôm đầu vui | Quay thật một studio Việt (xin phép) |
| 9 | `s09.png` | Ba bạn nhỏ ngoài sân đêm, ống nhòm, điện thoại mở **Phòng thí nghiệm quỹ đạo thật** (cảnh quay `/journey/system/lab`), quỹ đạo vẽ lên trời, ngôi sao dẫn đường | AI video / hoạt hình 3D |
| 10 | `s10.png` | Bản đồ sao, Chip bay vào giữa, nháy mắt, nói; logo, GAME9K, câu chốt, "Mùa Giáng Sinh 21/12 → 10/01 · Sắp ra mắt", đường dẫn | Logo mới |

Đã kiểm theo mục 6 "Điều KHÔNG được làm": không trích Kinh Thánh, không chữ "Lễ …", không bài, xúc xắc, tiền, coin; không logo hay giao diện hãng khác (cảnh 5 là minh hoạ chung; ảnh bìa game bên thứ ba trên trang chủ bị làm mờ); cảnh 4d và chiến dịch ghi "Sắp ra mắt"; cảnh 5 có chữ nguồn.

## Còn thiếu

- **Lời đọc** (giọng dẫn và giọng Chip): máy dựng không có giọng tiếng Việt tốt.
- **Tiếng cười gia đình** (cảnh 7): chưa có; tạm thay bằng chuỗi nốt nhạc vui.
- Bản **9:16**: bố cục đã giữ nhân vật và tiêu đề ở giữa, nhưng nhãn hai bên ở cảnh 4, 6, 8 sẽ bị cắt. Muốn bản dọc sạch, thêm khung 1080×1920 vào `page/` (chưa làm).
- Cảnh quay trang thật lấy từ bản đang chạy trên Vercel: nút chat trên đó còn hình Chip cũ, đã ẩn khi quay; khung gợi ý trong phòng thí nghiệm quỹ đạo (cảnh 9, rất nhỏ) vẫn còn icon cũ. Quay lại sau khi deploy bản mới: `node tools/film/capture.mjs --force`.
- Nhạc tự tổng hợp (piano, chuông, pad, 96 BPM) chỉ là nhạc tạm; thay bằng nhạc soạn riêng hoặc nhạc có giấy phép rõ ràng nếu muốn.

## Thu lời đọc và chèn vào

1. Đọc theo file `.srt` của bản cần làm (mỗi dòng có mốc giờ; dòng "Chip:" là giọng Chip). Thu WAV 48 kHz, mỗi câu một file hoặc một file liền theo mốc giờ.
2. Nếu câu đọc dài hơn khoảng phụ đề: sửa thời lượng cảnh trong `tools/film/page/timeline.js` hoặc mốc `a`/`b` trong `subs()` của cảnh, rồi dựng lại.
3. Trộn giọng với nhạc, hạ nhạc khi có giọng (ducking), ví dụ một file giọng `voice-90.wav` đã khớp giờ:

```bash
ffmpeg -i tools/film/out/game9k-08-90s.mp4 -i voice-90.wav -filter_complex \
  "[0:a][1:a]sidechaincompress=threshold=0.05:ratio=6:release=400[m];[m][1:a]amix=inputs=2:weights=1 1.4[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k game9k-08-90s-loi-doc.mp4
```

4. Muốn bỏ phụ đề cứng (khi đăng YouTube kèm `.srt`): xoá `<div id="subs">` trong `tools/film/page/index.html` rồi dựng lại.

## Thay logo mới

Logo chỉ xuất hiện ở cảnh 1 (`page/scenes/s01-logo.js`) và cảnh 10 (`page/scenes/s10-ket.js`), cả hai lấy từ `tools/film/page/brand.js`:

1. Đặt file logo mới vào repo (PNG vuông ≥ 512 px hoặc SVG), sửa `LOGO` trong `brand.js`; sửa `WORDMARK` nếu chữ thương hiệu đổi màu (`light` cho nền sáng cảnh 1, `dark` cho nền tối cảnh 10).
2. Dựng lại chỉ hai cảnh đó, các cảnh khác lấy từ cache:

```bash
node tools/film/render.mjs --scenes s01,s10
```

(`public/logo.png` chỉ 48×48 px nên phim dùng `public/icon-512.png`, cùng hình ở độ phân giải cao.)
