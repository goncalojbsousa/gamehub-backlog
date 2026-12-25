# Storyboard, animatic và kế hoạch sản xuất phim Chip

Cho kịch bản [`10-chip-quang-cao-30s.md`](../10-chip-quang-cao-30s.md) (30 giây) và [`11-chip-phim-gioi-thieu-90s.md`](../11-chip-phim-gioi-thieu-90s.md) (90 giây). Ngày 19/12/2026, bản nháp.

## Có gì trong thư mục

| File | Nội dung |
| --- | --- |
| `khung-01.svg` … `khung-10.svg` | Storyboard 10 khung của bản 30 giây (1600 × 1020: hình 16:9 + dải ghi số cảnh, thời gian, lời VI/EN, máy quay) |
| `storyboard-30s.png` | Cả 10 khung trong một ảnh |
| `animatic.html` | Animatic chạy thẳng trong trình duyệt (một file, HTML/CSS/SVG + Web Animations, không cần mạng). Thêm `?r=916` để xem khung dọc 9:16, `?auto=0` để chờ bấm nút phát |
| `chip-30s-16x9.mp4` | Animatic quay bằng Playwright, 1280 × 720, 25 khung/giây, khoảng 1,6 MB, **không tiếng** |
| `chip-30s-9x16.mp4` | Như trên, khung dọc 720 × 1280 |

Mọi hình Chip lấy nguyên từ `docs/brand/chip-fox/*.svg` (PR #187). 9KShip lấy từ `tools/brand/9kship/ships.cjs` (hướng B, PR #195); người minh hoạ và cảnh vẽ bằng mã trong `tools/brand/chipfox-brand/lib.cjs`.

## Tự dựng lại

```bash
node tools/brand/chip-fox/make.cjs            # (nếu đổi hình Chip) bộ hình gốc
node tools/brand/chipfox-brand/make.cjs       # logo, lockup (khung 10 dùng lockup)
node tools/brand/chipfox-brand/film.cjs       # khung-*.svg + animatic.html
node tools/brand/chipfox-brand/record.cjs     # storyboard-30s.png + hai file mp4
```

Cần Playwright và Chromium có sẵn trong máy (không chạy `playwright install`) và `ffmpeg` (biến `FFMPEG` nếu không ở `/usr/bin/ffmpeg`). `record.cjs` dùng `recordVideo` của Playwright (WebM, thời gian thật), cắt phần trước khi phim bắt đầu rồi nén H.264 `-crf 30`. Nếu video quá nặng, tăng `-crf` hoặc chỉ giữ `storyboard-30s.png` và mở `animatic.html` để xem.

## Animatic còn thiếu gì

- **Không tiếng:** chưa có lời đọc, nhạc, hiệu ứng. Phụ đề VI/EN hiện ở dưới khung.
- Chuyển động chỉ là đẩy máy nhẹ, nhún, bay, mờ dần; chưa có diễn xuất (chớp mắt, miệng nói, tay vẫy theo khớp).
- Bản 9:16 cắt dải giữa: cảnh 3, 5, 8 bị mất bớt người hoặc Trái Đất (xem ghi chú trong kịch bản 10).
- 9KShip đã là hình chuẩn hướng B (PR #195, qua `ship()` của `lib.cjs`). Cảnh 90 giây có 9KCar và 9KPlow chưa đưa vào animatic.

## Kế hoạch sản xuất bản đẹp

### Công cụ (đều mở, miễn phí)

| Công cụ | Giấy phép | Dùng cho |
| --- | --- | --- |
| **Inkscape** | GPL-2.0 | Sửa SVG nhân vật, tách lớp (tay, đuôi, tai, mắt, miệng) để làm rig |
| **Synfig Studio** | GPL-3.0 | Hoạt hình 2D vector có xương (bones), nội suy; hợp nhất với SVG có sẵn. **Khuyến nghị cho bản 30 và 90 giây** |
| **OpenToonz** | BSD-3-Clause | Nếu muốn vẽ tay từng khung (cảnh nhảy mừng, khói cất cánh) |
| **Blender** (Grease Pencil + 3D) | GPL-2.0+ | Cảnh vũ trụ, Trái Đất 3D, 9KShip 3D nếu sau này cần; dựng và xuất phim cuối |
| **Rive** (trình biên tập) / **Lottie** (định dạng, thư viện `lottie-web` MIT) | Rive: runtime MIT, trình biên tập là dịch vụ có gói miễn phí · Lottie: MIT | Chip động **trong trang web** (nút Hỏi Chip, thông báo), nhẹ hơn video. Không bắt buộc cho phim |
| **Kdenlive** | GPL-3.0 | Ghép cảnh, phụ đề cứng, xuất 9:16 và 16:9 |
| **LMMS**, **Audacity** | GPL-2.0 | Soạn nhạc nền tự làm, cắt và chỉnh tiếng |
| `tools/film/audio.py` (numpy) | Mã của repo | Tổng hợp "pop", "ting", gió, nhạc tạm như phim 08 |

Phần mềm GPL không ràng buộc giấy phép của phim làm ra: phim thuộc Game9K.

### Các bước

1. **Duyệt** bộ nhận diện, kịch bản 10 và 11, tên tàu (mục "Chủ dự án cần quyết" ở PR).
2. **Rig nhân vật:** tách SVG Chip (đầu, tai, mắt 5 biểu cảm, miệng 4 hình nói, thân, tay, chân, đuôi, khăn) thành lớp trong Inkscape; dựng xương trong Synfig. Làm vòng lặp: thở, chớp mắt, vẫy, nhún, nhảy mừng, chỉ tay, ngủ.
3. **Thiết kế bổ sung** (xem danh sách tài sản dưới).
4. **Thu tiếng:** lời đọc VI và EN, giọng Chip (hơi cao, vui), tiếng đếm; hợp đồng chuyển quyền cho từng người.
5. **Nhạc:** soạn nhạc nền 30 và 90 giây; tạo bộ hiệu ứng.
6. **Animatic có tiếng:** đặt lời và nhạc lên animatic này để chốt nhịp trước khi diễn hoạt.
7. **Diễn hoạt** từng cảnh trong Synfig (16:9), làm lại bố cục dọc cho cảnh 3, 5, 8.
8. **Quay màn hình thật** cho bản 90 giây (`node tools/film/capture.mjs`, sau khi trang có Chip cáo).
9. **Ghép, phụ đề, màu** trong Kdenlive; xuất 1080p 16:9 và 1080 × 1920 9:16; kiểm luật theo kịch bản.
10. **Duyệt bản cuối** với chủ dự án, rồi đăng.

### Ước lượng công sức (một người làm hoạt hình 2D có kinh nghiệm)

| Việc | Bản 30s | Bản 90s |
| --- | --- | --- |
| Tách lớp, rig Chip (dùng chung) | 3 ngày | (dùng lại) |
| Thiết kế bổ sung (bối cảnh, người, xe) | 3 ngày | +4 ngày |
| Thu tiếng, nhạc, hiệu ứng | 2 ngày | +2 ngày |
| Diễn hoạt | 5 ngày | +10 ngày |
| Quay màn hình thật, ghép, phụ đề, hai khổ | 2 ngày | +3 ngày |
| Sửa theo góp ý | 2 ngày | +3 ngày |
| **Tổng** | **khoảng 17 ngày công** | **thêm khoảng 22 ngày công** (cả hai bản khoảng 39) |

Nếu dùng Blender cho cảnh vũ trụ và Trái Đất 3D có sẵn trong repo thì cảnh 8 (30s) và cảnh 11, 12 (90s) nhanh hơn khoảng 2 ngày.

### Tài sản cần vẽ thêm

| Tài sản | Ghi chú |
| --- | --- |
| Chip: miệng 4 hình nói (A, O, E, đóng), mắt nhắm chớp, tay theo khớp, quay ngang 3/4 | Từ hình gốc PR #187, giữ đủ nét nhận diện |
| Chip ngồi trong ghế lái 9KShip (thấy cả người qua cửa sổ), ngồi lái 9KCar, 9KPlow | Theo bản chuẩn phương tiện của các phiên khác |
| 9KShip bản chuẩn (hướng B "Tên lửa Chip" đã duyệt, PR #195): 4 giai đoạn đóng (khung, thân dưới, mũi, hoàn thiện), co và duỗi chân đáp, lửa động | Bản nháp ở `docs/brand/chipfox-brand/9kship*.svg` |
| 9KCar (xe tự hành 6 bánh), 9KPlow (xe ủi tuyết) | Bản 90 giây cảnh 11; lấy bản chuẩn từ phiên phương tiện (PR #195) |
| Người hoạt hình: bà, bố, mẹ, hai con; bốn bạn nhỏ | Phẳng, đơn giản, đa dạng màu da và tóc; không giống người thật nào |
| Bối cảnh: đồi cỏ buổi sáng, vườn nhà, phòng khách 8 giờ tối, bãi cỏ/sân chơi không biển hiệu, mặt Trăng, vũ trụ | Không địa danh thật, không chữ trên biển |
| Khung điện thoại để lồng quay màn hình thật | Dùng lại `tools/film/page/lib.js` (`bigPhone`) |
| Hiệu ứng: vòng sáng chạm, sao bay, khói cất cánh, mây, mưa | Vector, màu theo bảng ChipFox |
| Thẻ kết 16:9 và 9:16 | Lockup ChipFox · Game9K có sẵn |
