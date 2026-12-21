# chess-wasm: máy cờ vua Game9K bằng Rust/WebAssembly (đang thử)

Bản dịch sát của phần máy trong [`public/g/chess-core.js`](../../public/g/chess-core.js): sinh nước,
hàm đánh giá, negamax alpha-beta, tìm yên tĩnh, killers, tính cách (`style`), sách khai cuộc, `noise`, `wild`.
Cùng thế cờ, cùng hồ sơ và cùng dãy số ngẫu nhiên thì ra **cùng nước, cùng số node, cùng độ sâu** như bản JS.
Kết quả thử và khuyến nghị: [`docs/research/chess-wasm-thu-2026-12.md`](../../docs/research/chess-wasm-thu-2026-12.md).

- Giấy phép MIT ([LICENSE](LICENSE)). Chỉ dùng `std`, không crate ngoài.
- Không có Rust trong CI: file đã build được commit sẵn ở `public/g/chess-engine.wasm`;
  `tests/player/chess-wasm.test.ts` kiểm file đó khớp với JS mà không cần cargo.
- Trang chỉ dùng WASM khi mở `/g/chess-ladder.html?engine=wasm`; mặc định vẫn là JS.
  Nếu `.wasm` không tải hay chạy lỗi, Worker tự quay về JS.

## Build lại

Cần Rust ổn định (đã thử 1.97) và target WebAssembly:

```sh
rustup target add wasm32-unknown-unknown
cd tools/chess-wasm
cargo test --release                                   # perft chuẩn chạy trên máy
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/chess_wasm.wasm ../../public/g/chess-engine.wasm
cd ../.. && node --import tsx --test tests/player/chess-wasm.test.ts
```

Sửa thuật toán ở `chess-core.js` thì phải sửa cùng chỗ trong `src/lib.rs`, build lại và commit file `.wasm`
mới; test so khớp sẽ báo nếu hai bản lệch nhau. Không cần `wasm-bindgen` hay `wasm-opt`.

## Giao diện

File `.wasm` xuất hàm C ABI, phần keo là [`public/g/chess-wasm.js`](../../public/g/chess-wasm.js):

| Hàm | Việc |
| --- | --- |
| `io()`, `io_size()` | Vùng nhớ 256 KB để trao đổi chữ (FEN, lịch sử thế, sách, nước UCI). |
| `load_book(slot, len)` | Lập sách khai cuộc từ các dòng nước trong `io`. |
| `best(len, book_slot, depth, quiet, noise, ms, wild, killers, has_style, attack, shelter, trade, pawns, queen, develop, grab, max_nodes)` | `io` chứa FEN rồi lịch sử thế (mỗi dòng một `key`). Trả độ dài nước UCI ghi lại vào `io`. |
| `last_nodes()`, `last_depth()`, `last_source()` | Số node, độ sâu đã xong, nguồn nước (0 tìm, 1 một nước, 2 sách, 3 đi bừa). |
| `perft(len, depth)` | Đếm thế để kiểm luật sinh nước. |

Hàm nhập từ JS (module `env`): `now()` (đồng hồ, ms) và `random()` (số ngẫu nhiên trong [0, 1)).
Lấy hai thứ này từ JS là để bản Rust rút đúng dãy số như bản JS khi test dùng hạt giống.

Những chỗ phải giữ y hệt JS để kết quả khớp: thứ tự sinh nước, sort ổn định (như `Array.prototype.sort` của V8),
điểm số kiểu `f64` (`trade`, `shelter / 2`, `grab` và nhiễu cho ra số lẻ), `Math.round` làm tròn nửa lên,
và thứ tự gọi `random()` (sách → đi bừa → nhiễu ở gốc).
