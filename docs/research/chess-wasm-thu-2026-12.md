# Thử máy cờ vua Rust/WebAssembly (21/12/2026)

> Thử nghiệm có hạn của phương án B trong `docs/research/rust-chuyen-doi-2026-12.md` (PR #260): chỉ đưa **máy cờ**
> của Cờ vua Thang Đấu (`public/g/chess-core.js`) sang Rust/WASM. Giao diện, `g9k.js`, luồng `postMessage` giữ nguyên.
> Mặc định vẫn là máy JS; bản WASM chỉ chạy khi mở `/g/chess-ladder.html?engine=wasm`.

## Kết luận ngắn

- **Đúng:** bản Rust ra **cùng nước, cùng số node, cùng độ sâu** với bản JS ở mọi ca đã thử (kể cả `noise`, `wild`, `style`, sách khai cuộc, tránh lặp thế), và cùng perft ở 5 thế chuẩn.
- **Nhẹ:** `.wasm` **22,5 kB gzip** + keo 1,6 kB = **24,1 kB gzip**, chỉ tải khi bật. Tải + biên dịch + khởi tạo **2–4 ms** trên máy tính.
- **Nhanh hơn khoảng 2,2 lần** ở cùng độ sâu trong Worker của Chromium (1,7–2,3×), 2,0–2,6× trên Node. Vừa sát ngưỡng "≥ 2×" của PR #260, không đều ở mọi đối thủ.
- **Người chơi gần như không thấy khác:** 6/8 đối thủ bị giới hạn độ sâu trước khi hết giờ, nên WASM ra **y hệt** JS, chỉ nhanh hơn vài chục ms. Chỉ **Chị Vy** và **Ông Đức** nghĩ sâu hơn trong cùng thời gian, tức mạnh lên.
- **Phát hiện phụ quan trọng hơn WASM:** độ khó hiện **đã phụ thuộc tốc độ máy**. Trên máy chậm gấp 4 (điện thoại tầm trung), JS của Thầy Minh, Chị Vy, Bà Năm tụt một tầng ở nhiều thế. Cách sửa: **ngân sách node** (đã thêm cơ chế, chưa bật cho hồ sơ nào).
- **Khuyến nghị:** **chưa bật mặc định cho ai.** Giữ bản thử (tắt) tới khi đo trên một máy Android thật. Việc nên làm trước, độc lập với WASM: đặt ngân sách node cho 3 đối thủ mạnh nhất. Sau đó, nếu máy thật xác nhận ≥ 2×, **bật WASM cho Thầy Minh, Chị Vy, Ông Đức**. Nếu không, xoá bản thử (mục 7).

## 1. Đã làm gì

| Phần | Tệp |
| --- | --- |
| Crate Rust, MIT, chỉ `std`, đích `wasm32-unknown-unknown`, xuất hàm C ABI (không `wasm-bindgen`) | `tools/chess-wasm/` (`src/lib.rs` khoảng 1.400 dòng sau `cargo fmt`, `README.md` hướng dẫn build lại) |
| File đã build, commit sẵn (CI không cần Rust) | `public/g/chess-engine.wasm` |
| Keo JS: nạp `.wasm`, chuyển FEN/lịch sử/sách qua vùng nhớ 256 KB | `public/g/chess-wasm.js` |
| Worker: `engine: 'wasm'` thì nạp keo + `.wasm` lúc cần; tải hay chạy lỗi thì quay về JS | `public/g/chess-ladder-worker.js` |
| Trang: gửi `engine: 'wasm'` chỉ khi URL có `?engine=wasm` | `public/g/chess-ladder.js` (2 dòng) |
| Máy JS: thêm `opts.stats` (số node, độ sâu) và tuỳ chọn `nodes` (ngân sách node) trong hồ sơ. Không hồ sơ nào dùng, hành vi mặc định không đổi | `public/g/chess-core.js` |
| Test không cần cargo: file có thật, perft, nước + node + độ sâu khớp JS cho 8 đối thủ, ván ngắn có sách, ngân sách node, tắt mặc định | `tests/player/chess-wasm.test.ts` |

Đồng hồ (`now`) và số ngẫu nhiên (`random`) của bản Rust lấy từ JS qua hàm nhập. Nhờ vậy test cho hai máy rút **cùng một dãy số** có hạt giống, và so được cả các đối thủ có `noise`/`wild`, không cần tắt chúng như PR #260 đề xuất.

Những chỗ phải giữ y hệt JS để khớp từng node: thứ tự sinh nước; sort **ổn định** như `Array.prototype.sort` của V8 (bản Rust dùng sắp chèn ổn định); điểm số kiểu `f64` vì `trade`, `shelter / 2`, `grab` và nhiễu cho ra số lẻ; `Math.round` làm tròn nửa lên; thứ tự gọi `random()` (sách → đi bừa → nhiễu ở gốc); kiểm giờ mỗi 1024 node.

## 2. So khớp (ý tưởng ghi-rồi-chạy-lại của rust-anything)

| Bộ kiểm | Số ca | Lệch |
| --- | ---: | ---: |
| Perft: thế đầu (độ sâu 4: 197.281), Kiwipete (3: 97.862), thế 3 (5: 674.624), thế 4 (4: 422.333), thế 5 (3: 62.379) | 5 | 0 |
| 12 thế × 8 đối thủ × 3 hạt giống, độ sâu tới 4, có sách, `noise`, `wild`, `style` | 288 | 0 |
| Như trên, độ sâu tới 6 | 288 | 0 |
| 16 ván tự đánh giữa các đối thủ, tới 100 nửa nước, có lịch sử thế (nhánh tránh lặp), độ sâu tới 4 | 1.255 nước | 0 |
| Ngân sách node (Thầy Minh 300 nghìn, Chị Vy 1,25 triệu, Ông Đức 2 triệu), đồng hồ thật, 8 thế | 24 | 0 |

"Khớp" nghĩa là cùng nước UCI **và** cùng số node **và** cùng độ sâu đã xong. Test trong repo (`tests/player/chess-wasm.test.ts`) chạy một phần nhỏ của bộ này, khoảng 8 giây.

## 3. Kích thước

| Tệp | Thô | gzip -9 | Khi nào tải |
| --- | ---: | ---: | --- |
| `chess-engine.wasm` | 55.109 B | **22.484 B** | Chỉ khi `?engine=wasm` |
| `chess-wasm.js` (keo) | 3.681 B | 1.634 B | Chỉ khi `?engine=wasm` |
| *Đối chiếu:* `chess-core.js` (máy JS + luật, trang vẫn cần cho luật cờ) | 29.452 B | 8.629 B | Luôn |

Thêm **24,1 kB gzip**, dưới ngưỡng 30 kB của PR #260. Đã thử: `opt-level="s"` nhỏ hơn 1,6 kB nhưng chậm hơn khoảng 13%, nên giữ `opt-level=3`. Thay sort của `std` và `BTreeMap` bằng sắp chèn và `Vec` bớt 6 kB gzip. Phần còn lại phần lớn là bộ cấp phát `dlmalloc` và chuỗi thông báo lỗi của `std`. Bỏ `std` (`no_std` + bộ cấp phát tự viết) có thể bớt thêm, nhưng không đáng ở bước thử.

Build lại từ đầu mất **0,9 giây** (`cargo build --release`), xa ngưỡng 2 phút. CI không build Rust.

## 4. Tốc độ ở cùng độ sâu (Worker, Chromium headless)

8 thế giữa ván và tàn cuộc, hồ sơ của từng đối thủ (độ sâu tối đa 5, bỏ giới hạn giờ, tắt sách và đi bừa, cùng hạt giống). Máy chủ đám mây, Chromium do Playwright cài sẵn. Số node hai bản bằng nhau ở mọi dòng.

| Đối thủ | Độ sâu | JS (ms, 8 thế) | WASM (ms) | Node/giây JS | Node/giây WASM | Nhanh hơn |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bé Su | 1 | 8 | 4 | 40 nghìn | 87 nghìn | 2,17× |
| Chú Tư | 2 | 17 | 9 | 0,63 triệu | 1,27 triệu | 2,00× |
| Cô Lan | 2 | 147 | 80 | 1,03 triệu | 1,89 triệu | 1,82× |
| Anh Khoa | 3 | 449 | 268 | 1,23 triệu | 2,05 triệu | 1,67× |
| Bà Năm | 3 | 647 | 302 | 0,94 triệu | 2,02 triệu | 2,14× |
| Thầy Minh | 4 | 2.627 | 1.192 | 1,09 triệu | 2,40 triệu | 2,20× |
| Chị Vy | 5 | 17.536 | 7.820 | 1,03 triệu | 2,30 triệu | 2,24× |
| Ông Đức | 5 | 2.549 | 1.121 | 1,19 triệu | 2,70 triệu | 2,27× |

Trên Node 22 (cùng máy, cùng bộ thế): 1,95–2,59×, khoảng 0,7–1,0 triệu node/giây JS so với 1,7–2,3 triệu WASM.

Vì sao chỉ khoảng 2×: V8 JIT chạy rất tốt loại mã số nguyên này, và bản Rust cố tình giữ **cùng thuật toán** (quét 64 ô để đánh giá ở mỗi node, sinh hết nước rồi mới sắp) để kết quả so được. Muốn nhanh hơn nhiều phải đổi thuật toán (đánh giá cộng dồn, bitboard), khi đó không còn so từng node được và là việc khác.

## 5. Giới hạn thời gian của từng đối thủ: độ sâu đạt được

Đồng hồ thật, `ms` của từng đối thủ. Mỗi ô là độ sâu đã xong ở 8 thế (thế thứ 6 có chiếu hết ở độ sâu 1 nên dừng sớm).

| Đối thủ | `ms` | Độ sâu tối đa | JS | WASM | Khác biệt |
| --- | ---: | ---: | --- | --- | --- |
| Bé Su → Thầy Minh (6 người) | 250–1.200 | 1–4 | đạt tối đa | đạt tối đa | **Không**: cùng nước; JS cần 0–327 ms, WASM 0–154 ms |
| Chị Vy | 1.800 | 5 | `44455145` | `55455155` | Sâu hơn 1 tầng ở 3/8 thế, cùng nước |
| Ông Đức | 2.500 | 7 | `66565157` | `66666167` | Sâu hơn 1 tầng ở 3/8 thế, khác nước ở 1/8 |

Mô phỏng **điện thoại chậm gấp 4** (chia `ms` cho 4, Node):

| Đối thủ | `ms` | JS | WASM |
| --- | ---: | --- | --- |
| Bà Năm | 200 | `23333133` | `33333133` |
| Thầy Minh | 300 | `33344134` | `44444144` |
| Chị Vy | 450 | `33344145` | `44444145` |
| Ông Đức | 625 | `55455156` | `65555157` |

Đọc kết quả:

1. Với 6/8 đối thủ trên máy tính, **độ khó không đổi**: giới hạn độ sâu chặn trước giới hạn giờ, WASM chỉ trả lời sớm hơn vài chục đến vài trăm ms (máy vốn đã nghĩ dưới 0,4 giây).
2. Chị Vy và Ông Đức **mạnh lên** với WASM: chúng là hai đối thủ duy nhất hay hết giờ.
3. Trên điện thoại chậm, máy JS **yếu hơn thiết kế**: Thầy Minh còn 3 tầng thay cho 4 ở 4/8 thế. WASM đưa phần lớn về gần mức trên máy tính. Nghĩa là **độ khó hôm nay đã khác nhau giữa máy nhanh và máy chậm**, chuyện này có trước WASM.

### Đề xuất giữ độ khó: ngân sách node

Giới hạn theo thời gian làm sức máy phụ thuộc thiết bị. Ngân sách node thì **tất định**: cùng thế, cùng hạt giống thì JS hay WASM, laptop hay điện thoại đều dừng ở cùng chỗ và chọn cùng nước. Đã thêm vào cả hai bản: hồ sơ có `nodes` thì dừng khi đã xét đủ số node (kiểm mỗi 1024 node, chỉ sau khi xong độ sâu 1), `ms` vẫn là giới hạn an toàn. **Chưa bật cho hồ sơ nào.**

Thử trên máy tính, đồng hồ thật, 8 thế, `ms` để rất lớn:

| Đối thủ | `nodes` đề xuất | Độ sâu JS = WASM | JS trung bình | WASM trung bình |
| --- | ---: | --- | ---: | ---: |
| Thầy Minh | 300.000 | `33343134` | 200 ms | 108 ms |
| Chị Vy | 1.250.000 | `44444145` | 979 ms | 490 ms |
| Ông Đức | 2.000.000 | `66555157` | 1.409 ms | 684 ms |

Ba con số trên lấy từ số node trung bình máy JS đạt trong `ms` hiện tại trên máy tính (Chị Vy ≈ 1,26 triệu, Ông Đức ≈ 2,05 triệu), cần chỉnh lại theo cảm nhận độ khó trước khi bật. Với ngân sách node, WASM **không đổi độ khó** mà chỉ nghĩ nhanh gấp đôi; trên điện thoại chậm, WASM chạm ngân sách trước khi hết giờ ở nhiều thế hơn JS, nên đối thủ mạnh giữ đúng sức.

## 6. Khởi tạo trên trang

| Đo | Kết quả |
| --- | --- |
| Tải `.wasm` (máy chủ cục bộ) | 1,7–2,6 ms |
| `WebAssembly.compile` | 0,5–1,2 ms |
| `instantiate` | ≈ 0 ms |
| Nước đầu tiên của máy trên trang thật (gồm nạp keo + `.wasm` lúc cần; nước sách) | 12 ms, so với 6 ms của JS |
| `next start`: `.wasm` được phục vụ với `Content-Type: application/wasm` | Có |
| Chặn `.wasm` (404): máy vẫn trả lời bằng JS, trang không lỗi | Có |
| Mặc định (không `?engine=wasm`): không tải `chess-wasm.js` hay `.wasm` | Có |

Chưa đo trên máy Android thật. Theo tỉ lệ thường gặp (CPU chậm 4–5 lần), khởi tạo dự kiến 10–20 ms, chỉ một lần mỗi ván.

## 7. Khuyến nghị

**Chưa bật mặc định cho đối thủ nào. Giữ bản thử (tắt) thêm một bước, rồi quyết bật hay xoá.**

So với ngưỡng của PR #260:

| Ngưỡng | Kết quả | Đạt |
| --- | --- | --- |
| Nhanh hơn ≥ 2× ở cùng độ sâu | 2,2× trung vị trong Chromium (1,67–2,27×) | Sát ngưỡng, không đều |
| Thêm ≤ 30 kB gzip | 24,1 kB, chỉ khi bật | Đạt |
| Build ≤ 2 phút | 0,9 giây; CI không build Rust | Đạt |
| Trùng 100% với JS | Trùng nước, node, độ sâu ở mọi ca | Đạt |

Lý do chưa bật: người chơi **không thấy lợi ích** ở 6/8 đối thủ, còn hai đối thủ mạnh nhất sẽ mạnh lên (đổi độ khó mà chưa ai chỉnh). Đổi lại phải giữ hai bản máy cờ đồng bộ (bản JS vẫn cần cho đường lùi và cho trình duyệt không có Worker).

Thứ tự đề xuất:

1. **Làm ngay, không cần WASM:** đặt `nodes` cho Thầy Minh, Chị Vy, Ông Đức (bắt đầu từ bảng mục 5, chỉnh theo cảm nhận). Độ khó sẽ như nhau trên laptop và điện thoại nhanh; `ms` giữ làm giới hạn an toàn.
2. **Đo trên một máy Android tầm trung thật** với `?engine=wasm` (Chrome và Zalo): thời gian mỗi nước của 3 đối thủ trên, và máy JS có hết giờ trước khi hết ngân sách không.
3. Nếu máy thật cho thấy JS hay hết giờ và WASM nhanh ≥ 2×: **bật WASM mặc định cho Thầy Minh, Chị Vy, Ông Đức** (cùng ngân sách node nên cùng nước với JS, độ khó không đổi, điện thoại trả lời nhanh gấp đôi và giữ đúng sức). Năm đối thủ đầu giữ JS: họ nghĩ dưới 0,1 giây, WASM không mang lại gì.
4. Nếu không: **xoá bản thử** (`tools/chess-wasm/`, `public/g/chess-wasm.js`, `public/g/chess-engine.wasm`, nhánh `engine` trong Worker, `tests/player/chess-wasm.test.ts`) và đóng câu hỏi Rust. Ngân sách node ở bước 1 vẫn giữ được vì nó nằm trong `chess-core.js`.

Lưu ý khi đi tiếp:

- Mọi sửa đổi máy cờ trong `chess-core.js` phải sửa cùng chỗ trong `tools/chess-wasm/src/lib.rs` rồi build lại; test so khớp sẽ báo khi hai bản lệch.
- CSP đang ở chế độ chỉ báo cáo (`src/lib/security/csp.ts`). Khi chuyển sang chặn thật mà vẫn giữ WASM, `script-src` của trang game cần thêm `'wasm-unsafe-eval'`. Lần thử này không thấy báo cáo CSP nào từ trang, nhưng báo cáo phát ra từ Worker có thể không hiện trong log của trang, nên cần kiểm lại lúc đó.

## Cách đo lại

- So khớp và tốc độ trên Node: tạo `engine = require('public/g/chess-wasm.js').fromBytes(readFileSync('public/g/chess-engine.wasm'))`, gán `engine.host.random` cùng hạt giống với `Chess.bestMove(..., { random, stats })`, rồi so `engine.bestMove(...)` và `engine.stats()` với `stats` của JS. Mẫu ở `tests/player/chess-wasm.test.ts`.
- Trong trình duyệt: mở `/g/chess-ladder.html?engine=wasm`. Worker trả `{ id, uci, engine }`, nên có thể đếm số nước do `wasm` hay `js` trả lời.
- Máy đo ngày 21/12/2026: máy chủ đám mây Linux x86-64, Node 22.23, Chromium headless của Playwright, Rust 1.97.0.
