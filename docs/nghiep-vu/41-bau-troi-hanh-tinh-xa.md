# 41 · Bầu trời hành tinh xa (`/journey/sky`)

Chủ dự án duyệt 19/12/2026. Màn mới của Hành trình: sau chặng cuối (Mặt Trời), người chơi ra ngoài Hệ Mặt Trời và xem **mọi hành tinh ngoài Hệ Mặt Trời đã được xác nhận**, lấy từ dữ liệu thật của NASA, hiện dần theo năm con người tìm ra.

Ý tưởng học từ một trang Framer làm bầu trời hành tinh xa. Chỉ học **ý tưởng** (số năm lớn với nhãn chữ thưa, thẻ viền mảnh có vạch màu theo loại, dải thời gian ở đáy, nền tinh vân nhẹ). Không lấy mã, chữ, bố cục, tên hay tài nguyên của trang đó. Toàn bộ viết lại bằng three.js có sẵn trong repo, theo màu và chữ của Game9K. Trang mẫu có lỗi lệch số (năm 1996 mà ghi 1.396 hành tinh); ở đây năm, số đếm, cột và thẻ đọc chung một bảng nên luôn khớp (có test).

## 1. Mục tiêu

- Một màn đẹp, chạm là hiểu, để người chơi thấy con người đã tìm ra bao nhiêu thế giới khác và tìm ra nhanh thế nào (1992: 2 hành tinh; 2016: 1.503 trong một năm).
- Nối tiếp Hành trình Hệ Mặt Trời: lối vào ở thẻ trên `/journey`, ở hàng link của bảng Hành trình, nổi bật khi đã xong chặng 10, và ở trang xem lại Mặt Trời (`/journey/sun`).
- Học thật: mọi con số từ NASA, không bịa; thiếu số thì ghi "chưa đo được".

## 2. Nguồn dữ liệu

| | |
|---|---|
| Nguồn | NASA Exoplanet Archive, bảng `pscomppars` (Planetary Systems Composite Parameters: mỗi hành tinh đã xác nhận một dòng), qua dịch vụ TAP chính thức `https://exoplanetarchive.ipac.caltech.edu/TAP/sync` |
| Cột lấy | `pl_name, hostname, disc_year, discoverymethod, sy_dist, pl_rade, pl_bmasse, pl_eqt, sy_pnum, ra, dec` |
| Ngày chụp | **19/12/2026** |
| Số dòng | **6.488 hành tinh** (giữ cả 6.488 dòng; 4.877 sao chủ), năm 1992–2026 |
| File | `public/planets/exo/exoplanets.json`: 354 kB, **114,6 kB gzip** (mục tiêu < 150 kB) |
| Công cụ | `tools/planets/exoplanets.mjs` (chạy tay một lần; `NODE_USE_ENV_PROXY=1 node tools/planets/exoplanets.mjs`) |

- Lúc người chơi mở trang **không gọi mạng tới NASA**: dữ liệu là file tĩnh của Game9K (test kiểm tra không có `fetch` ra ngoài).
- Nén theo cột: danh sách sao chủ một lần (tên, khoảng cách parsec, RA, Dec, số hành tinh trong hệ), mỗi hành tinh chỉ giữ chỉ số sao chủ, chữ cái, năm, cách phát hiện, bán kính, khối lượng, nhiệt độ cân bằng (3 chữ số có nghĩa). Giá trị NASA không có thì là `null`.
- Cập nhật: chạy lại công cụ, xem lại số dòng/ngày ở bảng trên và chạy `npm run test:player`.

**Lời cảm ơn theo yêu cầu của NASA Exoplanet Archive** (hiện nguyên văn ở cuối trang, mọi ngôn ngữ):

> This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program.

## 3. Cách chơi

- **Bầu trời**: mỗi chấm sáng là một hành tinh thật.
  - 3D (máy đủ mạnh, `canRender3d()`): Mặt Trời ở giữa, hành tinh nằm đúng hướng sao chủ trên trời (toạ độ xích đạo J2000 đổi sang hoàng đạo như các cảnh 3D khác), xa gần theo thang log của khoảng cách; vòng 10 / 100 / 1.000 / 10.000 năm ánh sáng; nền Ngân Hà và sao sáng thật (`realSky` có sẵn). Kéo để xoay, chụm/cuộn để phóng to, tự quay chậm (tắt khi `prefers-reduced-motion`).
  - 2D (không WebGL 2, máy yếu, tiết kiệm dữ liệu, hoặc bấm "Xem 2D"): bản đồ cả bầu trời theo RA/Dec, vẽ canvas, không three.js. Máy không có WebGL không thấy nút "Xem 3D".
- **Vẽ theo loại suy từ số đo** (`kindOf`, `src/lib/exo/sky.ts`):

| Loại | Điều kiện | Cách vẽ |
|---|---|---|
| Khí khổng lồ | bán kính ≥ 6 R⊕ (không có bán kính: khối lượng ≥ 50 M⊕) | sọc, nóng thì ngả cam đỏ |
| Rất nóng | nhỏ hơn thế và ≥ 1.000 K | đỏ cam phát sáng, vân nứt |
| Cỡ Sao Hải Vương | 1,75–6 R⊕ (hoặc 10–50 M⊕), < 1.000 K | xanh băng nhạt |
| Ôn hoà | < 1,75 R⊕, 180–310 K | xanh lam/lục, viền khí; chỉ nói "nhiệt độ có thể cho nước ở thể lỏng" |
| Đá, cỡ Trái Đất | < 1,75 R⊕, nhiệt độ khác hoặc chưa đo | nâu xám |
| Chưa rõ cỡ | chưa đo bán kính lẫn khối lượng | xám |

  1,75 R⊕ là "khe bán kính" giữa siêu Trái Đất và tiểu Sao Hải Vương (Fulton và cộng sự 2017). Kích thước chấm theo bán kính. Trang ghi rõ màu và vân là hình vẽ theo loại, không phải ảnh chụp. Số đếm theo loại lúc chụp: khí khổng lồ 2.234, cỡ Sao Hải Vương 2.332, rất nóng 1.036, đá 832, ôn hoà 47, chưa rõ 7.
- **Thanh thời gian** ở đáy bầu trời: một cột mỗi năm (chiều cao theo căn bậc hai để năm ít vẫn thấy), kéo hoặc dùng phím mũi tên; nút ▶ chạy từ năm đầu tới nay (0,32 giây/năm), "Tới hôm nay". Năm lớn, số "đã biết", số "tìm thấy trong năm" và cột đọc chung `yearCounts`/`shownAt`.
- **Thẻ số liệu** (chạm hoặc rê): loại (vạch màu), tên, sao chủ, năm, cách phát hiện (11 cách, có dịch), khoảng cách (năm ánh sáng), bán kính, khối lượng (lần Trái Đất), nhiệt độ cân bằng (K và °C), số hành tinh trong hệ. Thiếu số: "chưa đo được". Điện thoại: thẻ nằm đè đáy bầu trời; laptop: cột phải.
- **Lọc theo loại**: chạm một loại trong chú thích để làm nổi hành tinh loại đó (giúp tìm 47 hành tinh ôn hoà).
- **Phút đầu**: một câu của Chíp lồng trong bầu trời ("Kéo thanh năm để xem hành tinh hiện dần. Chạm một chấm sáng để đọc số liệu."), tắt khi người chơi chạm. Không popup.

## 4. Thử thách nhỏ (cố định, không ngẫu nhiên, không phần thưởng may rủi)

| Mã | Thử thách | Xong khi |
|---|---|---|
| `first` | Tìm một hành tinh trong năm đầu tiên của danh sách (1992) | mở thẻ một hành tinh năm 1992 |
| `temperate3` | Mở thẻ 3 hành tinh ôn hoà | 3 hành tinh ôn hoà khác nhau |
| `busiest` | Tìm năm con người tìm ra nhiều hành tinh nhất | người chơi tự đặt thanh năm vào năm đó (2016); nút ▶ không tính |
| `birthYear` | Tìm hành tinh được tìm ra năm bạn sinh | chọn năm (sinh, hoặc năm mình thích) rồi mở một hành tinh năm đó |

- Mỗi thử thách xong một lần, không bao giờ mất.
- **Không cần SQL**: dùng cơ chế sẵn có. Trạng thái lưu trên máy (IndexedDB `meta`, khoá `exoSky:<playerId>`); mỗi thử thách xong gửi một sự kiện `track` tên `exo_sky_challenge` (`props: { id }`) qua outbox như mọi tiến độ khác, máy chủ ghi vào bảng `TrackEvent` có sẵn. Thẻ "Bầu trời hành tinh xa" trên `/journey` hiện số thử thách đã xong.
- Năm sinh **chỉ lưu trên máy** (`localStorage`), không gửi đi, không nằm trong sự kiện.
- Việc có thể làm sau: huy hiệu đếm từ `TrackEvent` (cần thêm chữ huy hiệu và quyết định của chủ dự án).

## 5. Luật nội dung (docs/quy-tac/02)

- Chỉ khoa học đã kiểm chứng. Không nhắc người ngoài hành tinh, UFO, "có sự sống", chuyện kỳ bí (A8). Hành tinh ôn hoà chỉ nói "nhiệt độ có thể cho nước ở thể lỏng".
- Không từ ngữ tôn giáo, không cờ bạc, quay thưởng, phần thưởng may rủi (A1, A2, A6).
- Test `tests/player/bau-troi-hanh-tinh-xa.test.ts` quét chữ tiếng Việt và tiếng Anh tìm từ cấm, và 10 bản dịch tìm "alien/habitable/UFO".

## 6. Ngôn ngữ

- Chữ của màn: `src/components/exo-sky/copy.ts` (vi, en) và `copy-locales/` (zh, es, hi, ar, fr, pt, ru, ja, ko, it, tải khi chọn). **10 ngôn ngữ này dịch máy cẩn thận, cần người bản ngữ rà.** Kiểm tra: `node --import tsx tools/i18n/check-page-copy.mjs ../components/exo-sky`.
- Chữ ở `/journey` (thẻ, link): 6 khoá `exo.*` trong catalogue chung, đủ 12 ngôn ngữ (`tools/i18n/batches/exo-sky.json`).

## 7. Hiệu năng (đo 19/12/2026, Next 15.5, gzip)

| | Số đo |
|---|---|
| JS tải đầu `/journey/sky` (`npm run perf:budget`) | **164,3 kB** (ngân sách 175 kB) |
| JS riêng của trang (bảng build) | 14,7 kB |
| `/journey` sau khi thêm thẻ | 174 kB (bảng build; trước 172) |
| Dữ liệu hành tinh | 114,6 kB gzip, tải sau khi trang hiện |
| three.js | chỉ tải ở màn này, chỉ khi máy vẽ được 3D (`dynamic`, `ssr: false`) |

- 3D: **một** `THREE.Points` cho 6.488 hành tinh, shader vẽ quả cầu có sáng tối, sọc/băng/dung nham theo loại. Đổi năm hay lọc loại chỉ đổi uniform, không dựng lại buffer. Pixel ratio tối đa 1,5, `powerPreference: 'low-power'`, tắt khử răng cưa khi màn dày điểm ảnh.
- Dừng vẽ khi chuyển tab (`visibilitychange`) và khi cuộn khỏi màn hình (`IntersectionObserver`).
- Chọn hành tinh: chiếu các điểm đang hiện ra màn hình, lấy điểm gần nhất (rê chuột tối đa 20 lần/giây).
- Máy không WebGL: bản đồ 2D canvas, sprite vẽ sẵn mỗi loại một lần.

## 8. Kiểm tra

- `npx tsc --noEmit`, `npm run lint`, `npm run test:db`, `npm run test:player` (thêm 10 test), `npm run build`, `npm run perf:budget`, `npm run test:mobile` (thêm `/journey/sky` vào `PAGES`).
- Chụp ở 390×844 và 1440×900 (Chromium headless, SwiftShader): năm 1996 hiện 10 hành tinh, 6 tìm thấy trong năm; 2016: 3.441 và 1.503; 2026: 6.488 và 399.

## 9. Ảnh

| | |
|---|---|
| Điện thoại, 3D, năm 2026 | ![](../research/img/bau-troi-hanh-tinh-xa/dien-thoai-3d-2026.webp) |
| Điện thoại, thẻ hành tinh | ![](../research/img/bau-troi-hanh-tinh-xa/dien-thoai-the-hanh-tinh.webp) |
| Điện thoại, 2D, lọc "Ôn hoà" | ![](../research/img/bau-troi-hanh-tinh-xa/dien-thoai-2d-on-hoa.webp) |
| Laptop, 3D năm 1996 | ![](../research/img/bau-troi-hanh-tinh-xa/laptop-3d-1996.webp) |
| Laptop, 3D năm 2016 và thẻ | ![](../research/img/bau-troi-hanh-tinh-xa/laptop-3d-2016-the.webp) |

## 10. File

- `tools/planets/exoplanets.mjs`, `public/planets/exo/exoplanets.json`
- `src/lib/exo/sky.ts` (loại, đếm theo năm, thử thách, định dạng)
- `src/app/journey/sky/page.tsx`, `src/components/exo-sky/` (màn, 3D, 2D, chữ, thẻ trên `/journey`)
- Lối vào: `src/components/journey/hub/journey-panel.tsx`, `my-journey.tsx`, `src/components/journey/solar/planet-review-view.tsx`
- Test: `tests/player/bau-troi-hanh-tinh-xa.test.ts`
