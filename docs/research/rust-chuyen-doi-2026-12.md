# Có nên chuyển Game9K sang Rust không? (nghiên cứu khả thi, 21/12/2026)

> Chỉ là nghiên cứu. Không sửa code sản phẩm, không đụng Supabase, Vercel hay DNS.
> Số đo WASM ở mục 4 là thí nghiệm nhỏ chạy trong thư mục tạm của phiên, không nằm trong repo.

## Kết luận ngắn

- **Không chuyển toàn bộ (A).** Cần khoảng 80–160 người-tuần, mất Auth.js, ISR/SSG đang dùng trên Vercel và trang 12 ngôn ngữ dựng sẵn cho SEO. Người chơi không thấy lợi ích nào đo được: nút thắt hiện nay là game bên thứ ba nặng và CPU điện thoại tầm trung, không phải máy chủ Node.
- **Không chuyển cả game con sang engine Rust (macroquad/Bevy).** Bản "chạm để ghi điểm" tối thiểu bằng macroquad đã nặng **khoảng 146 kB gzip**, bản Bevy một sprite **khoảng 3,3 MB gzip**, trong khi cả game 2048 hiện tại chỉ **2,6 kB gzip**.
- **Khuyến nghị: C (giữ nguyên), kèm một thử nghiệm nhỏ có hạn của B.** Chỉ đưa **phần tính toán** của một game sang Rust/WASM, còn canvas, giao diện và `g9k.js` vẫn ở JS. Ứng viên duy nhất có lý do là máy cờ vua (`chess-core.js`, chạy trong Web Worker). Chỉ giữ lại nếu thử nghiệm đo được lợi ích (mục 6).

## 1. Hai repo tham khảo làm gì, giấy phép

| Repo | Làm gì | Giấy phép |
| --- | --- | --- |
| [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything) | Công cụ dòng lệnh: **ghi lại** hành vi chương trình gốc (TS/JS, Python, Go…), **chạy lại** đúng các đầu vào đó với bản Rust rồi báo chỗ lệch (`record`, `diff`, `gate`). Lệnh `worth-it` đo một lần chạy thật để xem chuyển sang Rust có đáng không, và khuyên **giữ bản gốc** khi không đạt mục tiêu. Có chế độ "whole app": ghi lại HTTP rồi chuyển dần từng route qua một "front door". | MIT (`LICENSE-MIT`). Bản Pro và app Rustify là sản phẩm riêng, không xét ở đây. |
| [erkamyaman/rea-games](https://github.com/erkamyaman/rea-games) | Ghi lại 10 game web mã nguồn mở (giả đồng hồ, ghi lại từng số ngẫu nhiên), viết đặc tả `GAME.md`, rồi kiểm từng bản dựng lại (web, Godot, Rust/Bevy, Unity) phải trùng **mọi trạng thái** của bản ghi. | MIT (`LICENSE`). Mỗi game gốc trong `originals/` giữ giấy phép riêng (MIT/BSD-3, có vài tệp âm thanh CC BY và phông chỉ dùng cá nhân đã bị loại, ghi ở `NOTICE`). |

Điều rút ra cho Game9K:

1. Cả hai đều xoay quanh **chứng minh bản mới hành xử giống bản cũ**, không phải "Rust tự động nhanh hơn". README của rust-anything ghi rõ có những port **chậm hơn** JS: mẫu số điện thoại của Maskito 0,52×, `parseDate` 0,72×. Với Three-rs, bản Rust chỉ thắng JS 0/15 cặp đo khi mỗi lần gọi một đường cong, và 14/15 khi gom 50 đường cong một lần gọi. Chi phí đi qua ranh giới JS↔WASM ăn hết lợi ích khi hàm nhỏ.
2. Các bản Bevy của rea-games là **ứng dụng desktop**: README ghi chúng chỉ được chơi trên Windows, phần được kiểm là lõi logic chạy qua runner JSON. Repo không có bản Bevy chạy trên web/WASM để đo kích thước.
3. Nếu dùng, chỉ **dùng công cụ/ý tưởng** (MIT, được phép). Không chép game từ rea-games vào Game9K: game Dino là bản sao trò khủng long của Chrome, vướng luật không làm game nhái thương hiệu. Các game kia cũng trùng thể loại đã có (2048, Snake, Dò mìn) nên không có lý do lấy.
4. **Video YouTube** (https://www.youtube.com/watch?v=P3MHiFP52rY): **chưa xem được.** Mạng của phiên chặn `www.youtube.com` (HTTP 403). Báo cáo này không dựa vào nội dung video.

## 2. Kiểm kê code hiện tại

Đếm bằng `find … | xargs cat | wc -l` (không có `cloc`), gồm tệp `.ts/.tsx/.js/.mjs/.html/.css/.sql/.prisma`, tính cả dòng trống và chú thích.

| Phần | Tệp | Dòng | Ghi chú |
| --- | ---: | ---: | --- |
| Trang Next.js (`src/app`, trừ `api/`) | 345 | 37.030 | 14 trang `revalidate` (ISR), 5 trang `generateStaticParams`, cây `[lang]` cho 12 ngôn ngữ, `sitemap`, `robots`, `manifest` |
| API route (`src/app/api`) | 195 (188 `route.ts`) | 8.668 | Gồm 2 cron Vercel (`vercel.json`) |
| Component (`src/components`) | 415 | 46.801 | 350 tệp `'use client'` trong `src/` |
| ↳ trong đó `src/components/play` | 27 | 4.891 | Khung trang chơi, Chip, bảng kết quả |
| `src/lib` | 288 | 27.941 | Auth.js (Google, Zalo, Discord, Steam), kệ game, tìm kiếm, i18n, perf |
| `src/features` (hành tinh 3D, three.js) | 21 | 16.880 | |
| `src/constants` (chủ yếu chữ 12 ngôn ngữ) | 26 | 77.727 | Dữ liệu, chuyển sang công nghệ nào cũng giữ được |
| services/data/hooks/context/utils/interfaces | 35 | 4.076 | |
| Prisma + SQL | 94 | 11.103 | `schema.prisma` 2.159 dòng, 102 model; 8.944 dòng SQL migration |
| Game tự làm `public/g/` | 77 | 32.975 | Có `vendor/` (three r128, peerjs, qrcode, đã nén) |
| Mã nguồn Chip Courier (`games/`) | 38 | 22.479 | |
| Test (`tests/`: player 127, mobile 17, coop 2) | 146 | 19.661 | Cộng 63 tệp test SQL trong `tools/db-test` |
| Công cụ (`tools/`) | 112 | 8.661 | |
| **Tổng mã (không tính chữ i18n)** | | **≈ 236.000** | Tính cả chữ: ≈ 314.000 |

Game con trong `public/g/` (HTML + JS riêng của game, chưa tính `g9k.js`, `shell.*`, `fx.js` dùng chung, khoảng 10 kB gzip):

| Game | Dòng | Byte (thô) | Nặng tính toán? |
| --- | ---: | ---: | --- |
| bubble-pop, quick-tap, memory-match, mental-math, merge-2048 | 77–105 mỗi game | 3,5–5,7 kB | Không |
| number-order, snake, five-balls | 177–242 | 11–12 kB | Không |
| minesweeper, sudoku, gomoku, tower-stack, mandarin-square-capturing | 382–605 | 21–37 kB | Nhẹ (AI caro/ô ăn quan nông) |
| chess-3d, snow-maze, star-raid, chain-fold, chess-ladder, snow-duel | 760–1.264 | 46–82 kB | **Chỉ máy cờ vua** (`chess-core.js`: negamax, quiescence, sách khai cuộc; chạy trong `chess-ladder-worker.js`) |
| chip-taxi-puzzle | 1.952 | 128 kB | Đồ hoạ 3D do three.js lo |
| snow-plow | 14.258 | 570 kB | Phần lớn là dữ liệu và cảnh; đồ hoạ do three.js lo |
| chip-courier | 4.250 | 946 kB (kèm phông) | Đồ hoạ |

## 3. Chấm khả thi từng phần

### 3.1 Game con → Rust + WebAssembly

| Cách | Khả thi | Tải đầu | Gọi `g9k.js` |
| --- | --- | --- | --- |
| **Chỉ lõi logic** sang Rust (`wasm32-unknown-unknown`, xuất hàm C ABI, không cần wasm-bindgen); canvas, giao diện, chữ vẫn JS | Khả thi, rủi ro thấp | Đo được: lõi trượt-gộp 2048 là **838 B, 497 B gzip** (mục 4) | **Giữ nguyên.** JS vẫn gọi `G9K.ready()`, `G9K.score()`, `G9K.roundEnd()` |
| **Cả game** bằng engine Rust (macroquad 0.4, MIT/Apache-2.0) | Khả thi về kỹ thuật | Đo được: **≈ 146 kB gzip** cho game một nút (136 kB WASM + 10 kB `mq_js_bundle.js`), gấp khoảng 55 lần cả game 2048 hiện tại | Phải viết cầu nối (plugin JS của miniquad hoặc hàm `extern`) để gọi `G9K.*`. Chữ 12 ngôn ngữ, ô nhập liệu và trợ năng phải tự dựng trong canvas |
| **Cả game** bằng Bevy (MIT/Apache-2.0) | Khả thi nhưng nặng | Đo được ở mục 4 | Như macroquad. Đo được: **≈ 3,3 MB gzip** cho một sprite, gấp hơn 1.000 lần game 2048 hiện tại |

Đối chiếu với ngân sách: skill `game9k-fast-load` đặt "Ổn" là JS riêng của trang ≤ 20 kB, tổng tải đầu ≤ 220 kB. `npm run perf:budget` đo trang Next, không đo iframe `/g/*.html`, nhưng cùng tinh thần: một game macroquad tự nó đã gần bằng cả ngân sách trang `/play` (180–210 kB). Lõi logic WASM vài trăm byte thì không đáng kể.

Lợi ích tốc độ: 19/21 game là game lượt hoặc game hành động đơn giản. Thời gian mỗi khung hình nằm ở vẽ canvas/WebGL, chỗ mà WASM vẫn phải đi qua cùng API của trình duyệt. Chỉ máy cờ vua là vòng lặp CPU thuần. Nhưng máy cờ **giới hạn theo thời gian** (`ms: 250–1400`) và cố tình yếu (`noise`, `wild`) để hợp từng đối thủ. Engine nhanh hơn sẽ nghĩ sâu hơn trong cùng thời gian, tức **mạnh hơn chứ không trả lời nhanh hơn**, nên phải chỉnh lại độ khó. Lợi ích cho người chơi là pin và nhiệt máy, cần đo mới biết.

### 3.2 API/backend → Rust (axum + sqlx/SeaORM)

- **Viết lại:** 188 route, khoảng 28 nghìn dòng `src/lib` phía server, truy vấn Prisma của 102 model sang sqlx (MIT/Apache-2.0) hoặc SeaORM, web-push, JWT, gọi API Anthropic. **Giữ được:** Postgres/Supabase và toàn bộ SQL migration, vì database không đổi.
- **Mất Auth.js:** phải tự dựng đăng nhập Google, Discord (crate `oauth2` 5.0, MIT/Apache-2.0; `openidconnect` 4.1, MIT), Zalo (nhà cung cấp riêng, đang tự viết ở `src/lib/auth/zaloProvider.ts`), Steam (OpenID 2.0, Rust không có thư viện phổ biến), cùng cookie, phiên và liên kết tài khoản. Đây là phần rủi ro bảo mật cao nhất nếu viết lại.
- **Vercel:** Rust chạy được dưới dạng Vercel Function qua runtime chính thức, nhưng tài liệu vẫn ghi **Beta** ([docs](https://vercel.com/docs/functions/runtimes/rust), [changelog](https://vercel.com/changelog/rust-runtime-now-in-public-beta-for-vercel-functions), [hướng dẫn 04/12/2026](https://vercel.com/kb/guide/vercel-functions-on-rust)). Mỗi handler là một hàm trong `api/`, không phải một app axum chạy liên tục. Cách khác là chạy container (repo đã có `Dockerfile`), nhưng đó là đổi hạ tầng.
- **Lợi ích:** README rust-anything nêu json-server bản Rust phục vụ 115.000 so với 19.700 req/s, và nói Anthropic giảm khoảng 70% CPU mỗi request. Đó là số của **dịch vụ lưu lượng rất lớn** do tác giả repo công bố. Game9K đang ở lưu lượng mà chi phí Vercel/Supabase không do CPU Node quyết định, nên các số đó không áp vào đây được.

### 3.3 Giao diện → Leptos / Dioxus / Yew

- **SEO:** cổng sống nhờ HTML dựng sẵn (ISR/SSG), 12 ngôn ngữ có đường dẫn riêng, hreflang và sitemap. Leptos có SSR và hydration, nhưng sách Leptos chỉ hướng dẫn **CSR** (trang tĩnh) lên Vercel. SSR thì chỉ tới container (Fly.io), AWS Lambda, Deno/Cloudflare ([Leptos book: SSR](https://book.leptos.dev/deployment/ssr.html), [CSR](https://book.leptos.dev/deployment/csr.html)). Không có ISR kiểu Next. Đi CSR thì mất HTML cho máy tìm kiếm; đi SSR thì phải rời mô hình Vercel hiện tại.
- **Độ chín:** trên crates.io lúc tra (21/12/2026), bản mới nhất của Leptos là 0.9.0-rc2 (MIT), của Dioxus là 0.8.0-alpha.4 (MIT/Apache-2.0), đều trước 1.0 và đổi API giữa các bản. React 19/Next 15 đang dùng là bản ổn định.
- **Hệ sinh thái mất:** three.js (cảnh hành tinh 3D, 16.880 dòng ở `src/features`), PeerJS, react-hook-form, zod, Tailwind (vẫn dùng được với class), Playwright vẫn test được HTML. Mọi thư viện JS phải gọi qua `wasm-bindgen` hoặc viết lại.
- **Kích thước:** mỗi trang Leptos/Dioxus tải một tệp WASM của cả app. Repo này chưa đo được số cụ thể, nhưng engine nhỏ nhất đo ở mục 4 đã 136 kB gzip, nên khó tin một app 350 component vừa ngân sách 165–220 kB mà nhóm vừa giảm từ 315 kB xuống (tài liệu `giam-nang-trang-chu.md`).
- **PWA:** `public/sw.js` và `manifest.ts` là JS/JSON thuần, giữ được.

## 4. Thí nghiệm đo kích thước (21/12/2026, Rust 1.97.0)

Dựng trong thư mục tạm, profile `release`, `opt-level="z"`, `lto=true`, `codegen-units=1`, `panic="abort"`, `strip=true`. Chưa chạy `wasm-opt` (máy không có): dùng nó có thể nhỏ thêm, nhưng không đổi bậc độ lớn.

| Bản dựng | `.wasm` thô | gzip -9 | Ghi chú |
| --- | ---: | ---: | --- |
| Lõi logic 2048 (`no_std`, 4 hàm xuất: `set`, `slide`, `score`, `board_ptr`) | 838 B | **497 B** | Chạy trong Node: `[2,2,4,0]` trượt trái thành `[4,4,0,0]`, điểm 8 |
| macroquad 0.4.16, game một nút (vòng tròn, đếm điểm, chạm) | 362.689 B | **136.126 B** | Cộng `mq_js_bundle.js` 37.407 B (10.269 B gzip), tổng ≈ 146 kB gzip. Biên dịch lần đầu 12 giây |
| Bevy 0.17, một sprite (tối giản tính năng, `webgl2`) | 11.948.998 B | **3.307.004 B (≈ 3,3 MB)** | Chưa qua `wasm-bindgen` (cần thêm tệp JS keo). Biên dịch lần đầu 3 phút 22 giây |
| *Đối chiếu:* `merge-2048.html` + `.js` hiện tại | 5.653 B | **2.571 B** | Cả game chơi được |
| *Đối chiếu:* `snake`, `minesweeper`, `sudoku` | | 4,4 / 7,2 / 7,2 kB | Cả game |
| *Đối chiếu:* `g9k.js` + `shell.*` + `fx.js` (dùng chung) | | 10,0 kB | |

Đọc kết quả: **WASM rất nhẹ khi chỉ chứa logic, và rất nặng khi mang theo engine.** Với game con của Game9K, Rust chỉ hợp ở vai trò "lõi tính toán" do JS gọi.

## 5. Ước lượng thời gian

Giả định chung (ước lượng, không phải số đo):
- 1 lập trình viên thạo cả TS và Rust. Tốc độ viết lại có kiểm tương đương hành vi khoảng **1.500–3.000 dòng mã sản phẩm mỗi tuần**, gồm cả viết test. Mức thấp áp cho auth, SEO và phần có trạng thái; mức cao cho UI lặp lại.
- 1 "phiên Claude" là một phiên làm việc như phiên này, chuyển và kiểm được khoảng **3.000–8.000 dòng**, rồi chủ dự án duyệt PR. Số phiên chưa tính thời gian chủ dự án duyệt và sửa lỗi sau khi phát hành.
- Phần chữ i18n (≈ 78 nghìn dòng), SQL migration và ảnh giữ nguyên, không tính.
- Tham chiếu ngoài: README rust-anything kể Shopify chuyển Storefront Renderer từ Ruby sang Rust "trong khoảng 90 ngày", với cả một nhóm và bộ ví dụ ghi sẵn. Đây là một dịch vụ, không phải cả cổng web.

| Phương án | Khối lượng | Người-tuần (1 lập trình viên) | Phiên Claude | Rủi ro chính |
| --- | --- | ---: | ---: | --- |
| **A. Chuyển toàn bộ** | ≈ 200 nghìn dòng sản phẩm (trang, component, lib, 3D, API, game) + viết lại khoảng 20 nghìn dòng test + đăng nhập 4 nhà cung cấp + SEO 12 ngôn ngữ + hạ tầng mới | **80–160** (thêm 15–25% cho chạy song song và sửa hồi quy) | **40–100** | Hồi quy đăng nhập, mất thứ hạng SEO, rời Vercel/ISR, framework trước 1.0, khó tuyển người, CI biên dịch Rust lâu |
| **B. Chỉ phần tính toán của game nặng sang WASM** | Thử 1 lõi nhỏ (2048 hoặc Dò mìn) + máy cờ (`chess-core.js` 583 dòng) + tích hợp Worker + test so khớp kiểu rust-anything/rea-games + bước build WASM trong CI | **3–6** | **3–8** | Không có lợi ích thấy được (game nhẹ); máy cờ đổi độ khó; thêm Rust vào CI |
| **C. Không chuyển** | 0 | **0** | **0** | Không có rủi ro mới; tiếp tục giữ ngân sách hiện tại |

## 6. Lợi ích thật so với chi phí

| | Có nguồn/đo được | Áp vào Game9K |
| --- | --- | --- |
| Tốc độ server | json-server Rust 115k so với 19,7k req/s; Anthropic giảm ~70% CPU (README rust-anything) | Không phải nút thắt hiện tại: trang nóng đã là ISR/CDN |
| Tốc độ tính toán | Fuse.js 5,3× (một nhân), nhưng có hàm **chậm hơn** (0,52×, 0,72×); hàm nhỏ thua do chi phí ranh giới (Three-rs 0/15) | Chỉ máy cờ là vòng CPU thuần, và nó giới hạn theo thời gian |
| Kích thước tải | Đo ở mục 4: lõi 0,5 kB; engine 136+ kB | Engine Rust làm game **nặng hơn** hàng chục lần |
| An toàn bộ nhớ | Rust chặn lỗi bộ nhớ lúc biên dịch | JS/TS đã an toàn bộ nhớ; lỗi thật của dự án là logic, auth, nội dung. Không có lợi ích ở đây |
| Chi phí | 80–160 người-tuần (A); CI thêm toolchain Rust và WASM; tuyển người biết Rust + web khó hơn TS | Bỏ lỡ việc người chơi thấy được (game, sự kiện, tốc độ tải game bên thứ ba) |

## 7. Khuyến nghị và bước thử nhỏ nhất

**Chọn C.** Giữ Next.js và game JS. Nếu chủ dự án muốn có số liệu thật trước khi đóng câu hỏi, làm **một thử nghiệm B có hạn 1 tuần**:

1. **Chỉ máy cờ** (`chess-core.js`: `negamax`, `quiesce`, sinh nước đi) sang Rust `no_std`/`wasm32-unknown-unknown`, gọi từ `chess-ladder-worker.js`. Giao diện, `g9k.js` và luồng `postMessage` giữ nguyên, bản JS là đường lùi.
2. **Ghi trước, chuyển sau** (ý tưởng của rust-anything/rea-games, MIT): ghi khoảng 1.000 thế cờ FEN với độ sâu cố định và nước đi bản JS chọn (tắt `noise`/`wild`). Bản Rust phải trùng 100%.
3. **Đo trên Android tầm trung** (Playwright giả lập + một máy thật): số nút duyệt mỗi giây JS so với WASM ở cùng độ sâu, kích thước `.wasm` gzip (mục tiêu ≤ 30 kB), thời gian tải worker.
4. **Ngưỡng giữ lại:** nhanh hơn ≥ 2× ở cùng độ sâu **và** thêm ≤ 30 kB gzip **và** CI build được không quá 2 phút. Không đạt thì xoá nhánh, ghi kết quả vào tài liệu này và đóng câu hỏi Rust.
5. Không làm thì cũng không mất gì: phương án C là trạng thái hiện tại.

Thử nghiệm chỉ dùng mã tự viết và thư viện MIT/Apache-2.0, không chép game từ rea-games, không làm game mới.

## Nguồn

- rust-anything, README và `LICENSE-MIT` (đọc bản clone ngày 21/12/2026): https://github.com/erkamyaman/rust-anything
- rea-games, README, `DECISIONS.md`, `NOTICE`, `LICENSE`: https://github.com/erkamyaman/rea-games
- Vercel, Rust runtime: https://vercel.com/docs/functions/runtimes/rust · https://vercel.com/changelog/rust-runtime-now-in-public-beta-for-vercel-functions · https://vercel.com/kb/guide/vercel-functions-on-rust
- Leptos book, triển khai: https://book.leptos.dev/deployment/ssr.html · https://book.leptos.dev/deployment/csr.html
- Phiên bản và giấy phép crate (`cargo info`, 21/12/2026): macroquad 0.4.16, miniquad 0.4.11 (MIT/Apache-2.0); oauth2 5.0.0 (MIT/Apache-2.0); openidconnect 4.1.0 (MIT); axum 0.8.9 (MIT); sqlx 0.9.1 (MIT/Apache-2.0); leptos 0.9.0-rc2 (MIT); dioxus 0.8.0-alpha.4 (MIT/Apache-2.0); wasm-bindgen 0.2.130 (MIT/Apache-2.0)
- Trong repo: `.claude/skills/game9k-fast-load/SKILL.md`, `tools/perf/budget.mjs`, `docs/research/giam-nang-trang-chu.md`, `src/data/own-games.ts`, `public/g/chess-ladder-opponents.js`
- Video https://www.youtube.com/watch?v=P3MHiFP52rY: **chưa xem được** (mạng phiên chặn YouTube)
