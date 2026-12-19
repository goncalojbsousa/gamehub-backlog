# Hệ Mặt Trời đẹp hơn: 2D và 3D (19/12/2026)

Yêu cầu của chủ dự án (19/12/2026): hình 2D và 3D ở `/journey`, `/journey/system`, `/journey/system/lab`, `/journey#passport` "rất là xấu". Tìm các hệ Mặt Trời đẹp hơn trên GitHub và nguồn mở khác rồi áp dụng cho Game9K, cả 2D lẫn 3D.

Giữ nguyên các quyết định đã có (`docs/quy-tac/03-hanh-trinh-va-thien-van.md`, `docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md`): Mặt Trời ở (0, 0, 0), toạ độ JPL thật, hệ hoàng đạo J2000, trục quay thật, 10 chặng cố định, thu thập hành tinh thật, không đổi "theme" hành tinh.

## 1. Vì sao trước đây xấu

- Bề mặt hành tinh **vẽ bằng mã** (`textures.ts`: noise và vài vết đặt tay), độ phân giải 256–512 px. Đúng về bố cục (lục địa Trái Đất, Vết Đỏ Lớn ở 22° N/S…) nhưng trông như đồ chơi nhựa.
- 3D: nền đen phẳng với 600 chấm ngẫu nhiên, Mặt Trời là quả cầu cam không toả sáng, không khí quyển, vành Sao Thổ vẽ theo bán kính, quỹ đạo một màu xám.
- 2D: bản đồ hệ là các chấm màu đặc; quả cầu 2D dùng cùng bản vẽ bằng mã; con dấu hộ chiếu là gradient CSS.

## 2. Nguồn đã xem (giấy phép đọc từ file thật)

| # | Nguồn | Giấy phép (đã đọc) | Kỹ thuật làm đẹp | Dùng cho Game9K? |
|---|---|---|---|---|
| 1 | **Solar System Scope textures** ([solarsystemscope.com/textures](https://www.solarsystemscope.com/textures/)), bản sao nguyên byte trong [zhangwenqiang0214/solar-system-3d](https://github.com/zhangwenqiang0214/solar-system-3d) `assets/` (commit `e801066`) | Ảnh: **CC BY 4.0**, "based on NASA elevation and imagery data" ([trang ghi công của Qt](https://doc.qt.io/qt-6/qt3d-attribution-solar-system-scope.html) xác nhận). Repo: `LICENSE` MIT, `CREDITS.md` ghi rõ Solar System Scope, CC BY 4.0 | Bản đồ equirectangular 2K cho 8 hành tinh, Mặt Trăng, Mặt Trời; vành Sao Thổ có kênh alpha; đèn thành phố Trái Đất; mây; Ngân Hà 8K | **Có**: bề mặt 9 thiên thể (trừ Trái Đất ban ngày), vành, đèn đêm, mây, nền Ngân Hà. Ghi công trên trang và trong docs |
| 2 | **NASA Blue Marble** trong gói npm [three-globe](https://github.com/vasturiano/three-globe) `example/img/earth-blue-marble.jpg` | Ảnh NASA: phạm vi công cộng. Gói: `LICENSE` MIT | Ảnh vệ tinh thật, màu tự nhiên | **Có** (đã có từ trước ở `public/planets/earth-globe-*.webp`, nay dùng chung cho Trái Đất 2D/3D) |
| 3 | **Yale Bright Star Catalogue, bản 5** (Hoffleit & Warren 1991) dạng JSON trong [brettonw/YaleBrightStarCatalog](https://github.com/brettonw/YaleBrightStarCatalog) (commit `abffb3b`) | Repo: `LICENSE` MIT; dữ liệu danh mục thiên văn công khai (Harvard/CDS) | Vị trí RA/Dec, độ sáng, nhiệt độ màu của ~9 100 sao | **Có**: 1 630 sao sáng hơn cấp 5,0, đúng chỗ, đúng màu (`stars.json`, 37 kB) |
| 4 | **three.js** ([mrdoob/three.js](https://github.com/mrdoob/three.js)), ví dụ `misc_controls_fly` (Trái Đất có mây, normal map), textures `examples/textures/planets/` (`earth_atmos_2048.jpg`, `earth_normal_2048.jpg`, `earth_specular_2048.jpg`, `earth_lights_2048.png`, `earth_clouds_1024.png`, `moon_1024.jpg`) | Mã: `LICENSE` MIT. Ảnh trong `examples/textures` không có file giấy phép riêng ghi nguồn từng ảnh | Normal map, specular cho biển, mây lớp riêng, đèn đêm qua `emissiveMap`, `onBeforeCompile` để vá shader | **Kỹ thuật thì có** (đèn đêm chỉ ở nửa tối, vá shader). **Ảnh thì không** vì không rõ nguồn từng ảnh |
| 5 | **NASA 3D Resources** ([nasa/NASA-3D-Resources](https://github.com/nasa/NASA-3D-Resources)) | Không có file `LICENSE`; `README.md`: "free and without copyright", theo NASA media usage guidelines | Bản đồ khoa học (LRO Mặt Trăng, Viking Sao Hỏa, Cassini Sao Mộc/Sao Thổ), mô hình tàu | **Chưa**: repo rất lớn (vài GB, nhiều ảnh 8K+), lại thiếu file LICENSE theo luật dự án. Ghi lại làm nguồn dự bị có độ chính xác khoa học cao hơn |
| 6 | **USGS Astrogeology** (Mars MDIM, Mercury MESSENGER, Moon LROC WAC mosaics) | Phạm vi công cộng (dữ liệu USGS/NASA) | Bản đồ khoa học gốc, nhiều tầng (màu, độ cao) | **Chưa**: máy build không tới được `astrogeology.usgs.gov`; ảnh gốc hàng trăm MB. Solar System Scope đã dựng từ chính các dữ liệu NASA này |
| 7 | **Celestia** ([CelestiaProject/Celestia](https://github.com/CelestiaProject/Celestia)) | `COPYING`: **GPL v2** | Atmospheric scattering, nhãn, danh mục sao Hipparcos, vòng quỹ đạo | **Không dùng mã, không dùng ảnh** (GPL bị cấm). Chỉ tham khảo cách bố trí nhãn và độ sáng sao theo cấp |
| 8 | **d3-celestial** ([ofrohn/d3-celestial](https://github.com/ofrohn/d3-celestial)) | `LICENSE`: BSD-3. Dữ liệu sao lấy từ HYG (CC BY-SA) | Bản đồ bầu trời 2D SVG/canvas, sao vẽ theo cấp sáng và màu B−V | **Kỹ thuật** (kích thước điểm theo cấp sao, màu theo nhiệt độ). Không lấy dữ liệu (CC BY-SA, share-alike) |
| 9 | **threex.planets** (jeromeetienne) | Mã MIT; ảnh từ planetpixelemporium (không có giấy phép tự do) | Cầu + mây + vành, mẫu rất phổ biến | **Không**: ảnh không có giấy phép rõ |
| 10 | **NASA Eyes on the Solar System** ([eyes.nasa.gov](https://eyes.nasa.gov/apps/solar-system/)), **Solar System Scope** (ứng dụng) | Sản phẩm đóng, chỉ để so sánh | Ảnh thật, quầng Mặt Trời, khí quyển, nền sao thật, quỹ đạo màu mảnh mờ dần phía sau, nhãn chữ luôn đọc được | Dùng làm **chuẩn để so** (mục 5) |

Đã loại: mọi repo không có `LICENSE` (vd. bản sao Solar System Scope trong `elymas/solar-simulator`, giống từng byte nhưng thiếu file giấy phép: không lấy từ đó), mọi thứ GPL/AGPL, "phi thương mại", và ảnh không rõ nguồn.

**Kiểm chứng bản sao:** 12 file `2k_*` trong `zhangwenqiang0214/solar-system-3d` và `elymas/solar-simulator` (hai tác giả không liên quan) trùng MD5 từng file, nên đây là file gốc của Solar System Scope, không phải bản đã sửa. `solarsystemscope.com` không nằm trong danh sách host phiên này được phép; không cần xin thêm host vì bản trên GitHub đủ.

## 3. Kỹ thuật đã áp dụng

### 3D (three.js, chỉ tải sau khi bấm "Xem 3D")

- **Ảnh thật trên bề mặt** (`three-bits.ts` `realSurface`): bản vẽ bằng mã hiện ngay, ảnh thật thay vào khi tải xong (cùng bố cục cột 0 = 180° T nên không lệch). Lỗi tải thì giữ bản vẽ.
  - Cảnh tổng quan dùng bản 1024 px (hành tinh nhỏ trên màn hình). Cảnh một hành tinh dùng 2048 px trên màn hình rộng/dày điểm ảnh, 1024 px trên điện thoại (`preferBig`).
- **Khí quyển Fresnel** (`atmosphere`): quả cầu lớn hơn 3,5%, sáng ở mép, **chỉ ở nửa ngày** (theo hướng Mặt Trời thật). Trái Đất xanh Rayleigh; Sao Kim vàng nhạt; Sao Hỏa, các hành tinh khí mờ hơn.
- **Đèn thành phố và mây Trái Đất** (`planet-3d.tsx`): đèn đêm qua `emissiveMap`, nhân với hệ số chỉ khác 0 ở nửa tối và mờ dần qua đường phân chia ngày đêm; mây vẽ chung trong shader của mặt đất (không thêm một quả cầu trong suốt, tiết kiệm một lớp tô toàn màn hình). Mây là **một ảnh chụp một thời điểm**, quay cùng mặt đất, không bịa chuyển động gió.
- **Quầng Mặt Trời** (`sunGlow`): sprite gradient cộng sáng, không post-processing (không thêm `EffectComposer`, không thêm JS).
- **Vành Sao Thổ** từ ảnh có alpha thật (khe Cassini, vành C mờ), thay cho bảng bán kính. Bóng hành tinh trên vành vẫn tính ở 2D.
- **Bầu trời thật** (`realSky`): ảnh Ngân Hà (toạ độ thiên hà) dán lên quả cầu xa mà toạ độ UV tính từ hướng của từng đỉnh: hoàng đạo J2000 → xích đạo J2000 → thiên hà (ma trận Hipparcos). Kiểm chứng bằng test: tâm Ngân Hà ở giữa ảnh, Đám Mây Magellan Lớn ở u = 0,72 (`tests/player/he-mat-troi-dep.test.ts`). Thêm 1 630 sao Yale BSC là điểm sáng theo cấp sao, màu theo nhiệt độ; Sirius đúng chỗ. Bầu trời đi theo máy quay để luôn "ở vô cực".
- **Quỹ đạo mảnh có gradient** (`solar-3d.tsx`): mỗi quỹ đạo màu của hành tinh (pha xám), độ đậm theo đỉnh, sáng nhất ngay phía sau hành tinh, mờ dần vòng ra phía trước; cập nhật theo thời gian khi kéo thanh ngày.
- **Nhãn tên** hành tinh trong 3D (sprite chữ có viền tối).
- **Vật liệu:** đổi `MeshStandardMaterial` sang `MeshLambertMaterial` (đá và mây không bóng, Lambert là mô hình đúng và rẻ hơn nhiều mỗi điểm ảnh).
- **Tạm dừng khi tab ẩn** (`animate`): huỷ `requestAnimationFrame` khi `visibilitychange` báo ẩn, chạy lại khi hiện. `prefers-reduced-motion` vẫn tắt tự quay.
- Phòng thí nghiệm quỹ đạo 3D: Mặt Trời, Trái Đất, Mặt Trăng dùng ảnh thật, Mặt Trời chiếu sáng hai vật kia, nền trời thật; sao Alpha Centauri và ba vật "hình số 8" là điểm phát sáng theo màu.

### 2D (không three.js)

- **Quả cầu 2D** (`globe-2d.tsx` + `render.ts`): cùng ảnh thật chiếu lên cầu (tải 1024/2048 px), đường phân chia ngày/đêm mềm, tối dần về mép, khí quyển mỏng ở mép nửa ngày, quầng sáng Mặt Trời và viền khí Trái Đất bằng CSS, vành Sao Thổ từ ảnh thật. Bản vẽ bằng mã hiện trước, ảnh thật vẽ lại khi tới.
- **Bản đồ hệ** (`solar-map-2d.tsx`): mỗi thiên thể là quả cầu thật 64 px (WebP ~1 kB), **nửa tối quay ra xa Mặt Trời** đúng hướng; Mặt Trời toả quầng; vành Sao Thổ nhìn từ trên cực hoàng đạo theo đúng độ nghiêng trục (ellipse ép theo hướng trục chiếu xuống, có khe Cassini); quỹ đạo màu hành tinh + vệt sáng mờ dần phía sau hành tinh (30% vòng, 10 bậc); nền tối có chiều sâu. Chấm màu cũ vẫn nằm dưới ảnh làm dự phòng.
- **Phòng thí nghiệm 2D** (`lab-view.tsx`): Mặt Trời, Trái Đất, Mặt Trăng là quả cầu thật có bóng đêm quay ra xa Mặt Trời; các sao là điểm phát sáng.
- **Hộ chiếu / con dấu** (`stage-disc.tsx`): quả cầu 160 px dựng sẵn từ ảnh thật (Trái Đất hướng Việt Nam, Mặt Trăng mặt gần, Sao Hỏa phía Valles Marineris, Sao Mộc phía Vết Đỏ Lớn tự dò trong ảnh, Sao Thổ có vành và bóng trên vành), ~3 kB mỗi cái, `loading="lazy"`. Gradient CSS cũ nằm dưới làm dự phòng.

### Ảnh trong `public/planets/solar/` (dựng bằng `tools/planets/solar.mjs`, không gọi mạng lúc chạy)

| Ảnh | Điện thoại | Máy tính |
|---|---|---|
| Bề mặt 9 thiên thể (WebP) | `<id>-1024.webp`, 2–115 kB | `<id>-2048.webp`, 8–376 kB |
| Trái Đất ban ngày | `earth-globe-1024.webp` 54 kB (có sẵn) | `earth-globe-2048.webp` 191 kB |
| Đèn đêm / mây Trái Đất | 14 / 101 kB | 55 / 375 kB |
| Ngân Hà | 9 kB | 50 kB |
| Vành Sao Thổ (alpha) | 2,5 kB | – |
| Con dấu 160 px ×10 / quả cầu bản đồ 64 px ×10 | 37 kB / 11 kB | – |
| Sao Yale BSC (JSON) | 37 kB | – |

## 4. Trước / sau

Đo ngày 19/12/2026 trên máy build (Next 15.5, `npm run perf:budget`, gzip).

| | Trước | Sau | Ngân sách |
|---|---|---|---|
| JS tải đầu `/journey` | 171 kB (log build) | 172 kB | – |
| JS tải đầu `/journey/system` | 170,1 kB | 171,8 kB | 180 |
| JS tải đầu `/journey/[planet]` | 171,0 kB | 172,5 kB | 180 |
| JS tải đầu `/journey/system/lab` | 177,1 kB | 179,3 kB | 185 |
| JS tải đầu `/` (có thẻ hành trình) | – | 183,0 kB | 190 |
| Ảnh tải đầu, điện thoại (trước khi bấm gì) | ≤ 14 kB | ≤ 67 kB (`/journey/earth`: ảnh Trái Đất 54 kB); hub/hộ chiếu ~37–51 kB; bản đồ ~25 kB | < 1 500 kB |
| Ảnh sau "Xem 3D", điện thoại | 0 | tổng quan 487 kB; Trái Đất 214 kB; Mặt Trăng 161 kB | – |
| Ảnh sau "Xem 3D", máy tính | 0 | tổng quan 528 kB; Trái Đất 704 kB | – |

FPS đo bằng `tools/screens/journey-shots.cjs` trong Chromium headless. **Lưu ý:** máy build không có GPU, WebGL chạy bằng SwiftShader trên CPU, nên số này tỷ lệ với số điểm ảnh, chỉ dùng để so hai phiên bản, **không phải** FPS của điện thoại thật.

| Cảnh 3D | 390×844 trước → sau | 820×1180 trước → sau | 1440×900 trước → sau |
|---|---|---|---|
| Hệ Mặt Trời | 60 → 60 | 60 → 34 | 60 → 40 |
| Phòng thí nghiệm | 60 → 60 | 60 → 44 | 60 → 60 |
| Trái Đất (một hành tinh) | 60 → 60 | 50 → 23 | 60 → 27 |

Đã giảm từ bản đầu (Trái Đất 14–17 FPS) bằng: bỏ lọc dị hướng, bỏ mipmap cho nền trời, Lambert thay Standard, gộp mây vào shader mặt đất. Phần còn lại là các lớp phủ toàn màn hình (bầu trời, khí quyển) mà GPU thật làm rất nhẹ. **Chưa đo trên điện thoại tầm trung thật**; cần đo trước khi coi mục tiêu 60 FPS là đạt.

Kiểm tra: `npx tsc --noEmit`, `npm run lint`, `npm run test:player` (669/669, gồm 5 test mới), `npm run build`, `npm run perf:budget` (mọi trang trong ngân sách), `MOBILE_BASE=http://localhost:3078 npm run test:mobile` (110/110, không cuộn ngang ở 390×844).

### Ảnh chụp

`docs/research/img/he-mat-troi-dep/`: `before-*` và `after-*` cho `journey`, `passport`, `system`, `system-3d`, `lab`, `lab-3d`, `earth`, `earth-3d`, mỗi trang ở `phone` (390×844) và `desktop` (1440×900); ghép nhanh trong `so-sanh-phone.webp` và `so-sanh-desktop.webp` (hàng trên trước, hàng dưới sau). Khách chưa đăng nhập nên chỉ Trái Đất mở được ở `/journey/[planet]`, các hành tinh khác hiện mờ.

## 5. So với NASA Eyes và Solar System Scope (nhận xét thật lòng)

**Đã ngang hoặc gần ngang:**
- Ảnh bề mặt: cùng bộ ảnh Solar System Scope dùng (2K), nên từng hành tinh nhìn gần giống ứng dụng của họ. Trái Đất dùng Blue Marble của NASA, có mây và đèn đêm.
- Quả cầu Trái Đất 2D và 3D ở trang hành tinh giờ là ảnh vệ tinh thật, có khí quyển, ngày/đêm đúng giờ: đây là chỗ thay đổi rõ nhất.
- Nền trời đúng vị trí thật (Ngân Hà, sao sáng), điều Solar System Scope có còn nhiều repo three.js chỉ rắc sao ngẫu nhiên.
- Con dấu hộ chiếu nhìn như hành tinh thật thay vì quả bóng gradient.

**Còn kém:**
- NASA Eyes có bloom thật (post-processing), tán xạ khí quyển vật lý, bóng nhật/nguyệt thực, mô hình tàu thăm dò, chuyển cảnh bay mượt giữa các hành tinh. Game9K chỉ có quầng sprite và Fresnel đơn giản, để giữ JS dưới ngân sách và nhẹ cho điện thoại.
- Ở cảnh tổng quan, hành tinh vẫn nhỏ và mờ (độ mờ 35% cho thiên thể chưa thu thập là luật sản phẩm), nên ảnh thật khó thấy nếu không phóng to. NASA Eyes cho phép bấm vào hành tinh để bay tới; ở Game9K phải sang trang hành tinh.
- Ảnh 2K: nhìn gần sát (thu nhỏ khoảng cách camera tối đa) sẽ thấy mờ; NASA Eyes tải tile 8K+ theo mức phóng.
- Không có normal/bump map (đã xét; bỏ vì thêm 1 ảnh mỗi hành tinh mà ở góc nhìn này khác biệt nhỏ).
- Nhãn 3D là sprite cố định kích thước theo thế giới: xa quá thì nhỏ, có lúc chồng lên nhãn "0, 0, 0".
- FPS trên điện thoại thật chưa đo (mục 4).

## 6. Chưa làm / đề xuất tiếp

1. Đo FPS trên một điện thoại Android tầm trung thật (Chrome) ở `/journey/earth` 3D và `/journey/system` 3D; nếu dưới 50 thì tắt nền Ngân Hà trên máy yếu (giữ sao Yale) hoặc hạ `pixelRatio`.
2. Bấm vào hành tinh trong cảnh 3D tổng quan để camera bay tới (giống NASA Eyes), chung luật mờ cho thiên thể chưa thu thập.
3. Nhãn 3D theo kích thước màn hình (CSS2DRenderer hoặc chiếu toạ độ ra HTML) và tránh chồng như bản 2D (`labels.ts`).
4. Bản đồ khoa học từ NASA 3D Resources / USGS cho Mặt Trăng (LRO) và Sao Hỏa (Viking MDIM) nếu cần độ chính xác cao hơn, sau khi kiểm tra kích thước và giấy phép từng file.
5. Bóng Mặt Trăng trên Trái Đất cho lần nhật thực 02/08/2027 (lịch "Hẹn giờ thiên văn").

## 7. Ghi công

- Ảnh bề mặt, vành Sao Thổ, đèn đêm, mây, Ngân Hà: © [Solar System Scope](https://www.solarsystemscope.com/textures/) (INOVE), **CC BY 4.0**, dựa trên dữ liệu NASA. Đã thu nhỏ, nén WebP, và dựng thành quả cầu nhỏ (con dấu, bản đồ).
- Trái Đất ban ngày: NASA Blue Marble, phạm vi công cộng.
- Sao sáng: Yale Bright Star Catalogue, 5th Revised Ed. (Hoffleit & Warren 1991), qua bản JSON MIT của Bretton Wade.
- Dòng ghi công hiện dưới quả cầu ở `/journey/[planet]`, dưới bản đồ `/journey/system`, dưới hộ chiếu và dưới phòng thí nghiệm (cấu hình Mặt Trời – Trái Đất – Mặt Trăng): "© Solar System Scope (CC BY 4.0) · NASA" (không nhãn tiếng Việt, vì dòng này hiện nguyên văn ở cả 12 ngôn ngữ; sửa 19/12/2026), có liên kết tới trang gốc.
