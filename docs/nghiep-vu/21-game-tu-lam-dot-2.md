# 21. Game tự làm đợt 2: chín game có điểm (luồng S10)

Lập ngày 17/12/2026. Nhánh `claude/g9k-s10-game-co-diem`. Danh sách game do chủ dự án duyệt.

## 1. Mục tiêu

Chỉ game tự làm (gắn `public/g/g9k.js`) mới có điểm, kỷ lục và nút "Thách bạn". Đợt này thêm 9 game một người chơi, nhẹ, không gọi mạng, chơi được bằng chạm trên điện thoại và chuột/phím trên laptop, nâng kho game nhà làm từ 5 lên 14. Mọi game theo skill `game9k-own-game-quality` (cổng 1 đèn xanh G ≥ 70, cổng 2 giao diện, cổng 3 luật cứng, cổng 4 kỹ thuật).

Danh sách duyệt ban đầu có 10 game; game thứ 10 "Đập bong bóng" chỉ đạt G = 63 (kho đã có 6 game bong bóng/pop của nhà phát hành) nên **không lên kệ**, chỉ giữ làm ví dụ SDK cho studio (§5). Ít game mà đẹp tốt hơn đủ số mà xấu.

## 2. Danh sách

| id | Tên | Tệp | Điểm | scoreOrder | Kỹ năng | Nguồn |
|---|---|---|---|---|---|---|
| `g9k-xay-thap` | Xây tháp | `tower-stack.html/.js` | số tầng đặt được, hết 3 mạng là hết lượt | DESC | REFLEX | chuyển thể `iamkun/tower_game` (MIT) |
| `g9k-ban-sao` | Bắn sao trong vòng tròn | `star-raid.html/.js` | điểm bắn hạ như gốc (mỗi loại 5–65), hết máu là hết lượt | DESC | REFLEX | chuyển thể `jackrugile/radius-raid-js13k` (MIT) |
| `g9k-sudoku` | Sudoku 4 mức | `sudoku.html/.js`, `vendor/sudoku.js` | số giây giải xong (Dễ/Vừa/Khó/Rất khó) | **ASC** | LOGIC, MATH | tạo đề bằng `robatron/sudoku.js` (MIT), giao diện tự viết |
| `g9k-o-an-quan` | Ô ăn quan | `mandarin-square-capturing.html/.js` | tổng quân ăn được cả ván (dân 1, quan 10) | DESC | LOGIC, MATH | tự viết theo luật dân gian |
| `g9k-co-caro` | Cờ caro | `gomoku.html/.js` | thắng: 1000/2000/3000 theo mức + max(0, 60 − số nước) × 20; hoà 100; thua 0 | DESC | LOGIC | tự viết |
| `g9k-xep-bi` | Xếp 5 bi cùng màu | `five-balls.html/.js` | dọn n ≥ 5 bi: 10 + (n − 5)(n + 2) | DESC | LOGIC | tự viết (thể loại dọn bi màu; không dùng tên/hình của game nào) |
| `g9k-ran-san-moi` | Rắn săn mồi | `snake.html/.js` | độ dài con rắn | DESC | REFLEX | tự viết |
| `g9k-do-min` | Dò mìn | `minesweeper.html/.js` | số giây mở hết ô (3 mức) | **ASC** | LOGIC | tự viết, giao diện riêng (ô bo tròn, không mặt cười, không ô xám 3D) |
| `g9k-noi-so` | Nối số 1→25 | `number-order.html/.js` | số giây chạm hết 1→25, chạm nhầm +2 giây | **ASC** | REFLEX, MATH | tự viết |

Ảnh bìa: `public/g/covers/<tệp>.png`, 600×450 như bìa cũ, tự vẽ bằng SVG rồi chụp thành PNG bảng màu (8–14 KB).

Cơ sở dữ liệu: một migration `prisma/migrations/20261226090000_own_games_batch2/migration.sql` thêm 9 dòng `GameCuration` (kệ SHELF, tuổi ALL, `hasResultSdk = true`, `ON CONFLICT DO NOTHING` để không đè chỉnh sửa của admin). Test: `tools/db-test/s10_own_games_batch2.test.sql`.


## 2b. Vì sao làm từng game (cổng 1: đèn xanh)

`G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn tự nhiên + 0,15·Làm đẹp được trong một đợt` (mỗi mục 0–100, làm khi G ≥ 70).

Số liệu dùng chung (đã kiểm nguồn trong `reports/Thị trường và mô hình Game9K.md`, `docs/research/nguoi-choi-2026-12.md`):

- **[N1]** Thể loại là tiêu chí số 1 khi chọn game mới (49%) (Facebook & GameRefinery, 13.000 người; GamesBeat).
- **[N2]** YouTube Playables (ước tính bên thứ ba, Playables Radar): Brain & Puzzle 23,6% lượt chơi, Simulation 22,3%, Action 17,1%; 57 game chiếm 50% lượt chơi.
- **[N3]** Game bứt phá 2025 của Poki đều đơn giản, hợp điện thoại (Mobidictum, phỏng vấn Poki).
- **[N4]** Việt Nam: phiên chơi mobile trung bình 30,05 phút, casual tăng phiên mạnh nhất +46% (Adjust, qua PPC Land).
- **[K]** Kho Game9K ngày 17/12/2026 (315 game, `src/data/playcombo-games.ts`, đếm theo tên): puzzle 87, arcade 38. Game cùng loại đang có: Sudoku 2 (Daily Sudoku, Daily Mini Sudoku – của nhà phát hành, không gửi điểm), Dò mìn 2 (không gửi điểm), Rắn 0, Xếp tháp thả khối 0, Ô ăn quan 0, Caro/gomoku 0 (chỉ Tic Tac Toe 3×3), dọn bi màu 0, bắn sàn đấu hình khối 0 (thể loại shooter của kho mặc định 12+), bảng số Schulte 0, bong bóng/pop 6.
- Số liệu chơi của chính Game9K (lượt, D1/D7 theo thể loại) chưa đủ mẫu ở thời điểm viết; điểm Nhu cầu dưới đây là **ước lượng theo [N1]–[N4]**, sẽ hiệu chỉnh bằng cổng 5 sau 21 ngày.

| Game | Vì sao làm game này | Nhu cầu | Khoảng trống | Điểm tự nhiên | Làm đẹp được | **G** |
|---|---|---|---|---|---|---|
| Rắn săn mồi | Thể loại hành động đơn giản hợp điện thoại [N2][N3]; kho chưa có game rắn nào [K]; "độ dài" là điểm ai cũng hiểu, hợp Thách bạn | 80 | 95 | 95 | 90 | **88** |
| Cờ caro | Brain & Puzzle là nhóm lớn nhất [N2]; trò quen thuộc của học sinh Việt; kho chỉ có Tic Tac Toe 3×3 [K]; ba mức máy cho mọi trình độ | 80 | 95 | 80 | 80 | **84** |
| Xây tháp | Game thả khối xếp chồng là kiểu hyper-casual một chạm bền nhất [N3]; kho không có [K]; điểm = số tầng rõ ràng | 75 | 85 | 95 | 80 | **82** |
| Sudoku 4 mức | Brain & Puzzle [N2]; kho có 2 Sudoku của nhà phát hành nhưng không gửi điểm [K] → bản có kỷ lục thời gian và Thách bạn | 85 | 70 | 85 | 85 | **81** |
| Xếp 5 bi cùng màu | Giải đố dọn bi màu có lối chơi dài, hợp phiên 30 phút [N4]; kho không có [K] | 70 | 90 | 90 | 85 | **81** |
| Ô ăn quan | Trò dân gian Việt mà Poki/CrazyGames không có [K]; giữ chân phụ huynh và trẻ em; nhu cầu quốc tế thấp hơn | 70 | 100 | 75 | 75 | **79** |
| Bắn sao trong vòng tròn | Action 17,1% [N2]; kho không có game bắn sàn đấu dành cho mọi tuổi (hình khối, không máu) [K]; khó làm đẹp trong một đợt | 70 | 90 | 90 | 65 | **78** |
| Dò mìn | Brain & Puzzle [N2]; 2 bản trong kho không gửi điểm [K]; kỷ lục thời gian là văn hoá của thể loại | 75 | 65 | 85 | 85 | **76** |
| Nối số 1→25 | Luyện chú ý, chơi 30–60 giây, hợp "chơi nhanh" [N3]; kho không có [K]; nhu cầu ngách | 55 | 90 | 85 | 90 | **75** |
| ~~Đập bong bóng~~ | Kho đã có 6 game bong bóng/pop [K] → không lên kệ, chỉ làm ví dụ SDK | 60 | 30 | 90 | 90 | **63** |

## 2c. Cổng 2: giao diện (17/12/2026)

Mỗi game được chụp ở 390×844 (chạm) và 1440×900 (chuột/phím), deviceScaleFactor 2, rồi so với game top cùng thể loại trên Poki/CrazyGames. Lượt đầu tiên làm xong đều **chưa đạt**: hình phẳng, ít độ nảy, màn bắt đầu nhiều chữ. Mỗi game được làm lại 1–3 lần, tới khi đạt như dưới.

| Game | Phong cách | Độ nảy | Phút đầu | Đạt |
|---|---|---|---|---|
| Xây tháp | khối nhà màu có cửa kính, bóng đổ; trời đổi màu theo độ cao; thành phố hai lớp | vòng sáng + sao + "Hoàn hảo ×N", bụi khi khối chạm, rung khi rơi | 1 câu + hình cần cẩu động; mũi tên "Chạm để thả" ở khối đầu | ✔ |
| Bắn sao trong vòng tròn | sân tròn neon, 13 loại sao/khối phát sáng | hit-stop khi hạ vật lớn, nổ vòng, "Cấp N" bay lên, rung khi trúng | 1 câu + hình điều khiển; gợi ý lồng trong lượt đầu | ✔ |
| Sudoku 4 mức | lưới thẻ kem nổi trên nền tối, số tô vàng sáng | số bật, hàng/cột/khối xong quét xanh, sai thì rung; hoàn tác, đếm lỗi, gợi ý (+30 giây) như app Sudoku top | gợi ý "Chạm ô trống, rồi chọn số" | ✔ |
| Ô ăn quan | bàn gỗ vân, sỏi pastel có bóng, quan đỏ viền vàng; bàn dọc trên điện thoại | sỏi bay theo cung khi rải, quân ăn bay về kho kèm "+n", báo lý do mất lượt | ô của bạn nhấp nháy ở lượt đầu; luật đầy đủ sau nút "Luật chơi" | ✔ |
| Cờ caro | giấy kẻ ô, X/O vẽ như nét bút; bàn chữ nhật theo khung (ô ≥ 32px trên điện thoại); cột phụ trên laptop | đường thắng phát sáng vẽ dần, X mờ khi rê chuột | ô giữa nhấp nháy ở lượt đầu; "Thắng ngay: N điểm" | ✔ |
| Xếp 5 bi | bi bóng có ánh sáng và kí hiệu riêng từng màu | bi nảy khi chọn, đáp, bung hạt và "+n" khi dọn | 1 câu | ✔ |
| Rắn săn mồi | thân liền, chuyển động mượt giữa các ô, đầu có mắt, táo có lá | hạt + "+1" khi ăn, rung + tiếng khi đâm | gợi ý "Vuốt để đổi hướng" ở lượt đầu | ✔ |
| Dò mìn | ô tím nổi, ô mở lõm; cờ và mìn vẽ riêng (không giống Microsoft) | mở loang, cờ nảy, nổ có sóng xung kích (không máu) | gợi ý "Chạm ô bất kỳ", rồi "Nhấn giữ để cắm cờ" | ✔ |
| Nối số 1→25 | ô 3D to, huy hiệu "Số tiếp theo", thanh tiến độ | đếm ngược 3-2-1, ô đúng bật sáng + hạt, sai thì rung "+2 giây" | đếm ngược trước khi tính giờ | ✔ |

Chung: `fx.js` (tiếng có nút tắt, hạt, pháo giấy khi thắng/kỷ lục), vẽ theo `devicePixelRatio` ≤ 2, không cuộn ở 390×844, 1440×900, 360×640, 640×360.

Còn kém game top (ghi lại để làm ở cổng 5 nếu số liệu cần): chưa có nhạc nền; Xây tháp chưa có máy bay/chim trang trí và ảnh tháp ở màn cuối; Dò mìn chưa có chủ đề minh hoạ; Nối số mới có một chế độ 5×5; ở khung rất nhỏ 640×360 ô Dò mìn Khó chỉ 13px; `star-raid.js` 59 KB (16 KB gzip), quá mục tiêu 40 KB/game nhưng vẫn xa mục tiêu 1 MB của cổng 4.

### Theo quy tắc "cổng game, không phải xưởng game" (skill cập nhật 17/12)

Game tự làm chỉ là ngoại lệ: làm mẫu cho studio, lấp một ô kho mà chưa studio nào làm, hoặc game theo mùa. Chín game trên đều đạt cổng 2. Hai game cần PM quyết thêm: **Sudoku** và **Dò mìn** đã có bản của studio/nhà phát hành trong kho (không gửi điểm). Lý do giữ là để có kỷ lục thời gian và Thách bạn, những thứ các bản kia không có. Nếu PM thấy chưa đủ lý do thì gỡ hai dòng khỏi `own-games.ts` và migration trước khi áp; migration chưa áp lên Supabase nên còn sửa được.

## 3. Điểm tính bằng thời gian (ASC)

- Điểm là **số giây nguyên** (làm tròn lên, tối thiểu 1), đồng hồ `Clock` của `shell.js` dừng khi thẻ trình duyệt bị ẩn. Màn kết thúc hiện dạng `m:ss`.
- **Lượt thua hay bỏ cuộc gửi `round_end` không kèm điểm** (`round.end()` không số). Nếu gửi thời gian của một lượt thua thì một lần trúng mìn sau 2 giây sẽ thành kỷ lục.
- Kỷ lục và Thách bạn tính chung mọi mức của cùng một game (Sudoku Dễ và Rất khó chung một bảng). Màn kết thúc ghi rõ mức đã chơi. Nếu cần tách bảng theo mức thì phải tách thành nhiều id game; chưa làm.
- `own-games.ts` có `OWN_GAMES_LOWER_IS_BETTER` khớp với cột `scoreOrder` của migration (test `tests/player/s10-own-games-batch2.test.ts`).

## 4. Thay đổi ở `shell.js`, `shell.css`, thêm `fx.js`

`round.end(score, { shown, text, heading })`: đổi chữ trên màn kết thúc (ví dụ thời gian "1:23" thay cho "83"); `round.end()` không có số thì gửi lượt không điểm và ghi "Lượt này không tính điểm". Thêm `clockText(giây)`. Năm game cũ gọi `round.end(score)` như trước nên không đổi gì.

`public/g/fx.js` (mới, dùng chung cho cổng 2): hạt bung, chữ điểm bay, rung, pháo giấy, tiếng WebAudio và nút tắt tiếng (nhớ lựa chọn bằng cookie `g9k_sound`, chỉ trong `/g/`). `shell.css`: nút tiếng `.fx-sound` và màn kết thúc bật lên (áp cho cả game cũ, chỉ là hoạt hình).

## 5. Ví dụ SDK cho studio (`/playground/test-game`)

Chủ dự án yêu cầu một game ít dòng nhất để studio thấy chính xác chỗ chèn SDK. `public/g/bubble-pop.html` (không lên kệ, xem §2b) là một tệp HTML tự chứa (77 dòng, không dùng `shell.js`), có đúng ba khối SDK đánh dấu bằng chú thích `① SDK … ① hết`, `②`, `③`:

1. `<script src="/g/g9k.js">` trong `<head>`, trước mã game.
2. `G9K.roundStart()` trong `start()`, khi người chơi bấm Bắt đầu/Chơi lại.
3. `G9K.roundEnd(score)` trong `end()`, chỗ duy nhất lượt kết thúc.

Trang `/playground/test-game` có mục "Ví dụ hoàn chỉnh": đọc chính tệp này lúc build (`page.tsx`, `readFileSync`), hiện toàn bộ tệp có số dòng, tô màu ba khối kèm nhãn ①②③ và lý do, nút Sao chép, Tải tệp, "Chạy thử trong trình kiểm tra" (mở tệp trong khung kiểm tra có sẵn để thấy "Bắt đầu lượt" rồi "Kết thúc lượt · điểm"), và bốn lỗi thường gặp. Chữ vi/en ở `src/app/playground/copy.ts` như cả trang. Khối mã cuộn ngang bên trong, trang không cuộn ngang.

## 6. Nguồn mã MIT

| Tệp | Nguồn | Commit | Đã đổi |
|---|---|---|---|
| `public/g/tower-stack.js` | github.com/iamkun/tower_game (Copyright (c) 2018 BMQB, Inc) | `c6fa84a` | bỏ thư viện cooljs, ảnh và âm thanh gốc (ảnh có chữ Trung); vẽ lại bằng canvas; giữ luật đung đưa, rơi, đặt lệch/hoàn hảo, tháp lắc, 3 mạng |
| `public/g/star-raid.js` | github.com/jackrugile/radius-raid-js13k (Copyright (c) 2014 Jack Rugile) | `361ab51` | gộp các tệp, bỏ menu/lưu trữ/chữ điểm ảnh tiếng Anh, bỏ jsfxr (tệp nén không ghi giấy phép) thay bằng WebAudio đơn giản; thêm cần điều khiển ảo và tự bắn trên điện thoại, tạm dừng khi ẩn thẻ |
| `public/g/vendor/sudoku.js` | github.com/robatron/sudoku.js (Copyright (c) 2014 Rob McGuire-Dale) | `4362a13` | giữ nguyên mã, chỉ thêm giấy phép ở đầu |

Toàn văn giấy phép MIT nằm ở đầu mỗi tệp.

## 7. Kiểm tra

- `tests/player/s10-own-games-batch2.test.ts`: tệp và bìa tồn tại, mục `own-games.ts` hợp lệ, `scoreOrder` khớp migration, mọi game nạp `g9k.js` trước và báo lượt qua `Round`, game tính giờ không gửi điểm khi thua, không `fetch`/`WebSocket`/XHR/storage/địa chỉ ngoài, giấy phép MIT có mặt, ví dụ SDK ≤ 80 dòng với đúng ba khối.
- Chơi thử bằng Playwright từng game ở 390×844 (chạm) và 1440×900 (chuột/phím): nhận `g9k:round_start` rồi `g9k:round_end` với điểm khớp HUD.

## 7b. Sửa playground theo tester "studio indie" (17/12)

1. `GameScan` không còn báo "máy chủ chặn nhúng" khi game đã gửi thông điệp từ trong khung, hoặc khi game cùng nguồn với Game9K (trang của Game9K gửi `X-Frame-Options: SAMEORIGIN` cho game nhà làm).
2. Liệt kê đủ 9 mục của máy tự kiểm tra, kèm Đạt / Phải sửa / Nên sửa / Bỏ qua cho từng mục.
3. Chế độ Tự động: ghi rõ phải gọi `G9K.score()` thì mới có điểm, và lượt dưới 10 giây được gộp vào lượt sau. Mục "Bắt đầu và kết thúc xen kẽ" chỉ Đạt khi đã thấy round_end.
4. Godot 4: xuất bản đơn luồng (tắt Thread Support, vì không có COOP/COEP). Thêm mẫu Godot 3. Mẫu Unity và Godot kiểm tra `window.G9K` trước khi gọi.
5. Cột phải chừa khoảng trống dưới cùng cho nút "Hỏi Chíp".
6. Địa chỉ SDK theo `SITE_URL`: bộ mã mẫu, lời nhắc của máy kiểm tra (lấy theo địa chỉ trang) và tệp ví dụ hiển thị/tải về.

Thêm `<Manifesto variant="studio" />` dưới tiêu đề trang.

## 8. Chưa làm

- Ghi nhận kỷ lục **trên máy** (IndexedDB, `use-play-session.ts`) đang mặc định `DESC` cho mọi game: với ba game ASC, thông báo "Kỷ lục mới" sau lượt có thể sai cho tới khi máy chủ trả về. Máy chủ (`best_score`, Thách bạn) đã theo `scoreOrder`. Sửa ở `src/components/play/use-play-session.ts` (ngoài phạm vi S10): truyền `{ scoreOrder: OWN_GAMES_LOWER_IS_BETTER.has(gameSlug) ? 'ASC' : 'DESC' }` cho `record(...)`.
