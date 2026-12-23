# 112 · Chip Bắc Cầu

Trạng thái (23/12/2026): xong phần game trên nhánh `claude/edu-game-bridge-builder`, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**.

| | |
| --- | --- |
| Mã game | `g9k-bridge-builder`, chơi ở `/play/g9k-bridge-builder`, tệp ở `public/g/bridge-builder/` |
| Thể loại | Xây cầu bằng thanh, mô phỏng lực |
| Kỹ năng | LOGIC, phụ CREATIVITY |
| Mã và hình | Viết mới, vẽ mới bằng code. Mặt Chip là hình có sẵn của Game9K. Không dùng thư viện. Font SIL OFL 1.1. Tiếng tự tạo bằng WebAudio |

Nguồn kiến thức: [112b](112b-chip-bac-cau-nguon.md).

## 1. Cổng 1: Vì sao làm

Chủ dự án quyết ngày 23/12/2026: làm cả 10 game giáo dục trong [báo cáo](../research/game-giao-duc-the-gioi-2026-12.md). Báo cáo chấm game này G = 75,5.

**Cần sửa một bằng chứng của báo cáo.** Báo cáo dựa vào Stickman Bridge Constructor (4,35 điểm, 100.605 phiếu trên [Poki](https://poki.com/en/g/stickman-bridge-constructor)). Khi xem đoạn phim trên trang đó, tôi thấy người chơi **giữ phím để một chiếc gậy dài ra rồi ngã xuống**. Đó là trò căn độ dài, không phải xây cầu bằng thanh. Số phiếu này chỉ cho thấy chủ đề "bắc cầu" dễ hút người, không chứng minh nhu cầu cho đúng cách chơi.

Số liệu gần hơn:

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| Loạt Poly Bridge, đúng cách chơi, trên máy tính và điện thoại | Hơn 6 triệu bản bán ra trước phần 3 | [Wikipedia](https://en.wikipedia.org/wiki/Poly_Bridge) [Trích] |
| Construct a Bridge, đúng cách chơi, trên web | 8 điểm từ 18.198 phiếu | [CrazyGames](https://www.crazygames.com/game/construct-a-bridge), tự mở trang ngày 23/12/2026 |
| Poki | Trong sơ đồ trang chỉ có hai đường dẫn chứa "bridge", không game nào xây bằng thanh (lọc theo tên) | [Sơ đồ trang](https://poki.com/en/sitemaps/games.xml) |

| Mục | Báo cáo | Chấm lại | Lý do |
| --- | --- | --- | --- |
| Nhu cầu (0,40) | 80 | 72 | Nhu cầu có thật nhưng chủ yếu là game trả tiền; trên web chưa rõ |
| Khoảng trống (0,25) | 76 | 76 | Xem mục 2 |
| Điểm, kỷ lục, Thách bạn (0,20) | 76 | 76 | Điểm theo tiền và độ vững |
| Làm đẹp trong một đợt (0,15) | 62 | 62 | |

**G chấm lại = 72,3**, vẫn trên ngưỡng 70. Điểm từng mục là đánh giá, không phải số đo.

## 2. Game xây cầu đang có trên kệ

Lọc `src/data/playcombo-games.json` theo "bridge" và "xây cầu", đọc mô tả của nhà phát hành (chưa chơi thử từng game):

| Game | Trên kệ tuyển chọn | Cách chơi |
| --- | --- | --- |
| Bridge Builders (`bridge-builders`) | Có | Chạy đua, nhặt ván lát đường, không có lực |
| Color Bridge Builder Puzzle (`color-bridge-builder-puzzle`) | Không | Xếp khối màu cho xe qua hố |
| Draw a road (`drawaroad`) | Không | Vẽ một nét làm đường |
| Hashiwokakero, Daily Bridges | Hashiwokakero có | Câu đố nối đảo theo số, không phải xây cầu |

**Chip Bắc Cầu khác ở đâu:** thấy lực trong từng thanh bằng màu và mũi tên; khi cầu gãy, game chỉ đúng thanh gãy trước và nói vì sao; mỗi màn mở một trang sổ, có sáu cây cầu thật của Việt Nam; Chip lái xe và chỉ đường.

## 3. Cách chơi

1. Kéo từ một khớp tới chấm lưới (hoặc chạm khớp rồi chạm chỗ muốn nối). Vòng tròn nét đứt cho biết tầm với. Kính lúp hiện trên ngón tay.
2. **Đối xứng** bật sẵn: xây một bên, bên kia tự có. Từ màn 2, mặt đường được lát sẵn.
3. **Chạy thử.** Thanh bị kéo xanh dần, thanh bị nén cam dần, kèm mũi tên để không chỉ dựa vào màu.
4. Cầu gãy thì Chip nổi trong phao, game nói lý do. Quay lại xây, các thanh vẫn giữ màu của lần thử và thanh gãy trước nhấp nháy.
5. **Bản vẽ** hiện một cầu mẫu, bớt 100 điểm lượt đó. Mở sẵn hai màn phía sau màn chưa qua. Vì vậy không ai bị kẹt.

| | Giá mỗi ô | Dài nhất | Sức chịu | Ghi chú |
| --- | --- | --- | --- | --- |
| Đường | 20 | 2 ô | 170 | Bánh xe chỉ chạy trên đường |
| Gỗ | 10 | 2,3 ô | 160 | Dài quá 1,7 ô thì chịu nén kém dần |
| Thép | 24 | 3,7 ô | 400 | Dài quá 2 ô thì chịu nén kém dần |
| Cáp | 14 | 8 ô | 240 | Chỉ chịu kéo |

**Mười lăm màn**, ba nơi: Làng ven suối, Thành phố chiều, Vịnh đêm. Mỗi màn thêm một ý: nhịp, thanh chống, giàn trên, giàn dài, xe nặng, thép, trụ, vòm, dốc, cong oằn, cáp, dây văng, dây võng, tàu, cầu tổng hợp.

**Sao:** qua sông; không gãy thanh nào; trong mức tiết kiệm. **Điểm:** 100 × số màn + tối đa 600 cho tiền còn lại + tối đa 300 cho sức còn dư. Cao hơn là tốt hơn. Kỷ lục chung của game vì vậy nghiêng về các màn sau.

## 4. Kỹ thuật

- `core.js`: mỗi thanh là một lò xo cứng, 1.200 bước mỗi giây, không số ngẫu nhiên. Cùng một cầu luôn cho cùng kết quả. Test so với lời giải tĩnh học, lệch dưới 2%.
- `levels.js`: màn và một lời giải mẫu. Test chạy mọi lời giải mẫu, chứng minh màn nào cũng có cách đạt ba sao, và chỉ lát đường thì không màn nào (trừ màn 1) qua được.
- Mỗi lần mở một màn là một lượt: `round_start` khi mở, `round_end(điểm)` khi xe qua. Cầu gãy không kết thúc lượt. Rời màn giữa chừng thì `round_end()` không điểm.
- **Lưu:** một đối tượng JSON ở `localStorage`, khoá `g9k_bridge_builder`: `{ v, at, lv: { <màn>: { s, p, c, d } }, tips }`. Sẵn sàng nối vào `G9K.save/load` khi vào main.
- Tự dừng khi chuyển tab.

## 5. Còn chờ

- **PR #364** (Chip gợi ý, sổ chung) chưa vào main. `notes.js` đã theo đúng mẫu, game đã gọi `G9K.learn(id)` nếu có. Khi #364 vào: nạp `chip-coach.js` và chạy `node --import tsx tools/learn/build-notes.mts`. Hiện sổ trong game đã có tab "Chip mách", và lần gãy thứ hai cùng kiểu thì Chip đổi sang câu gợi mở.
- **`G9K.save/load`** chưa vào main.
- Môn **Vật lý** (`physics`, `/games/education/physics`) mở trong PR này, với `g9k-bridge-builder` và `g9k-light-city` (PR #373). Phiên điều phối gộp #373 trước; tới lúc đó test danh mục còn đỏ vì chưa có mã `g9k-light-city`.
- Chưa có chế độ hai người.

## 6. Cổng 2: tự chấm

So với **Construct a Bridge** (CrazyGames, đúng thể loại; chỉ xem được ảnh bìa, mạng của phiên chặn phim và game) và **Stickman Bridge Constructor** (Poki, xem được đoạn phim).

| Tiêu chí | Nhận xét |
| --- | --- |
| Hình ảnh | Construct a Bridge vẽ phẳng, gọn, một phong cách. Chip Bắc Cầu cùng tầm độ hoàn thiện, thêm ba cảnh, bốn loại xe và nhân vật: **ngang hoặc hơn, xét theo ảnh**. Game Poki chỉ đen, trắng, xám: **hơn** |
| Phút đầu | Màn 1 xong bằng một lần kéo, có bàn tay chỉ. Game Poki vào chơi còn nhanh hơn vì chỉ có một thao tác: **ngang** |
| Độ nảy | Thanh bật vào chỗ, chậm lại khi thanh đầu tiên gãy, nước bắn, cờ kéo lên, pháo giấy, tiếng riêng từng vật liệu. **Chưa so được** với chuyển động của Construct a Bridge |
| Điện thoại | Chơi được cầm dọc. Màn 15 có ô lưới khoảng 27 px; có kính lúp nhưng vẫn khó hơn trên máy tính: **điểm yếu nhất** |

Hai game đều có xe bán tải và khe sông vì thể loại cần vậy. Hình, màu, cảnh, tên màn và lời giải ở đây tự làm, không lấy của game nào.

Ảnh: [`anh/bridge-builder/`](anh/bridge-builder/). Chụp lại bằng `node tools/games/bridge-builder-shots.mjs`.

## 7. Tốc độ

- Tải đầu 112 kB (mục tiêu dưới 1 MB).
- Máy đo `own-game-weight.mjs` (CPU chậm 6 lần, **không có GPU**): 25 khung hình/giây, 7% khung chậm. Trung vị của các game tự làm khác là khoảng 37. Bản đầu chỉ đạt 14, nên cảnh nền đã tách thành lớp tĩnh, và lớp chuyển động tự giảm độ nét khi máy yếu.
- Mã của game chỉ chiếm khoảng một phần mười thời gian đó; phần còn lại là tô điểm ảnh, việc mà điện thoại thật giao cho GPU. **Mục tiêu 60 khung hình/giây chưa được xác nhận trên máy thật.**

**Chưa kiểm được:** máy thật, Safari/WebKit, trẻ 9 tuổi chơi thử, độ khó thật của các màn sau (mới chỉ máy dò lời giải), tiếng động nghe bằng tai.
