# 40. Cờ vua Thang Đấu: tám đối thủ, phòng cờ buổi tối

Lập ngày 19/12/2026. Nhánh `claude/co-vua-thang-dau`. Chủ dự án gửi mẫu web Framer "Boxwood 3D Chess Sim" và chọn "Làm game cờ riêng" (không nâng cấp Cờ vua 3D).

- id `g9k-co-vua-thang-dau`, tên **Cờ vua Thang Đấu**, tệp `public/g/chess-ladder.html` + `chess-ladder.js` (giao diện, thang đấu, bản 2D, lưu thành tích) + `chess-ladder-3d.js` (cảnh 3D) + `chess-ladder-opponents.js` (8 đối thủ: tính cách, sách khai cuộc) + `chess-ladder-worker.js` (máy nghĩ trong Web Worker), luật và máy đánh dùng chung `chess-core.js`. Ảnh bìa `public/g/covers/chess-ladder.png`.
- Migration `prisma/migrations/20270117090000_own_game_co_vua_thang_dau/` (dòng `GameCuration`, kỹ năng LOGIC), **chưa áp lên Supabase**. Test: `tests/player/co-vua-thang-dau.test.ts`, `tools/db-test/own_game_co_vua_thang_dau.test.sql`.

## 0. Ranh giới với Boxwood (mẫu thương mại, giấy phép Single-Use)

Boxwood 3D Chess Sim là mẫu web bán 39 USD trên Framer, giấy phép chỉ cho một lần dùng. Game9K **không mua, không tải, không chép** gì của nó. Chỉ dùng **ý tưởng chung, không được bảo hộ**, vốn có ở hầu hết app cờ: nhiều đối thủ máy có tên, tính cách và Elo; bảng ghi nước; đi lại và xin thua; thành tích từng đối thủ lưu trên máy; bàn cờ 3D có quân tiện xoay.

Không dùng (đã kiểm bằng test `tests/player/co-vua-thang-dau.test.ts`):

- Tên mẫu, tên nhân vật hay khẩu hiệu nào của trang đó.
- Bố cục HUD chữ đỏ trên nền đen có khung góc; bộ phông của trang đó (game chỉ dùng phông hệ thống: `system-ui` và `Georgia`).
- Kiểu quân trắng/đen có chấm mắt đỏ; mọi câu chữ, ảnh, mã.

Game9K tự thiết kế phần còn lại: bối cảnh **phòng cờ buổi tối** (bàn gỗ óc chó, đèn bàn đồng ấm, rèm và kệ sách mờ phía sau), quân **gỗ mun và xương ngà giả** tiện xoay bằng `LatheGeometry`, tám đối thủ người Việt có chân dung vẽ bằng SVG trong mã, lời thoại tiếng Việt tự viết.

## 1. Khác gì Cờ vua 3D (`g9k-co-vua-3d`, tài liệu 32)

| | Cờ vua 3D | Cờ vua Thang Đấu |
|---|---|---|
| Cách chơi | Một ván lẻ, chọn Dễ/Vừa/Khó | **Chiến dịch**: thang 8 đối thủ, thắng người này mở khoá người kế |
| Máy | 3 mức, cùng một lối đánh | 8 tính cách thể hiện trong nước đi (ham hậu, ăn liền, giữ thành, đổi quân, đẩy tốt, khai cuộc bài bản, tấn công vua, toàn diện), Elo ước lượng 600→2000, sách khai cuộc riêng từng người |
| Bối cảnh | Bàn đá dưới trời sao, quân cẩm thạch, quân bị ăn **vỡ đá** | Phòng cờ buổi tối, gỗ và ngà, quân bị ăn **trượt ra khay** cạnh bàn |
| Ghi nhớ | Không lưu gì | Thành tích từng đối thủ trên máy (localStorage): số ván, thắng/hoà/thua, chuỗi thắng, ít nước nhất |
| Đi lại | Không | 3 lần mỗi ván, mỗi lần trừ điểm |
| Máy nghĩ | Trên luồng chính, tối đa 1,4 giây | Trong **Web Worker**, tối đa 2,5 giây, giao diện không đứng |
| Máy yếu | Cần WebGL | Tự chuyển **bản 2D** khi không có WebGL; có nút đổi 2D/3D |

Hai game dùng chung `chess-core.js`. Phần mở rộng (hồ sơ tính cách, sách khai cuộc, nước "sát thủ") chỉ chạy khi gọi máy bằng một hồ sơ; ba mức cũ của Cờ vua 3D đi đúng đường cũ, test `tests/player/co-vua-3d.test.ts` vẫn qua.

## 2. Vì sao làm game này (cổng 1: đèn xanh)

Dùng lại số liệu đã kiểm ở tài liệu 32, mục 1:

- **[N1]** Chess.com 250 triệu thành viên (27/02/2026), hơn 6 tỷ ván năm 2025, 8,7 triệu người chơi mỗi ngày quý 4/2025 ([Chess.com 250 triệu](https://www.chess.com/news/view/chesscom-reaches-250-million-members), [Year in Review 2025](https://www.chess.com/article/view/year-in-review-2025), [báo cáo quý 4/2025](https://www.chess.com/board-reports/2025-q4)).
- **[N2]** Brain & Puzzle chiếm 23,6% lượt chơi YouTube Playables, nhóm lớn nhất (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/)).
- **[K]** Trong kho Game9K (bảng `PlayEvent`, 12/2026), cờ vua (chess-master-3d) đứng đầu nhóm trò bàn cờ với 28 lượt; mẫu còn rất nhỏ, chỉ là tín hiệu (tài liệu 32).
- **[B]** Chính Chess.com đặt **đối thủ máy có tên và tính cách** ("Bots") làm một mục chính trên trang chơi, cạnh chơi người và câu đố ([chess.com/play/computer](https://www.chess.com/play/computer)). Đây là cách chơi đã được kiểm chứng, giữ người mới ở lại vì có mục tiêu kế tiếp rõ ràng. Không tìm được số lượt chơi riêng cho phần này có nguồn, nên không dùng con số nào.
- **[G]** Cờ vua 3D của Game9K là một ván lẻ, không có lý do quay lại ngoài kỷ lục điểm. Ba game cờ vua của GamePix trong kho không báo điểm, tiếng Anh. **Kho chưa có game cờ nào có tiến trình** (mở khoá, thành tích theo đối thủ).
- **[O]** Chủ dự án yêu cầu trực tiếp ngày 19/12/2026.

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 90 | Như tài liệu 32 [N1][N2][K]; dạng "đối thủ có tính cách" đã được Chess.com đặt làm mục chính [B]. |
| Khoảng trống kho | 45 | Thấp: kho đã có Cờ vua 3D tự làm và 3 game của GamePix. Chỉ lấp phần "chiến dịch, tiến trình, ghi nhớ" [G]. Có nguy cơ chia lượt chơi với Cờ vua 3D. |
| Điểm tự nhiên | 80 | Thắng/hoà/thua rõ; điểm theo Elo đối thủ và số nước; thang 8 bậc cho mục tiêu kế tiếp. Trừ điểm vì một ván dài 10–20 phút. |
| Làm đẹp được | 80 | Luật và máy đã có và đã kiểm perft; three r128 dùng chung; quân dựng bằng mã nên đẹp mà nhẹ. |
| **G** | **75** | **Đạt (≥ 70), không dư nhiều.** 0,40·90 + 0,25·45 + 0,20·80 + 0,15·80 = 36 + 11,25 + 16 + 12 = 75,25. Yêu cầu của chủ dự án [O] không cộng vào điểm. |

Cổng 5 sẽ so trực tiếp với Cờ vua 3D: nếu hai game cùng dưới phân vị 40 sau 21 ngày thì gỡ game yếu hơn, không giữ hai bản cờ vua cùng tầm thường.

## 3. Tám đối thủ

Nhân vật hư cấu, tên và lời thoại tự viết (tiếng Việt và tiếng Anh). Chân dung vẽ bằng SVG trong mã (tóc, kính, mũ, khăn, ria, râu...), không ảnh. Elo là **ước lượng** để người chơi so sánh, không đo trên hệ xếp hạng nào; thử tự đấu 12 ván giữa hai bậc liền nhau (thời gian 30%) thì bậc trên luôn hơn: bậc 2 hơn bậc 1 12–0, bậc 3 hơn bậc 2 12–0, bậc 4 hơn bậc 3 10,5–1,5, bậc 5 hơn bậc 4 9–3, bậc 6 hơn bậc 5 10,5–1,5. Ba bậc trên cùng (6–8) chưa thử tự đấu vì mỗi ván quá lâu; chênh lệch dựa vào độ sâu tìm kiếm.

| Bậc | Đối thủ | Elo | Tính cách (trong nước đi) | Máy |
|---|---|---|---|---|
| 1 | Bé Su, học sinh lớp 4 | 600 | Ham đưa hậu ra sớm (Hf6, Hh4, Hd6 trong sách), đôi khi đi bừa | sâu 1, nhiễu ±130, 12% đi bừa |
| 2 | Chú Tư, xe ôm đầu hẻm | 800 | Thấy quân là ăn (cộng điểm cho nước ăn quân ở gốc), khai cuộc Scandinavia | sâu 2, nhiễu ±70 |
| 3 | Cô Lan, thủ thư | 1000 | Giữ thành: thưởng tốt che vua, vua đã nhập thành; Caro-Kann, Slav | sâu 2 + yên lặng, ±50 |
| 4 | Anh Khoa, sinh viên | 1200 | Thích đổi quân cho bàn thưa; Pháp đổi, Hậu gánh nhận | sâu 3, ±32 |
| 5 | Bà Năm, tạp hoá đầu chợ | 1400 | Đẩy tốt lấn đất; Pháp đẩy, Hà Lan | sâu 3, ±20 |
| 6 | Thầy Minh, thầy giáo về hưu | 1600 | Ra quân bài bản, nhập thành sớm; Tây Ban Nha, Ý, Hậu gánh từ chối (sách sâu tới 10 nước) | sâu 4, ±10 |
| 7 | Chị Vy, kỳ thủ câu lạc bộ | 1800 | Tấn công vua: thưởng quân áp sát vua đối phương; Sicilia Rồng, Ấn Độ cổ | sâu 5, ±4 |
| 8 | Ông Đức, cao thủ cà phê cóc | 2000 | Toàn diện, tính sâu; sách rộng nhiều khai cuộc | sâu 7, không nhiễu, 2,5 giây |

- Thắng một người thì mở khoá người kế. Người đã mở thì chơi lại bao nhiêu cũng được. Không mở khoá bằng tiền hay may rủi.
- Lời thoại theo sự kiện: chào, ăn quân, mất quân, chiếu, thắng, thua, hoà. Không bao giờ chê bai người chơi.

## 4. Luật, điều khiển

- Luật đủ của `chess-core.js` (đã kiểm perft): nhập thành, bắt tốt qua đường, phong cấp (chọn Hậu/Xe/Tượng/Mã), chiếu hết, hết nước, không đủ quân, 50 nước, lặp ba lần.
- Người chơi cầm quân trắng, đi trước. Chạm một quân (chấm xanh là nước đi, vòng đỏ đất là nước ăn), chạm ô để đi. Kéo để xoay bàn (giới hạn góc). Phím mũi tên và Enter.
- **Bảng ghi nước** ký hiệu đại số chuẩn (e4, Nf3, O-O, exd5, e8=Q#). Điện thoại: dải ngang dưới bàn. Máy tính: bảng ba cột bên phải.
- **Đi lại** tối đa 3 lần mỗi ván, chỉ khi tới lượt mình; mỗi lần trừ 100 điểm nếu thắng. **Xin thua** chạm hai lần (chống bấm nhầm).
- Quân bị ăn trượt ra khay cạnh bàn; dòng "Bạn ăn / Máy ăn" có hình quân và chênh lệch.

## 5. Lượt chơi và điểm (cổng 4)

- Một lượt là một ván: `G9K.roundStart()` khi bắt đầu, `G9K.roundEnd(điểm)` đúng một lần khi hết ván (chiếu hết, hoà hay xin thua). `G9K.loading()` khi dựng, `G9K.ready()` một lần.
- Điểm (số nguyên, cao hơn là tốt hơn, `DESC`):
  - **Thắng**: `max(Elo, 2·Elo + 10·max(0, 60 − số nước của bạn) − 100·số lần đi lại)`. Ví dụ thắng Ông Đức trong 30 nước, không đi lại: 4.300.
  - **Hoà**: `Elo / 2 − 50·số lần đi lại` (không âm).
  - **Bị chiếu hết**: `min(100, 2·số nước)`; **xin thua**: 0. Không đi lại thì thắng người yếu nhất (≥ 1.200) vẫn hơn hoà người mạnh nhất (1.000); thua luôn dưới 100.
- **Thành tích trên máy** (`localStorage`, khoá `g9k-co-vua-thang-dau`): số ván, thắng/hoà/thua, chuỗi thắng hiện tại và cao nhất với từng đối thủ, ít nước thắng nhất, điểm cao nhất; chuỗi thắng chung, đối thủ mạnh nhất đã hạ, bậc đã mở, chọn 2D/3D. Không gửi đi đâu. Trình duyệt chặn lưu trữ thì vẫn chơi được, chỉ không nhớ.

## 6. Kỹ thuật và độ nhẹ

- **Mở rộng core, không làm hỏng Cờ vua 3D.** `bestMove(thế, hồ sơ)` nhận thêm một hồ sơ (độ sâu, nhiễu, thời gian, `wild`, `killers`, `style`, `book`). Gọi bằng số 0–2 như Cờ vua 3D thì đi đúng đường cũ: `tests/player/co-vua-3d.test.ts` vẫn qua đủ 10 test. Thêm: `styleScore` (hệ số tính cách: attack, shelter, trade, pawns, queen, develop, grab), nước "sát thủ" (killer moves) cho bậc cao, `buildBook`/`bookMove` (sách khai cuộc tự viết dạng `e2e4 e7e5`), `uci`/`fromUci`.
- **Không treo điện thoại**: máy nghĩ trong `chess-ladder-worker.js` (Web Worker), giới hạn thời gian từng bậc (0,25–2,5 giây). Không tạo được Worker thì nghĩ trên luồng chính, giới hạn 0,9 giây.
- **Tải đầu** (đo 19/12/2026): 750 KB chưa nén, **197 KB gzip**, trong đó three r128 dùng chung 603 KB (149 KB gzip, có sẵn trong cache nếu đã mở Cờ vua 3D, Gấp chuỗi hay Ủi tuyết). Mã riêng của game khoảng 93 KB (27 KB gzip). Không mô hình, không ảnh, không phông tải về.
- 3D: quân `LatheGeometry` với dáng tự vẽ, ngựa `ExtrudeGeometry`; vân gỗ, ngà vẽ bằng canvas lúc chạy; đèn bàn tiện xoay; không shadow map (bóng là đĩa mờ). Chỉ vẽ lại khi có chuyển động. Màn cảm ứng: tỉ lệ điểm ảnh tối đa 1,5, ít mặt hơn, vật liệu đơn giản hơn (không clearcoat).
- **Chiều sâu trường ảnh nhẹ**: căn phòng (kệ sách, cửa sổ đêm, rèm, quầng đèn) vẽ một lần lên canvas phía sau rồi làm mờ bằng CSS, bàn cờ phía trước sắc nét. Không tốn thêm lượt vẽ WebGL.
- **Bản 2D**: máy không có WebGL thì tự vẽ bàn 2D bằng canvas, quân là hình nhìn ngang lấy từ cùng dáng tiện xoay. Nút "Bàn 2D/Bàn 3D" để đổi, lựa chọn được nhớ. `?view=2d` để kiểm. Từ 20/12/2026 bàn 2D, hình quân SVG và dáng quân nằm ở `chess-board-2d.js`, dùng chung với Cờ vua 3D (tài liệu 32, mục 7).
- Không gọi mạng, không quảng cáo, không cờ bạc, không hộp quà; mọi tài nguyên trong `public/g/`.

## 7. Giao diện (cổng 2)

- Bảng màu 7 màu: cà phê `#17110e` (nền), óc chó `#5a3a28`, gỗ phong `#d9b98c`, hổ phách đèn `#f2b45a` (nút chính, Elo), ngà `#efe3c8` (chữ, quân trắng), xanh xô thơm `#8fbf9a`/`#4f9a68` (nước đi), đỏ đất `#d2553f` (chiếu, ăn quân). Tên đối thủ dùng `Georgia` (phông hệ thống), còn lại `system-ui`.
- Điện thoại dọc 390×844: thẻ đối thủ và bong bóng thoại ở trên, bàn cờ giữa, dải bảng ghi nước và nút dưới (cao 44px). Điện thoại ngang: bàn trái, thông tin phải. Máy tính 1440×900: cảnh 3D tràn cả màn hình như bàn cờ giữa phòng (đèn bàn, khay quân, kệ sách mờ), thẻ đối thủ lớn bên trái, bảng ghi nước bên phải; máy quay tự chừa chỗ cho hai cột.
- Màn thang đấu: 8 thẻ (1 cột trên điện thoại, 2 cột máy tính bảng, 4 cột máy tính), người kế tiếp có viền sáng, người chưa mở xám và ghi "Thắng X để mở".
- Độ nảy: quân nhấc lên khi chọn, nhảy vòng cung khi đi, hạt bung khi ăn quân, rung khi bị chiếu, pháo giấy khi thắng, màn mở khoá có chân dung người kế. Tiếng nhẹ, nút tắt tiếng nhớ lựa chọn. Tôn trọng "giảm chuyển động".
- Ảnh chụp: `docs/nghiep-vu/anh/40-thang-dau-*.webp`.

## 8. Đo và kiểm (19/12/2026)

- `npx tsc --noEmit`, `npm run lint`, `npm run test:db` (54 tệp, có `own_game_co_vua_thang_dau.test.sql`), `npm run test:player` (675 test, có 12 test mới và 10 test Cờ vua 3D), `npm run build`, `npm run perf:budget`, `test:mobile` trên `next start` (110 test): **đều qua**. `src/data/play-ids.json` sinh lại bằng `tools/catalog/write-play-ids.mjs`.
- Chơi thử bằng Playwright ở 390×844, 844×390 và 1440×900: chọn quân, đi, máy đáp (Worker), phong cấp, chiếu hết, màn mở khoá, lưu thành tích, đi lại, xin thua, đổi 2D/3D. Trong khung `/play`, game gửi đúng `g9k:loading`, `g9k:ready`, `g9k:round_start` và một `g9k:round_end` có điểm mỗi ván. Game không gửi yêu cầu nào ra ngoài.
- **FPS** khi xoay máy quay liên tục, đo trong Chromium không màn hình với WebGL **giả lập bằng CPU** (SwiftShader, không có GPU): 20 (390×844), 34 (844×390), 7 (1440×900). Số này chỉ cho thấy game chạy được cả khi không có GPU; **chưa đo trên điện thoại thật**. Lúc đứng yên game không vẽ lại (0 khung hình), nên không tốn pin.
- Tải đầu 197 KB gzip (mục 6), dưới mục tiêu 1,5 MB chưa nén (750 KB).

So với game cờ top cùng thể loại: các game cờ vua phổ biến trên CrazyGames và Poki phần lớn là bàn 2D phẳng với một thanh chọn độ khó; phần "đối thủ có tên, tính cách" thì Chess.com làm rất tốt nhưng là ảnh chân dung và bàn 2D. Cờ vua Thang Đấu có bàn 3D trong một căn phòng, quân gỗ ngà tiện xoay, 8 nhân vật có lời thoại tiếng Việt, mở khoá dần. Tự thấy đẹp ngang hoặc hơn ở 1440×900; ở 390×844 bàn 3D nhỏ hơn bàn 2D cùng cỡ màn hình (góc nghiêng làm hàng xa hẹp lại), đổi được sang bàn 2D bằng một nút.

## 9. Chưa làm, cần theo dõi

- Chưa cho chọn cầm quân đen; người chơi luôn đi trước.
- Elo chỉ ước lượng; ba bậc trên cùng chưa thử tự đấu.
- Chưa đo FPS trên điện thoại tầm trung thật.
- Chưa có "Thách bạn" theo từng đối thủ (điểm đã đủ để dùng Thách bạn chung của Game9K).
- Migration `20270117090000_own_game_co_vua_thang_dau` **chưa áp lên Supabase**: chờ chủ dự án duyệt.

## 10. Sau ra mắt (cổng 5)

Theo dõi 7–21 ngày cùng Cờ vua 3D: tỉ lệ bấm chơi, thời gian chơi trung bình, D1/D7, và tỉ lệ người chơi lên được bậc 2, 3, 4 (đo được qua số ván có điểm ≥ 1.600, 2.000, 2.400). Nếu đa số dừng ở bậc 1–2 thì nới bậc dưới; nếu dưới phân vị 40 sau một lần sửa thì gỡ.
