# Phim hoạt hình intro Chip (ChipFox) · Game9K

Ngày: 19/12/2026. Trạng thái: **bản dựng đầu, chờ duyệt**. Phụ thuộc PR #193 (brand book ChipFox, kịch bản 10 và 11 đã duyệt). 9KShip hướng B và 9KCar hướng A là bản chính thức của PR #195 (đã merge).

Ba phim hoạt hình thật (30 khung/giây, có easing, squash and stretch, chớp mắt, khẩu hình, đuôi đung đưa, parallax, chuyển cảnh), dựng hoàn toàn bằng mã trong repo, không cần mạng:

- **Intro logo 6 giây** ChipFox · Game9K (thay bản robot cũ của [`01-intro-logo.md`](../01-intro-logo.md)).
- **Phim 30 giây** "Cùng Chip đóng 9KShip" theo [`10-chip-quang-cao-30s.md`](../10-chip-quang-cao-30s.md).
- **Phim 90 giây** "Chip giới thiệu Game9K" theo [`11-chip-phim-gioi-thieu-90s.md`](../11-chip-phim-gioi-thieu-90s.md), có quay màn hình thật của Game9K ở cảnh 3, 4, 5, 8.
- **Bản rút:** intro 3 giây và phim 60 giây (bỏ cảnh 6, 9, 11 của phim 90 giây, như kịch bản 11).

Phân cảnh chi tiết (thời lượng, cỡ cảnh, máy quay, hành động của Chip, chữ, âm thanh): [`phan-canh.md`](phan-canh.md). Mã dựng: [`tools/brand/chip-film/`](../../../tools/brand/chip-film/README.md).

## Video

H.264 30 khung/giây, tiếng AAC 128 kbps. Phụ đề tiếng Việt in lên hình; bản `-en` in phụ đề tiếng Anh. Không file nào quá 15 MB.

| File | Phim | Khung | Thời lượng | Phụ đề in lên hình | Dung lượng |
| --- | --- | --- | --- | --- | --- |
| [`chip-intro-16x9-en.mp4`](chip-intro-16x9-en.mp4) | Intro logo 6 giây | 1920 × 1080 | 6.0 s | Anh | 0.65 MB |
| [`chip-intro-16x9.mp4`](chip-intro-16x9.mp4) | Intro logo 6 giây | 1920 × 1080 | 6.0 s | Việt | 0.65 MB |
| [`chip-intro-1x1.mp4`](chip-intro-1x1.mp4) | Intro logo 6 giây | 1080 × 1080 | 6.0 s | Việt | 0.56 MB |
| [`chip-intro-9x16.mp4`](chip-intro-9x16.mp4) | Intro logo 6 giây | 1080 × 1920 | 6.0 s | Việt | 0.70 MB |
| [`chip-intro3s-16x9.mp4`](chip-intro3s-16x9.mp4) | Intro rút 3 giây | 1920 × 1080 | 3.0 s | Việt | 0.39 MB |
| [`chip-intro3s-1x1.mp4`](chip-intro3s-1x1.mp4) | Intro rút 3 giây | 1080 × 1080 | 3.0 s | Việt | 0.30 MB |
| [`chip-intro3s-9x16.mp4`](chip-intro3s-9x16.mp4) | Intro rút 3 giây | 1080 × 1920 | 3.0 s | Việt | 0.44 MB |
| [`chip-30s-16x9-en.mp4`](chip-30s-16x9-en.mp4) | Phim 30 giây | 1920 × 1080 | 30.0 s | Anh | 5.50 MB |
| [`chip-30s-16x9.mp4`](chip-30s-16x9.mp4) | Phim 30 giây | 1920 × 1080 | 30.0 s | Việt | 5.51 MB |
| [`chip-30s-1x1.mp4`](chip-30s-1x1.mp4) | Phim 30 giây | 1080 × 1080 | 30.0 s | Việt | 4.90 MB |
| [`chip-30s-9x16.mp4`](chip-30s-9x16.mp4) | Phim 30 giây | 1080 × 1920 | 30.0 s | Việt | 5.18 MB |
| [`chip-60s-16x9.mp4`](chip-60s-16x9.mp4) | Phim 60 giây (rút từ 90s) | 1920 × 1080 | 60.0 s | Việt | 9.55 MB |
| [`chip-60s-9x16.mp4`](chip-60s-9x16.mp4) | Phim 60 giây (rút từ 90s) | 1080 × 1920 | 60.0 s | Việt | 8.72 MB |
| [`chip-90s-16x9.mp4`](chip-90s-16x9.mp4) | Phim 90 giây | 1920 × 1080 | 90.0 s | Việt | 13.16 MB |
| [`chip-90s-1x1.mp4`](chip-90s-1x1.mp4) | Phim 90 giây | 1080 × 1080 | 90.0 s | Việt | 11.57 MB |
| [`chip-90s-9x16.mp4`](chip-90s-9x16.mp4) | Phim 90 giây | 1080 × 1920 | 90.0 s | Việt | 11.80 MB |

**Phụ đề rời** (đăng kèm YouTube, Facebook): [`phu-de/`](phu-de/) có `intro`, `30s`, `90s`, mỗi phim một file `.vi.srt` và `.en.srt`. Chữ đã in trên hình (tuyên ngôn, thẻ kết) vẫn có trong .srt nhưng không in trùng lần nữa.

Bản 90 giây phụ đề tiếng Anh in lên hình **không commit** (13 MB, dùng .srt tiếng Anh là đủ cho YouTube); dựng lại bằng `node tools/brand/chip-film/render.cjs 90s --aspect 169 --lang en`. Bản sạch không phụ đề: `--lang none`.

## Hình ảnh

| Thư mục | Nội dung |
| --- | --- |
| [`hinh/nhan-vat/`](hinh/nhan-vat/) | 25 SVG: 10 tư thế (đứng, vẫy, chỉ đường, vui mừng, suy nghĩ, chỉ lên trời, dụi mắt, kéo đồ, ngáp, ngủ), 3 khung nhảy squash and stretch, 7 biểu cảm (cười, vui, ngạc nhiên, suy nghĩ, ngủ, chớp mắt, liếc), 4 khẩu hình (M, A, E/I, O/U), đuôi đung đưa. Bảng: [`hinh/bang-nhan-vat.png`](hinh/bang-nhan-vat.png) |
| [`hinh/boi-canh/`](hinh/boi-canh/) | 13 SVG 1920 × 1080: đồi buổi sáng, bình minh, chiều tối, phòng khách 8 giờ tối, sân chơi, Garage, vũ trụ, Trái Đất và Mặt Trăng, Mặt Trăng có Trái Đất mọc, Sao Hỏa, hệ Mặt Trời 10 chặng, Trái Đất mini của nhóm, màn chơi ghép số. Bảng: [`hinh/bang-boi-canh.png`](hinh/bang-boi-canh.png) |
| [`hinh/dao-cu/`](hinh/dao-cu/) | 13 SVG: 9KShip đang đóng 0/50/80 %, sẵn sàng, đang bay; 9KCar; điện thoại kệ game, điện thoại mã QR; thanh XP; mảnh tàu; cờ trọng tài; quả bóng; sofa. Bảng: [`hinh/bang-dao-cu.png`](hinh/bang-dao-cu.png) |
| [`anh/`](anh/) | Thumbnail YouTube 1280 × 720 (phim 30s, 90s), ảnh vuông 1080 × 1080 (Facebook, Instagram), poster 1080 × 1350, ảnh bìa YouTube 2560 × 1440 (chữ và logo trong vùng an toàn 1546 × 423), ảnh bìa Facebook 1640 × 624 |
| [`kiem-tra/`](kiem-tra/) | Khung đại diện mỗi cảnh, chụp lại từ chính file mp4 (16:9 và 9:16), để soát |

## Nhân vật đúng brand book

- Chip trong phim chép đúng nét, màu và tỉ lệ của hình đã duyệt ở PR #187 (`tools/brand/chip-fox/make.cjs`), chỉ thêm khớp để cử động. `node tools/brand/chip-film/check-rig.cjs` so từng điểm ảnh: 6/6 tư thế gốc trùng (khác 0,000–0,001 %).
- Đủ nét nhận diện: lông cam `#F97316`, mặt và bụng kem `#FFF7ED`, viền xanh đêm `#1E1B4B`, hai chấm lông mày, mắt ánh sao vàng, má hồng, khăn xanh `#2563EB` có ghim sao vàng, một đuôi đầu trắng.
- Logo và lockup lấy nguyên file của brand book (`docs/brand/chipfox-brand/`), logo Game9K lấy nguyên `docs/brand/live/`. Tên nhân vật thống nhất toàn thế giới là **Chip** (không dấu, chủ dự án 19/12/2026) ở lời, phụ đề VI và EN; logo ghi "ChipFox". Wordmark "Chíp" có dấu của brand book không dùng trong phim.
- Chữ trên hình: Inter (SIL Open Font License 1.1) có sẵn trong máy dựng. Brand book đề xuất Be Vietnam Pro cho chữ minh hoạ; máy dựng không có font này nên dùng Inter, cùng giấy phép OFL, đủ dấu tiếng Việt. Đổi được ở `core.cjs` khi cài Be Vietnam Pro.

## Âm thanh và nguồn

Toàn bộ âm thanh **tự tổng hợp bằng mã** (`tools/brand/chip-film/audio.py`, numpy), không dùng bản ghi, nhạc hay tiếng động của ai, không gọi dịch vụ ngoài:

- Nhạc nền: Đô trưởng, vòng C–G–Am–F, marimba, bass, pad, lắc; 112 BPM (intro, 30s), 108 BPM (90s). Cảnh vũ trụ chỉ có pad và glockenspiel.
- Tiếng động: pop, ting, vút, boing, bíp, ta-da, chim hót, động cơ, trống dồn, gió, mưa, dế, ngáp, vỗ tay, chuỗi nốt vui thay tiếng cười trẻ em.
- **Không lời đọc.** Lời thoại nằm ở phụ đề; khi Chip nói có chuỗi nốt "líu lo" nhỏ theo nhịp chữ, miệng Chip đổi theo âm tiết. Lời đọc thật (người lồng tiếng có hợp đồng) có thể thêm sau, khớp sẵn thời gian ở file .srt.
- Không có tài nguyên ngoài nào (ảnh, nhạc, font tải về), nên không có bảng giấy phép bên thứ ba. Màu hành tinh chỉ tham khảo màu ảnh NASA phạm vi công cộng, không chép ảnh.

## Đúng khoa học

- Thứ tự 10 chặng như luật 03: Trái Đất → Mặt Trăng → Sao Hỏa → Sao Kim → Sao Thủy → Sao Mộc → Sao Thổ → Sao Thiên Vương → Sao Hải Vương → Mặt Trời.
- Bản đồ cảnh 11 (phim 90s) đặt hành tinh theo **kinh độ hoàng đạo nhật tâm ngày 19/12/2026**, tính từ phần tử quỹ đạo xấp xỉ của NASA JPL (có phương trình tâm, sai số khoảng 1°); khoảng cách là kiểu "Dễ nhìn" (giữ thứ tự, không đúng tỉ lệ), như chế độ "Dễ nhìn" của sản phẩm.
- Màu: Sao Thủy xám nâu, Sao Kim vàng nhạt, Trái Đất biển xanh lục địa xanh và nâu, Mặt Trăng xám có hố, Sao Hỏa đỏ gỉ có chỏm cực trắng và trời ban ngày vàng nâu nhạt, Sao Mộc dải be nâu có vết đỏ, Sao Thổ vàng nhạt có vành, Sao Thiên Vương xanh lơ nhạt, Sao Hải Vương xanh lam đậm.
- Trái Đất–Mặt Trăng khoảng 384.000 km (trung bình 384.400 km). Trọng lực Mặt Trăng khoảng 1/6 Trái Đất: tàu đáp nảy cao và chậm hơn.
- Trong không gian không có tiếng: cảnh bay và bản đồ chỉ có nhạc. Chip không bước ra Mặt Trăng (không có đồ bảo hộ), chỉ nhìn qua cửa sổ.

## Tự chấm trước khi gửi

| Tiêu chí | Kết quả |
| --- | --- |
| Nhân vật đúng brand book | Đạt: rig trùng hình gốc theo điểm ảnh; logo lấy nguyên file |
| Chuyển động mượt | Đạt: 30 khung/giây, mọi chuyển động có easing; chớp mắt, thở, đuôi, khăn, tai ở mọi khung có Chip; nhảy có lấy đà, bay, tiếp đất; máy đẩy, lia, rung; chuyển cảnh mờ, vòng tròn, quét, loé trắng. Soát chuỗi khung 0,1–0,15 s một lần ở các đoạn nhảy, cất cánh, chuyển cảnh |
| Chữ đọc được trên điện thoại | Đạt: phụ đề 54 px (16:9), 58 px (9:16), tối đa 2 dòng, chữ trắng viền xanh đêm; nhãn 40–46 px; bản 9:16 giữ chữ và nhân vật trong 8–70 % chiều cao |
| Luật cứng | Đạt: không bài, xúc xắc, tiền, vòng quay, hộp quà; không NFT, crypto; không máu me; không người ngoài hành tinh, UFO, chuyện kỳ bí; không biểu tượng tôn giáo; không nhân vật, tàu hay phong cách của hãng khác (9KShip là thiết kế riêng hướng B); người là nhân vật hoạt hình tự vẽ, không tên, không trường, không địa chỉ; trẻ em xuất hiện ban ngày hoặc 8 giờ tối cùng gia đình, có cảnh nhắc nghỉ |
| Tính năng chưa có | Có nhãn "Sắp ra mắt": 9KShip (cảnh 3–9 phim 30s; cảnh 7, 10 phim 90s), chạm Chip NFC, 9KCar |
| Không nhắm quảng cáo vào trẻ em | Phim cho gia đình: người lớn và trẻ em cùng chơi; không "nhanh lên kẻo lỡ", không đếm ngược nhận quà |

## Màn hình thật của Game9K (phim 90 giây)

Cảnh 3, 4, 5, 8 dùng **ảnh quay màn hình thật** của bản build trên máy (`npm run build`, `next start -p 3095`, tắt sau khi quay), khung điện thoại 390 × 844, bằng `tools/brand/chip-film/capture.cjs`:

| Cảnh | Trang quay | Ghi chú |
| --- | --- | --- |
| 3 | `/play`: cuộn qua các kệ game | Ảnh bìa game bên thứ ba là ảnh ngoài, bị chặn và thay bằng ô màu trơn (không lộ ảnh bìa của ai); ảnh bìa game tự làm của Game9K giữ nguyên |
| 4 | Thẻ "Ghép số 2048" trên `/play`, rồi `/g/merge-2048.html` | Ngón tay hoạt hình chạm đúng thẻ, thẻ phóng thành game, phím mũi tên ghép ô thật |
| 5 | `/family`: gõ mã mời vào ô "Vào nhóm bằng mã mời" | Chỉ dùng đoạn trước khi máy báo "mã không đúng" (máy quay không có database). **Mã QR vẫn là hình minh hoạ**: tạo nhóm thật cần đăng nhập và database |
| 8 | `/g/snow-duel.html`: đấu máy, ngắm, ném | |

Người chơi giả: phiên đăng nhập trả "chưa đăng nhập"; mọi địa chỉ ngoài máy bị chặn, không gọi mạng ra ngoài. Khung quay nằm ở `.cache/` (không commit); thiếu thì phim tự dùng màn minh hoạ. Cảnh 7 (Trái Đất 3D của nhóm) vẫn là hình vẽ.

## Việc còn chờ

1. **Số game: cần render lại.** Ngày 20/12/2026 chủ dự án chốt ghi "hơn 1.970 game" ở mọi nơi (luật 01). Bản phim, phụ đề và ảnh kiểm tra dưới đây vẫn nói 339 game; lần render tới phải đổi lời Chip, nhãn trên màn hình và phụ đề cho khớp.
1. **Số game** (cảnh 3 phim 90s và 60s) đặt theo giao diện thật `/play` ngày 19/12/2026: nhãn "339 game chọn từ hơn 20.000 · Miễn phí", lời Chip "Đây là Game9K. 339 game hay, chọn từ hơn 20.000 game," (thay "Hơn hai nghìn game" của kịch bản 11, chờ chủ dự án chốt). Con số nằm ở `tools/brand/chip-film/film-config.cjs`; đổi xong chỉ dựng lại cảnh 3: `render.cjs 90s --only c03 --aspect 169,916,11` và `render.cjs 60s --only c03 --aspect 169,916` (khoảng 4 phút, không dựng cả phim).
2. **Đồ trang trí mùa:** giao diện thật quay ngày 19/12/2026 có dây đèn Giáng Sinh ở đầu trang. Nếu muốn phim dùng quanh năm thì quay lại sau mùa sự kiện (`node tools/brand/chip-film/capture.cjs`).
3. **Mã QR nhóm gia đình và Trái Đất 3D** (cảnh 5, 7) chưa quay thật: cần tài khoản thử và database cục bộ.
4. **Tàu lắp dần:** 9KShip chính thức chỉ có 4 nấc lắp, phim đổi nấc kèm cú nảy nhỏ. Muốn lắp mượt từng mảnh thì #195 cần thêm tham số tiến độ cho `filmShip`.
5. **Lời đọc VI/EN** (người lồng tiếng có hợp đồng) và **duyệt nhạc** tự tổng hợp: việc của chủ dự án. Thời gian từng câu đã có trong .srt.
6. Khi #193 merge: gộp main lần cuối và dựng lại (`render.cjs` cho từng phim).

## Dung lượng

Tổng 16 file mp4 commit trong PR: **79,6 MB** (file lớn nhất 13,2 MB, dưới giới hạn 15 MB). Tổng **vượt 60 MB**: PM xem cách lưu khác (ví dụ đính video vào GitHub Release, giữ trong repo chỉ bản 16:9, hoặc chỉ giữ mã dựng và .srt). Mọi file dựng lại được bằng `render.cjs`. Nhánh PR có hai lượt video (bản đầu và bản tàu chính thức); nên gộp PR bằng **squash** để lịch sử `main` chỉ giữ bản cuối.
