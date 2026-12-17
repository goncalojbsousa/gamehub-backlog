# Dựng phim 08 bằng code

Phim "Chơi để hiểu thế giới, sống để thương nhau" ([`docs/video/08-phim-gia-tri-cot-loi.md`](../../docs/video/08-phim-gia-tri-cot-loi.md)), dựng hoàn toàn trong máy: HTML/SVG/Canvas + Three.js, Chromium của Playwright chụp từng khung 1920×1080 ở 30 khung/giây, ffmpeg nén H.264. Ghi chú về từng cảnh và việc còn thiếu: [`docs/video/film-08/README.md`](../../docs/video/film-08/README.md).

```bash
npm ci                                      # cần playwright, three, esbuild (đã có trong package.json)
node tools/film/render.mjs                  # quay màn hình (nếu thiếu) + bản 90s, 30s, 15s
node tools/film/render.mjs --versions 90    # một bản
node tools/film/render.mjs --scenes s01,s10 # dựng lại chỉ hai cảnh logo, các cảnh khác lấy từ cache
node tools/film/render.mjs --still s05@6.5  # chụp một khung để xem nhanh (giây trong cảnh)
node tools/film/capture.mjs --force         # quay lại màn hình trang thật
```

Không chạy `playwright install`: Chromium đã có sẵn trong máy. Cần `ffmpeg` (biến `FFMPEG` nếu không ở `/usr/bin/ffmpeg`), `python3` có `numpy`, font Inter cài trong máy.

## Kết quả

- `tools/film/out/game9k-08-{90,30,15}s.mp4` và phụ đề rời `.srt` (thư mục bị `.gitignore`, không commit video).
- `docs/video/film-08/*.png`: ảnh xem trước từng cảnh của bản 90 giây.

## Cấu trúc

| File | Việc |
| --- | --- |
| `render.mjs` | Máy chủ tĩnh, mở trang dựng, chụp từng khung, nén từng cảnh vào `.cache/seg/`, ghép, gọi `audio.py`, ghép tiếng, xuất ảnh xem trước |
| `capture.mjs` | Quay màn hình trang thật `FILM_SITE` (mặc định https://game9khub.vercel.app) trong khung 390×844; ảnh bìa game bên thứ ba bị làm mờ. Trái Đất 3D dựng từ `src/features/pocket-world` (bản local) |
| `audio.py` | Nhạc nền và tiếng "pop", "ting", gió đêm, tự tổng hợp bằng numpy |
| `page/timeline.js` | Thứ tự cảnh và thời lượng từng bản |
| `page/brand.js` | **Logo** cho cảnh 1 và 10 |
| `page/lib.js` | Chíp (theo `src/components/chat/mascot.tsx`), người minh hoạ phẳng, khung điện thoại, bản đồ Việt Nam |
| `page/scenes/sNN-*.js` | Mỗi cảnh một file: `build()`, `render(t)`, `subs()` (phụ đề), `sfx()` (mốc tiếng động) |

Mọi chuyển động là hàm của thời gian, nên chạy lại cho ra đúng từng khung như cũ.
