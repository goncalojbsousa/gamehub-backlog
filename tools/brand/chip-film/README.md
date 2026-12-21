# Mã dựng phim hoạt hình Chip (ChipFox)

Dựng intro logo, phim 30 giây và phim 90 giây ở [`docs/video/chip-phim-intro/`](../../../docs/video/chip-phim-intro/README.md). Chạy offline: SVG vẽ bằng mã, Playwright (đã cài sẵn) chụp từng khung 30 khung/giây, ffmpeg ghép, numpy tổng hợp âm thanh.

```bash
node tools/brand/chip-film/check-rig.cjs            # Chip của phim trùng hình gốc đã duyệt (6 tư thế)
node tools/brand/chip-film/render.cjs 30s           # 16:9 và 9:16, phụ đề VI in lên hình, kèm .srt VI và EN
node tools/brand/chip-film/render.cjs 90s --aspect 169,916,11
node tools/brand/chip-film/render.cjs intro --aspect 169 --lang en
node tools/brand/chip-film/render.cjs 60s --aspect 169,916      # bản rút; intro3s cho intro 3 giây
node tools/brand/chip-film/capture.cjs              # cần server: npm run build && NEXT_TELEMETRY_DISABLED=1 npx next start -p 3095
node tools/brand/chip-film/render.cjs 30s --stills 1.5,10.4 --aspect 916   # ảnh tĩnh để soát
node tools/brand/chip-film/poster.cjs               # poster, thumbnail, ảnh bìa
node tools/brand/chip-film/sheet.cjs                # bộ hình SVG nhân vật, bối cảnh, đạo cụ
```

Khung ảnh tạm nằm ở `.cache/` (không commit). Một phút phim 16:9 mất khoảng 1 phút dựng trên máy 4 nhân.

| File | Việc |
| --- | --- |
| `ease.cjs` | easing, khoá thời gian, lò xo, nhịp chớp mắt, cú nhảy squash and stretch |
| `rig.cjs` | Chip có khớp: chép đúng nét `tools/brand/chip-fox/make.cjs` (PR #187), thêm chớp mắt, liếc, khẩu hình A/O/E/M theo âm tiết, tay nội suy giữa tư thế, chân bước, đuôi, khăn, tai, co giãn |
| `check-rig.cjs` | so từng điểm ảnh Chip của phim với `docs/brand/chip-fox/*.svg` |
| `ship.cjs` | 9KShip và 9KCar: dùng bản chính thức của `tools/brand/9kship/ships.cjs` (PR #195, 4 nấc lắp có cú nảy khi đổi nấc); chỉ khi thiếu file đó mới dùng hình tạm |
| `world.cjs` | trời, đồi, cây, mây, chim, vũ trụ, Trái Đất, Mặt Trăng, hành tinh, phòng khách, sân chơi, Garage, điện thoại, màn game, QR minh hoạ, XP, khói, sao giấy, logo |
| `props90.cjs` | đạo cụ phim 90 giây: kệ game minh hoạ, Trái Đất mini, bản đồ 10 chặng theo kinh độ thật, cờ, bóng, ghế, trời chiều và bình minh, Sao Hỏa |
| `kit.cjs` | đặt Chip, người, tàu; máy quay, parallax; Chip "sống" (thở, chớp mắt, đuôi, khăn) |
| `core.cjs` | ghép cảnh, chuyển cảnh (mờ, vòng tròn, quét, loé trắng), phụ đề, nhãn, .srt, danh sách tiếng động |
| `film-intro.cjs`, `film-30s.cjs`, `film-90s.cjs` | ba phim, mỗi cảnh một hàm `draw(t, ctx)` cho 16:9, 9:16, 1:1 |
| `film-config.cjs` | con số dễ đổi (số game ở cảnh 3); đổi xong dựng lại riêng cảnh đó bằng `render.cjs <phim> --only c03` |
| `film-cuts.cjs` | bản rút: intro 3 giây (`intro3s`), phim 60 giây (`60s`) |
| `voice.py`, `voices.json` | giọng đọc AI tạo trên máy bằng Piper (MIT): tiếng Việt vais1000 (CC BY 4.0, ghi nguồn), tiếng Anh ljspeech (phạm vi công cộng); bảng cách đọc; mô hình tải vào `.cache/voices/` |
| `voice-script.cjs`, `listen.cjs` | kịch bản lồng tiếng có mốc thời gian (`long-tieng.md`); âm thanh để nghe duyệt (`nghe-duyet/`, bản hoàn chỉnh và bản chỉ nhạc nền) |
| `fake-date.mjs` | dời đồng hồ Node sang ngày quay, để dữ liệu nhóm giả không mang đồ trang trí mùa |
| `capture.cjs` | quay màn hình thật của bản build trên máy (cổng 3095) cho cảnh 3, 4, 5, 7, 8 phim 90s: kệ game, 2048, mã QR nhóm và Trái Đất 3D (nhóm giả), Đấu pháo tuyết; đồng hồ trình duyệt ngày 16/3/2027 để không có đồ trang trí mùa; không có khung quay thì phim dùng màn minh hoạ |
| `audio.py` | nhạc và tiếng động tự tổng hợp (mượn hàm của `tools/film/audio.py`) |
| `render.cjs`, `poster.cjs`, `sheet.cjs`, `contact.cjs` | quay, ảnh bìa, bộ hình, bảng xem nhanh |

Không sửa file nào của `tools/brand/chipfox-brand/` (chỉ `require` lib.cjs).
