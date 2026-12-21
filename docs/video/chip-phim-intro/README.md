# Phim hoạt hình intro Chip (ChipFox) · Game9K

Ngày: 19/12/2026. Trạng thái: **đã merge (#201), đang cập nhật ở #225**. Phụ thuộc PR #193 (brand book ChipFox, kịch bản 10 và 11 đã duyệt). 9KShip hướng B và 9KCar hướng A là bản chính thức của PR #195 (đã merge).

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
| [`chip-60s-16x9.mp4`](chip-60s-16x9.mp4) | Phim 60 giây (rút từ 90s) | 1920 × 1080 | 60.0 s | Việt | 9.92 MB |
| [`chip-60s-9x16.mp4`](chip-60s-9x16.mp4) | Phim 60 giây (rút từ 90s) | 1080 × 1920 | 60.0 s | Việt | 9.05 MB |
| [`chip-90s-16x9.mp4`](chip-90s-16x9.mp4) | Phim 90 giây | 1920 × 1080 | 90.0 s | Việt | 13.75 MB |
| [`chip-90s-1x1.mp4`](chip-90s-1x1.mp4) | Phim 90 giây | 1080 × 1080 | 90.0 s | Việt | 12.02 MB |
| [`chip-90s-9x16.mp4`](chip-90s-9x16.mp4) | Phim 90 giây | 1080 × 1920 | 90.0 s | Việt | 12.31 MB |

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

Nhạc và tiếng động **tự tổng hợp bằng mã** (`tools/brand/chip-film/audio.py`, numpy); giọng đọc là **giọng AI tạo ngay trên máy** (`voice.py`). Không dùng bản ghi, nhạc hay tiếng động của ai, không gọi dịch vụ ngoài:

- Nhạc nền: Đô trưởng, vòng C–G–Am–F, marimba, bass, pad, lắc; 112 BPM (intro, 30s), 108 BPM (90s). Cảnh vũ trụ chỉ có pad và glockenspiel.
- Tiếng động: pop, ting, vút, boing, bíp, ta-da, chim hót, động cơ, trống dồn, gió, mưa, dế, ngáp, vỗ tay, chuỗi nốt vui thay tiếng cười trẻ em.
- **Giọng đọc AI (21/12/2026, bản tạm trước khi có giọng người thật):** mọi video đều có giọng. Mỗi câu thoại đặt đúng mốc phụ đề; Chip giọng cao và nhanh hơn, giọng dẫn trầm hơn, "Mọi người" chồng ba giọng; nhạc tự hạ khi có giọng; bỏ tiếng "líu lo". Bộ đọc là [Piper](https://github.com/rhasspy/piper) (MIT) chạy trên máy dựng. Bảng cách đọc ("Game9K" → "Game chín K"…) ở `tools/brand/chip-film/voices.json`. Miệng Chip vẫn đổi theo âm tiết.
- **Ghi nguồn giọng (bắt buộc theo giấy phép):**
  - Tiếng Việt: mô hình Piper `vi_VN-vais1000-medium` (rhasspy/piper-voices), huấn luyện từ bộ dữ liệu **VAIS-1000** (Vietnamese Speech Synthesis Corpus, IEEE DataPort), giấy phép **CC BY 4.0**, tinh chỉnh từ mô hình gốc trên bộ **Hi-Fi TTS** (giọng đọc số 92, CC BY 4.0). CC BY 4.0 không nằm trong danh sách giấy phép của luật cứng; **chủ dự án cho dùng ngày 21/12/2026** với điều kiện ghi nguồn. Khi đăng video, thêm vào mô tả: "Giọng đọc tiếng Việt: Piper vi_VN-vais1000 (dữ liệu VAIS-1000, CC BY 4.0)."
  - Tiếng Anh: mô hình Piper `en_US-ljspeech-high`, bộ dữ liệu **LJ Speech** thuộc phạm vi công cộng.
  - Mô hình giọng không commit vào repo (63 MB và 114 MB); `voices.json` ghi chỗ tải.
- Ngoài hai mô hình giọng, không có tài nguyên ngoài nào (ảnh, nhạc, font tải về). Màu hành tinh chỉ tham khảo màu ảnh NASA phạm vi công cộng, không chép ảnh.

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

Cảnh 3, 4, 5, 7, 8 dùng **ảnh quay màn hình thật** của bản build trên máy (`npm run build`, `next start -p 3095`, tắt sau khi quay), khung điện thoại 390 × 844, bằng `tools/brand/chip-film/capture.cjs`. Đồng hồ trình duyệt đặt ngày **16/3/2027**, ngoài mọi mùa sự kiện, nên giao diện không có dây đèn hay đồ trang trí mùa (quay lại ngày 20/12/2026).

| Cảnh | Trang quay | Ghi chú |
| --- | --- | --- |
| 3 | `/play`: cuộn qua các kệ game | Ảnh bìa game bên thứ ba là ảnh ngoài, bị chặn và thay bằng ô màu trơn; ảnh bìa game tự làm giữ nguyên |
| 4 | Thẻ "Ghép số 2048" trên `/play`, rồi `/g/merge-2048.html` | Ngón tay hoạt hình chạm đúng thẻ, thẻ phóng thành game, phím mũi tên ghép ô thật |
| 5 | Trang nhóm gia đình, phần "Mời thêm người": **mã QR mời vào nhóm** | Nhóm mẫu "Nhà mình" của `tools/screens/group-fixtures.ts` (tên, số liệu, mã K7M2QX đều bịa; QR trỏ về máy quay, không dẫn tới nhóm thật) |
| 7 | Trang nhóm gia đình, nút "Xem 3D": **Trái Đất 3D của nhóm** (`src/features/pocket-world`) | Cắt tròn quanh quả cầu đang tự xoay. Nhóm mẫu chưa hiện cối xay gió, nên câu thứ hai của Chip đổi thành "Nhìn kìa, mây đang trôi quanh làng mình!" (**chủ dự án duyệt 20/12/2026**) |
| 8 | `/g/snow-duel.html`: đấu máy, ngắm, ném | |

Người chơi giả: trang nhóm nhận phiên "đã đăng nhập" và dữ liệu nhóm giả (như `tools/screens/group-shots.cjs`); các trang khác "chưa đăng nhập"; mọi địa chỉ ngoài máy bị chặn, không gọi mạng ra ngoài. Khung quay nằm ở `.cache/` (không commit); thiếu thì phim tự dùng màn minh hoạ.

## Lồng tiếng và nghe duyệt nhạc

- [`long-tieng.md`](long-tieng.md): kịch bản lồng tiếng VI và EN có mốc thời gian từng câu, người đọc, tốc độ cần đạt, cách thu và đặt tên file (sinh bằng `node tools/brand/chip-film/voice-script.cjs`).
- [`nghe-duyet/`](nghe-duyet/): âm thanh để nghe duyệt mà không cần xem video, cho intro, phim 30s, phim 90s: `-hoan-chinh.m4a` (nhạc, tiếng động, giọng AI tiếng Việt) và `-nhac-nen.m4a` (chỉ nhạc nền). Sinh bằng `PIPER=<piper> node tools/brand/chip-film/listen.cjs`.
- Khi duyệt, cần chủ dự án trả lời: giọng AI có ổn không (tên "Chip" đọc đúng chưa); nhịp nhạc có hợp không (112 BPM bản ngắn, 108 BPM bản 90s); nhạc có lấn lời không; cảnh nào cần đổi.
- **Làm lại giọng:** cài Piper (`pip install piper-tts`), tải mô hình theo `voices.json` vào `tools/brand/chip-film/.cache/voices/`, rồi `PIPER=<piper> node tools/brand/chip-film/render.cjs <phim> --aspect … [--lang en] --voice` (chỉ thay tiếng, giữ nguyên hình).

## Việc còn chờ

1. **Duyệt giọng AI và nhạc** theo [`nghe-duyet/`](nghe-duyet/). Giọng AI là bản tạm; khi có **giọng người thật** (người lồng tiếng có hợp đồng, theo [`long-tieng.md`](long-tieng.md)) thì thay rãnh giọng của `voice.py` bằng các file thu, phần trộn và ghép giữ nguyên.
2. **Tàu lắp dần:** 9KShip chính thức chỉ có 4 nấc lắp, phim đổi nấc kèm cú nảy nhỏ. Muốn lắp mượt từng mảnh thì `filmShip` cần thêm tham số tiến độ.

## Dung lượng

Tổng 16 file mp4 trong repo: **81,8 MB** (file lớn nhất 13,7 MB, dưới giới hạn 15 MB). Lần quay lại màn hình thật (20/12/2026) thay 5 file của phim 90s và 60s; bản cũ vẫn nằm trong lịch sử git. Mọi file dựng lại được bằng `render.cjs`.
