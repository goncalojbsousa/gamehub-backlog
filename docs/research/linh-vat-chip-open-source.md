# Nghiên cứu mã nguồn mở cho linh vật ChipFox và cây gia phả

Ngày: 19/12/2026. Đi kèm: [`docs/nghiep-vu/41-linh-vat-cao-chip.md`](../nghiep-vu/41-linh-vat-cao-chip.md), [`docs/nghiep-vu/42-gia-pha-chipfox.md`](../nghiep-vu/42-gia-pha-chipfox.md).

Yêu cầu của chủ dự án (nguyên văn):

- "Hãy nghiên cứu thêm open source để làm Linh Vật Chíp cho hiệu quả hơn."
- "Hãy nghiên cứu thêm open source để làm: Hệ gia phả cho Linh Vật cún Chip ông bà, bố mẹ, anh chị em, cháu."

## Cách đo

- **Giấy phép:** đọc **tệp LICENSE thật** trong gói npm (cài vào thư mục tạm, không cài vào dự án). Với Rive, gói npm không có tệp LICENSE nên đọc tệp LICENSE trong repo `rive-app/rive-wasm`. Có ghi chỗ nào trường `license` trong `package.json` khác với tệp LICENSE.
- **Dung lượng:** gói vào một tệp bằng esbuild (`--bundle --minify`, react để ngoài), rồi nén `gzip -9`. Brotli của Vercel thường nhỏ hơn khoảng 10–15%. Tệp WASM đo riêng.
- **Bảo trì:** ngày phát hành gần nhất trên npm (`npm view <gói> time.modified`) tính tới 19/12/2026.
- Không thư viện nào được cài vào dự án ở bước này.

Luật lọc mã đưa vào dự án: chỉ **MIT, Apache-2.0, BSD, zlib, CC0**. ISC tương đương MIT/BSD-2 nên được ghi rõ là "tương đương" để chủ dự án quyết. Công cụ GPL dùng được vì hình vẽ ra thuộc về mình, nhưng mã GPL không được đưa vào dự án.

## 1. Hoạt hình nhẹ cho web

| Cách | Gói, phiên bản | Giấy phép (tệp thật) | JS min+gzip | Tệp phụ | Bảo trì | Gọi mạng ra ngoài? |
| --- | --- | --- | --- | --- | --- | --- |
| **Rive** | `@rive-app/canvas-lite` 2.61.0 | MIT ("Copyright (c) 2020-2021 Rive", repo rive-wasm). Trình soạn Rive là **phần mềm đóng, có gói trả phí** | 61 kB | `rive.wasm` **388 kB gzip** (bản `canvas` đầy đủ: 2,4 MB thô) | Rất tích cực (17/12/2026) | **Có, mặc định**: tải WASM từ `unpkg.com`. Phải tự đặt tệp WASM trong `/public` và gọi `RuntimeLoader.setWasmUrl` |
| **lottie-web** (bản light) | `lottie-web` 5.13.0 | MIT | 49 kB | tệp JSON hoạt hình (thường 10–60 kB) | Chậm (21/05/2025) | Không |
| **dotLottie** | `@lottiefiles/dotlottie-web` 0.84.0 | MIT | 13 kB | `dotlottie-player.wasm` **492 kB gzip** | Tích cực (15/12/2026) | **Có, mặc định**: tải WASM từ jsDelivr hoặc unpkg. Phải tự đặt tệp |
| **Motion** (DOM) | `motion` 15.0.3, `animate()` | MIT | 31 kB | — | Tích cực (15/12/2026) | Không |
| **Motion** (React) | `motion/react` | MIT | 57 kB | — | như trên | Không |
| **SVG + CSS / WAAPI tự viết** | — | của mình | **0 kB** thêm; hình ChipFox chân dung 0,8 kB gzip sau SVGO | — | — | Không |

Robot Chíp hiện tại đã theo cách cuối: `src/components/chat/mascot.tsx` là SVG vẽ trong mã, thở, chớp mắt, mấp máy miệng bằng CSS, và tĩnh khi người dùng chọn giảm chuyển động.

### Độ mượt trên điện thoại tầm trung

- **CSS `transform`/`opacity` trên các nhóm SVG**: trình duyệt chạy trên luồng compositor, không chặn luồng chính. Mượt cả khi trang đang tải game. Không tốn thời gian khởi động.
- **Rive và dotLottie**: vẽ bằng canvas qua WASM, rất mượt khi đã chạy. Nhưng trên máy tầm trung phải tải và biên dịch WASM (khoảng 0,4–0,5 MB gzip), mất vài trăm mili-giây tới hơn một giây. Rive mạnh nhất cho hoạt hình có trạng thái (state machine, ví dụ mắt nhìn theo con trỏ, khẩu hình theo lời nói).
- **lottie-web**: dựng SVG/DOM mỗi khung hình. Hoạt hình nhiều lớp có thể giật trên máy yếu. JSON xuất từ After Effects thường lớn.
- **Motion**: chạy trên WAAPI khi được, mượt như CSS, nhưng thêm 31–57 kB chỉ để làm việc CSS đã làm được.

### Ai đang dùng gì

Blog kỹ thuật của Duolingo mô tả cách dựng khẩu hình nhân vật thành một bộ trạng thái miệng chạy song song với trạng thái thân ([blog.duolingo.com/world-character-visemes](https://blog.duolingo.com/world-character-visemes)). Rive có bài kể Duolingo dùng Rive cho nhân vật Lily ([rive.app/blog](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)). Bài học rút ra: **tách mắt, miệng, thân thành các lớp riêng, mỗi lớp có trạng thái riêng.** Cách tách này áp dụng được cho cả SVG + CSS.

### Khuyến nghị cho các biểu cảm của Chíp

**SVG nội tuyến + CSS (keyframes) cho mọi chuyển động thường ngày.** Để Rive làm phương án mở rộng sau.

| Biểu cảm | Làm bằng | Ghi chú |
| --- | --- | --- |
| Chớp mắt | CSS `scaleY` trên nhóm `#mat`, 4–6 giây một lần | Như robot hiện tại |
| Vẫy tay | CSS `rotate` nhóm `#tay-phai` quanh vai | `transform-origin` ở khớp vai |
| Vẫy đuôi | CSS `rotate` nhóm `#duoi` quanh gốc đuôi, ±8° | Chậm, 2–3 giây |
| Vui mừng | Đổi nhóm mắt và miệng (prop `mood`), nhún `translateY` 1 lần, 3 ngôi sao loé | Không lặp vô hạn |
| Suy nghĩ | Đổi mắt nhìn lên, 3 chấm hiện lần lượt bằng `opacity` | |
| Ngủ | Mắt nhắm, thở chậm `scale` 1.02, chữ "z" bay lên | |

- Ngân sách: **dưới 30 kB cho nút Hỏi Chíp** (mục tiêu của PM). Thực tế ChipFox SVG + CSS chỉ khoảng **2–4 kB gzip**. Rive (khoảng 450 kB cả WASM) và dotLottie (khoảng 505 kB) **vượt ngân sách hơn 15 lần**. Hai thư viện này cũng phá ngân sách trang chủ trong `perf:budget` (183,3/190 kB).
- Chỉ dùng Rive nếu sau này cần khẩu hình theo giọng đọc hoặc mắt nhìn theo con trỏ, và chỉ ở trang riêng (ví dụ /chip), tải sau khi bấm. Khi đó phải tự đặt tệp WASM, không để thư viện tải từ CDN.
- Không cần Motion: hoạt hình nào của Chíp cũng làm được bằng CSS.

## 2. Công cụ vẽ và dựng nhân vật 2D/SVG

| Công cụ | Giấy phép | Dùng vào việc gì cho ChipFox |
| --- | --- | --- |
| **Inkscape** | GPL (công cụ; hình vẽ ra là của mình) | Chỉnh tay bản SVG do `make.cjs` sinh ra; đặt tên lớp và nhóm |
| **Krita** | GPL-3.0 (công cụ) | Vẽ tay ảnh minh hoạ lớn (bìa sự kiện, poster) theo bảng màu ChipFox |
| **Synfig Studio** | GPL-3.0 (công cụ) | Dựng xương 2D và hoạt hình vector cho video quảng cáo (`docs/video/`) |
| **OpenToonz** | BSD-3-Clause (công cụ) | Hoạt hình 2D dài cho phim ngắn; tô màu nhanh |
| **SVGO** | MIT (`svgo` 4.1.0, tệp LICENSE thật) | Tối ưu SVG trước khi đưa lên trang. Thử trên chân dung ChipFox: 3.011 → 2.633 byte, gzip 950 → 792 byte |

### Cách chia lớp SVG (để sau này dựng xương hoặc làm hoạt hình)

Mỗi bộ phận là **một nhóm `<g>` có `id` tiếng Việt không dấu**, và có `transform-origin` đặt ở khớp:

```
#chipfox
  #duoi          (gốc ở mông)
  #tay-sau
  #than   > #bung
  #khan   > #ghim-sao
  #dau    (gốc ở cổ)
    #tai-trai, #tai-phai   (gốc ở chân tai)
    #mat    > #mat-trai, #mat-phai   (mỗi biểu cảm một nhóm con, ẩn hoặc hiện)
    #ma, #mui
    #mieng  (mỗi khẩu hình một nhóm con)
  #tay-truoc     (gốc ở vai)
  #chan-trai, #chan-phai
  #phu-kien      (kính, mũ: dùng cho nhà ChipFox)
```

`make.cjs` đã vẽ theo đúng thứ tự lớp này. Bước 3 của tài liệu 41 chỉ cần bọc từng phần vào nhóm có `id`. Cấu trúc này nhập thẳng được vào Rive hoặc Synfig nếu sau này cần.

## 3. ChipFox 3D (Pocket World, game Xe ủi tuyết)

| Công cụ, tài nguyên | Giấy phép | Dùng thế nào |
| --- | --- | --- |
| **Blender** | GPL (công cụ; mô hình làm ra là của mình) | Dựng ChipFox 3D, dựng xương, xuất glTF |
| **three.js** | MIT (dự án đang dùng `three`) | Hiển thị glTF trong trang |
| **glTF 2.0** | Chuẩn mở của Khronos | Định dạng mô hình |
| **gltf-transform** | MIT (`@gltf-transform/core` 4.5.1, tệp LICENSE thật) | Nén lưới (meshopt), rút gọn, nén ảnh màu xuống KTX2/WebP |
| Mô hình cáo **Quaternius, Kenney** | CC0 | **Chỉ để tham khảo tỉ lệ**, không dùng làm ChipFox |
| **Poly Pizza** | Tuỳ mô hình (CC0 hoặc CC-BY) | Chỉ tham khảo; đọc giấy phép từng mô hình |

**Đường làm ChipFox 3D tự dựng từ bản phác 2D:**

1. Đưa `chip-toan-than.svg` và một hình nhìn nghiêng (vẽ thêm) vào Blender làm ảnh nền.
2. Dựng bằng khối đơn giản (low-poly, khoảng 3–5 nghìn tam giác): đầu cầu dẹt, hai chỏm má, tai nón, đuôi bằng đường cong. Tô màu phẳng theo bảng 7 màu, không cần ảnh texture. Viền đậm bằng cách đảo pháp tuyến (inverted hull), như phong cách "toon" của game Xe ủi tuyết.
3. Dựng xương: cổ, đầu, hai tai, hai tay, hai chân, ba đốt đuôi. Mắt và miệng là các mảnh phẳng đổi theo biểu cảm (shape key), khớp 5 `mood`.
4. Xuất `.glb`, chạy `gltf-transform optimize` (meshopt, bỏ dữ liệu thừa). Mục tiêu dưới 150 kB, chỉ tải trong trang 3D.
5. Trong game Xe ủi tuyết: thay khối Kon-Chan bằng `chipfox.glb` và mô hình 9KPlow. Việc này cần chủ dự án duyệt riêng (tài liệu 41 mục 1).

## 4. Các nền tảng lớn làm linh vật thế nào (chỉ học cách làm, không chép hình)

| Ví dụ | Cách làm | Bài học cho ChipFox |
| --- | --- | --- |
| **Duolingo (Duo)** | Nhân vật có trạng thái theo lớp (mắt, miệng, thân); có bộ quy tắc thương hiệu riêng cho nhân vật | Tách lớp mắt, miệng, thân; mỗi biểu cảm gắn một tình huống cụ thể |
| **Go gopher** | Của Renée French. Theo trang Gopher của Go wiki, giấy phép hiện là Creative Commons Attribution 4.0 (bản cũ ghi 3.0). Cộng đồng tự vẽ nhiều kiểu | Một hình dáng rất dễ nhận ra; giấy phép rõ ràng khiến cộng đồng muốn vẽ theo |
| **Tux** | Larry Ewing vẽ, ai cũng được dùng nếu ghi công tác giả và nói hình được vẽ bằng GIMP | Hình khối đơn giản, nhận ra ở mọi cỡ |
| **Firefox** | Con cáo trong logo là **nhãn hiệu của Mozilla**, có quy định dùng nghiêm ngặt | Linh vật gắn với thương hiệu phải có hướng dẫn sử dụng; ChipFox **không** được giống logo này |
| **Poki, CrazyGames** | Nhận diện chủ yếu bằng logo chữ và màu thương hiệu; không đặt một nhân vật dẫn chuyện cố định ở mọi trang | Linh vật không được che game; Game9K giữ luật "game đi trước" (P2, P7) |

Ghi chú: dòng Poki và CrazyGames là nhận xét khi xem trang, chưa có tài liệu chính thức của hai công ty.

### Bộ quy tắc sử dụng ChipFox (mascot guideline) rút ra

1. **Biểu cảm tối thiểu: 6 kiểu.** Cười (mặc định), vui, suy nghĩ, ngạc nhiên, ngủ và chỉ đường. Mỗi kiểu gắn một tình huống (tài liệu 41 mục 4).
2. **Cỡ nhỏ (dưới 48 px): chỉ dùng chân dung**, không dùng toàn thân hay phương tiện. Dưới 24 px không dùng ChipFox; dùng huy hiệu 9K.
3. **Vùng trống** quanh ChipFox ít nhất bằng 1/8 chiều cao hình.
4. **Không:** đổi màu lông hay khăn (trừ người nhà Chíp ở tài liệu 42), kéo méo, xoay quá 15°, thêm bóng đổ dày, đặt trên nền cam trùng màu lông, cho ChipFox cầm tiền, xúc xắc, vé số hay hộp quà bí ẩn (luật A1, A2), đặt vào màn hình đang chơi.
5. **Ghi tên** theo quy tắc ChipFox/Chíp (tài liệu 41 mục 3).
6. **Hoạt hình** luôn có bản tĩnh khi người dùng chọn giảm chuyển động. Không lặp vô hạn những chuyển động lớn.

## 5. Vẽ cây gia phả trên web

| Thư viện | Phiên bản | Giấy phép (tệp thật) | JS min+gzip | Điện thoại (chạm, thu phóng) | 4 đời, anh chị em | Bảo trì |
| --- | --- | --- | --- | --- | --- | --- |
| **family-chart** (donatso) | 0.9.0 | **MIT** ("Copyright (c) 2021 Donat Soric"). Lưu ý: `package.json` ghi "ISC", tệp LICENSE ghi MIT | 55 kB (kèm d3) | Có kéo và thu phóng (d3-zoom) | Có, dành riêng cho gia phả | 21/10/2025 |
| **topola** | 4.1.1 | Apache-2.0 | 59 kB | Không có sẵn, tự thêm | Có, đọc GEDCOM | 18/12/2026 |
| **d3-hierarchy** | 3.1.3 | ISC (tương đương MIT/BSD-2) | **3 kB** | Tự làm | Cây một gốc. Vợ chồng là hai gốc nên phải tự xử lý | 03/11/2026 |
| **d3-dag** | 2.0.0 | MIT | 44 kB | Tự làm | Có (đồ thị nhiều cha mẹ) | 23/11/2026 |
| **@dagrejs/dagre** | 3.1.5 | MIT | 17 kB | Tự làm | Có (bố cục lớp) | 11/12/2026 |
| **React Flow** (`@xyflow/react`) + dagre | 13.1.0 | MIT | 87 kB + 17 kB | Có sẵn kéo, thu phóng, chạm | Có | 10/12/2026 |
| elkjs (chỉ để so sánh) | 0.12.2 | **EPL-2.0 hoặc GPL-3.0** (không nằm trong danh sách được phép) | 451 kB | — | Có | 25/11/2026 |
| Gramps, Webtrees (chỉ học mô hình dữ liệu) | — | GPL (không lấy mã) | — | — | — | — |

**Mô hình dữ liệu:** GEDCOM 7 (chuẩn mở của FamilySearch) lưu người (`INDI`) và gia đình (`FAM`) tách riêng: một `FAM` gồm hai người lớn và danh sách con. Gramps và Webtrees cũng dùng mô hình "gia đình là nút riêng". Nhà ChipFox dùng cùng ý tưởng nhưng rút gọn:

```ts
type Member = { id: string; gen: 1 | 2 | 3 | 4 };
type Family = { parents: [string, string?]; children: string[] };
```

### Khuyến nghị

Nhà ChipFox là **10 nhân vật cố định**, không đổi theo người chơi. Vì vậy **tự vẽ bằng SVG thuần với toạ độ cố định** là đủ và nhẹ nhất: thêm 0 kB JS, sơ đồ 2,6 kB gzip. `make.cjs` đã làm cách này: `docs/brand/chip-fox/gia-pha/so-do.svg`.

- Trên điện thoại (390 px), không thu phóng mà **xếp lại theo đời**: mỗi đời một hàng cuộn ngang, có đường nối đơn giản (tài liệu 42 mục 4).
- Chỉ khi sau này người chơi tự vẽ gia phả của **gia đình mình** (số người thay đổi) mới cân nhắc `@dagrejs/dagre` (17 kB, MIT) cho bố cục, vẫn vẽ bằng SVG của mình. React Flow (khoảng 104 kB) chỉ đáng dùng nếu cần kéo sửa trực tiếp. Không dùng elkjs (EPL/GPL), không lấy mã Gramps hay Webtrees (GPL).

## 6. Kết luận cho Game9K

| Việc | Chọn | Ngân sách |
| --- | --- | --- |
| Hình gốc | SVG sinh bằng `tools/brand/chip-fox/make.cjs`, chỉnh tay bằng Inkscape nếu cần, tối ưu bằng SVGO | Chân dung dưới 1 kB gzip |
| Hoạt hình trên trang (Hỏi Chíp, thẻ, thông báo) | SVG nội tuyến + CSS keyframes, tôn trọng giảm chuyển động | **Dưới 30 kB** (thực tế khoảng 2–4 kB) cho nút Hỏi Chíp |
| Hoạt hình có trạng thái phức tạp (sau này) | Rive, chỉ ở trang riêng, tải sau khi bấm, tự đặt tệp WASM | Không nằm trên trang chủ |
| Video quảng cáo | Synfig hoặc OpenToonz | — |
| 3D | Blender → glTF → gltf-transform → three.js | Dưới 150 kB, chỉ trang 3D |
| Cây gia phả nhà Chíp | SVG thuần, toạ độ cố định | 0 kB JS |

**Bước tiếp theo:**

1. Chủ dự án duyệt hình (tài liệu 41 mục 9).
2. Bọc lớp SVG theo cây `id` ở mục 2 và viết `ChipFox` component thay `Mascot`.
3. Chạy `npm run perf:budget` để xác nhận trang chủ vẫn dưới 190 kB.
4. Viết `docs/brand/chip-fox/HUONG-DAN.md` từ mục 4.

## Nguồn

- Tệp LICENSE trong các gói npm ở trên (cài tạm ngày 19/12/2026) và `rive-app/rive-wasm/LICENSE`.
- [Duolingo: world character visemes](https://blog.duolingo.com/world-character-visemes)
- [Rive: Duolingo's AI-powered video call brings Lily to life](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- [Go wiki: Gopher](https://go.googlesource.com/wiki/+/HEAD/Gopher.md)
- Tra trùng tên "ChipFox": [Justia Trademarks](https://trademarks.justia.com/994/35/chickyfox-99435912.html) (kết quả gần nhất: CHICKYFOX, KIPFOX, CHIP).
