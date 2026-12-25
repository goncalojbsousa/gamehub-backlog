# 32. Cờ vua 3D: bàn cờ đá dưới trời sao, đấu máy

Lập ngày 18/12/2026. Nhánh `claude/inspiring-clarke-b2ar3q`. Chủ dự án hỏi ngày 18/12/2026 về repo WizardChess3D ("có nhẹ để đưa vào game9K không?") rồi yêu cầu "Làm bản nhẹ".

- id `g9k-co-vua-3d`, tên **Cờ vua 3D**, tệp `public/g/chess-3d.html` + `chess-core.js` (luật, máy đánh) + `chess-3d.js` (luật ván, giao diện, chọn bàn) + `chess-3d-scene.js` (cảnh 3D) + `chess-board-2d.js` (bàn 2D và dáng quân, dùng chung với Cờ vua Thang Đấu), ảnh bìa `public/g/covers/chess-3d.png`.
- Migration `prisma/migrations/20270114090000_own_game_co_vua_3d/` (dòng `GameCuration`, kỹ năng LOGIC). Test: `tests/player/co-vua-3d.test.ts`, `tools/db-test/own_game_co_vua_3d.test.sql`.

## 0. Vì sao không chuyển mã WizardChess3D

Repo [khanhlegood3/WizardChess3D](https://github.com/khanhlegood3/WizardChess3D) **không có tệp giấy phép**, nên theo cổng 3 không được chép mã hay mô hình. Repo cũng nặng (khoảng 9,6 MB nén: nhà thờ 6,3 MB, quân 3,2 MB), cần máy chủ riêng cho chơi mạng, và tên "Wizard Chess" gợi tới một thương hiệu phim, bối cảnh nhà thờ đụng luật tôn giáo của Game9K.

Game9K **viết lại từ đầu**, chỉ mượn ý tưởng chung "bàn cờ 3D, quân bị ăn thì vỡ". Không có dòng mã, mô hình hay ảnh nào lấy từ repo đó. Nếu chủ repo thêm giấy phép MIT/Apache/BSD sau này, có thể cân nhắc lại phần mô hình.

## 1. Vì sao làm game này (cổng 1: đèn xanh)

Số liệu:

- **[N1]** Chess.com vượt **200 triệu thành viên tháng 4/2025** và **250 triệu ngày 27/02/2026**; người chơi trên đó đánh **hơn 6 tỷ ván trong năm 2025**, quý 4/2025 có **8,7 triệu người chơi mỗi ngày** ([Chess.com 250 triệu](https://www.chess.com/news/view/chesscom-reaches-250-million-members), [Year in Review 2025](https://www.chess.com/article/view/year-in-review-2025), [báo cáo quý 4/2025](https://www.chess.com/board-reports/2025-q4)). Cờ vua là một trong các trò trí tuệ có nhu cầu lớn và ổn định nhất trên web.
- **[N2]** Trên YouTube Playables, nhóm **Brain & Puzzle chiếm 23,6% lượt chơi**, lớn nhất (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/); đã ghi trong `reports/Thị trường và mô hình Game9K.md`).
- **[V]** Ở Việt Nam, cờ vua có cộng đồng mạnh: Lê Quang Liêm từng vào top 15 thế giới ([Lao Động](https://news.laodong.vn/lao-dong-cuoi-tuan/le-quang-liem-ky-thu-cua-nhung-nuoc-co-dang-cap-the-gioi-1397247.ldo)); VnExpress 2022 xếp Việt Nam vào nhóm mạnh nhất châu Á ([VnExpress](https://e.vnexpress.net/news/sports/vietnam-chess-players-lack-room-for-improvement-4440903.html)). Không tìm thấy số người chơi toàn quốc có nguồn, nên không dùng con số nào.
- **[K]** Số liệu của chính Game9K (bảng `PlayEvent`, 12/2026): trong nhóm trò bàn cờ, **chess-master-3d (GamePix) đứng đầu với 28 lượt chơi**, hơn g9k-sudoku (8), Ô ăn quan (3), Cờ caro (2). Số mẫu còn nhỏ (chess-master-3d mới có 1 người chơi), nên chỉ là tín hiệu.
- **[G]** Kho đã có 3 game cờ vua của GamePix (`chess-master-3d`, `junior-chess`, `chess-challenges`), nhưng đều là **bản nhà phát hành, không báo điểm** qua SDK Game9K, nên không có kỷ lục, bảng xếp hạng hay Thách bạn, và giao diện tiếng Anh. Đây đúng là trường hợp "game được chơi nhiều nhưng chỉ có bản nhà phát hành" của skill chất lượng.
- **[O]** Chủ dự án yêu cầu trực tiếp ngày 18/12/2026.

Điểm (mỗi mục 0–100), `G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn tự nhiên + 0,15·Làm đẹp được trong một đợt`:

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 90 | Nhu cầu toàn cầu rất lớn [N1], thuộc nhóm lớn nhất [N2], đứng đầu nhóm bàn cờ trong kho [K]. |
| Khoảng trống kho | 60 | Đã có 3 game cờ vua [G], nhưng chưa có bản tiếng Việt có điểm, kỷ lục và Thách bạn. |
| Điểm tự nhiên | 75 | Thắng/hoà/thua rõ ràng; điểm theo mức máy và số nước thắng. Trừ điểm vì ván cờ dài, ít người chơi lại liền. |
| Làm đẹp được | 80 | Three r128 đã có sẵn trong `public/g/vendor/`; quân dựng bằng mã nên đẹp mà nhẹ. |
| **G** | **78** | **Đạt (≥ 70).** 0,40·90 + 0,25·60 + 0,20·75 + 0,15·80 = 36 + 15 + 15 + 12 = 78. Yêu cầu trực tiếp của chủ dự án [O] là lý do làm ngay, không cộng vào điểm. |

## 2. Luật và cách chơi

- Luật cờ vua đầy đủ: nhập thành, bắt tốt qua đường, phong cấp (chọn ♕♖♗♘), chiếu hết, hết nước đi (hoà), không đủ quân chiếu hết, luật 50 nước, lặp lại 3 lần.
- Từ 23/12/2026 có thêm **2 người cùng máy** (`98-hai-nguoi-cung-may.md`). Các dòng dưới là khi chơi với máy.
- Người chơi cầm quân trắng, đi trước. Chọn mức máy trước ván: **Dễ, Vừa, Khó**.
- **Chạm/nhấp** một quân để chọn: chấm xanh bạc hà là nước đi được, vòng san hô là nước ăn quân. Chạm ô đích để đi.
- **Kéo** trên bàn để xoay góc nhìn (giới hạn để bàn luôn dễ đọc). Bàn phím: phím mũi tên dời ô, Enter để chọn/đi.
- Quân bị ăn **vỡ thành mảnh đá** (tắt hiệu ứng khi máy đặt "giảm chuyển động"). Ô vừa đi được tô sáng, vua bị chiếu có vòng đỏ nhấp nháy.
- Bảng bên: quân đã ăn của mỗi bên (gộp "×n" khi nhiều), chênh lệch quân, nhật ký nước đi dạng ký hiệu cờ (♘f3, O-O, e8=♕#).
- Nút **Xin thua** kết thúc ván với 0 điểm.

### Máy đánh (`chess-core.js`)

- Negamax alpha-beta, đào sâu dần, tìm kiếm yên lặng (quiescence) cho nước ăn quân, mở rộng khi bị chiếu, xếp nước theo MVV-LVA, giới hạn thời gian.
- Đánh giá: giá trị quân (100/320/330/500/900) cộng bảng vị trí; vua dùng bảng tàn cuộc khi ít quân.

| Mức | Độ sâu | Nhiễu | Thời gian tối đa |
|---|---|---|---|
| Dễ | 1 | ±45 điểm cờ | 0,3 giây |
| Vừa | 2 (+ yên lặng) | ±12 | 0,7 giây |
| Khó | 5 (+ yên lặng) | 0 | 1,4 giây |

Mức nào cũng luôn chọn nước chiếu hết nếu có. Kiểm bằng perft trên 5 thế cờ chuẩn (thế đầu tới độ sâu 4 = 197.281; Kiwipete 97.862; …), tất cả khớp.

## 3. Lượt chơi, điểm, kỷ lục, Thách bạn

- **Một lượt là một ván**, qua `Round` của `shell.js` (`G9K.roundStart` khi bắt đầu, `G9K.roundEnd(điểm)` đúng một lần khi hết ván).
- Điểm (cao hơn tốt hơn):
  - **Thắng**: `nền + max(0, 80 − số nước của mình) × 15`, nền = 1.000 (Dễ), 2.000 (Vừa), 3.000 (Khó). Thắng nhanh ở mức Khó được nhiều điểm nhất.
  - **Hoà**: nền / 5.
  - **Thua hoặc xin thua**: 0.
- Không thưởng ngẫu nhiên, không tiền, không vật phẩm (luật P-không cờ bạc).

## 4. Độ nhẹ và kỹ thuật (cổng 4)

- Tải đầu: HTML 6 KB + mã game khoảng 57 KB (nén gzip khoảng 18 KB) + three r128 dùng chung 603 KB (nén 149 KB, đã có cache nếu người chơi từng mở Gấp chuỗi hay Ủi tuyết). **Không có tệp mô hình hay ảnh nào phải tải**: quân dựng bằng `LatheGeometry`/`ExtrudeGeometry`, mặt bàn và vân đá vẽ bằng canvas lúc chạy. So với WizardChess3D (khoảng 9,6 MB), nhẹ hơn khoảng 50 lần.
- Vẽ theo yêu cầu (chỉ vẽ lại khi có chuyển động), không dùng shadow map (bóng là đĩa mờ dưới quân), tỉ lệ điểm ảnh tối đa 1,6 trên màn cảm ứng.
- Máy nghĩ sau một khung hình để giao diện không đứng; mức Khó giới hạn 1,4 giây.
- Không gọi mạng, không quảng cáo; mọi tài nguyên trong `public/g/`. Chỉ lưu một khoá trên máy: bàn 2D hay 3D (mục 7).
- Vua có chóp núm tiện tròn (trước 20/12/2026 là viên đá tám mặt), **không có hình chữ thập**; ký hiệu ♔ không dùng ở màn chọn mức vì phông chữ vẽ chữ thập.

## 5. Giao diện (cổng 2)

- Bảng màu: nền trời đêm tím than có chấm sao, quân trắng ngà (#f4ebd9), quân đen xanh đá (#1b1f2e), điểm nhấn bạc hà (nước đi), san hô (ăn quân), vàng (phong cấp).
- Đã chụp ở 390×844 (bàn cờ chiếm gần hết chiều ngang, góc nhìn cao hơn khi cầm dọc) và 1440×900 (bảng bên ở cột phải). So với chess-master-3d trên kho: góc nhìn và chất liệu đẹp ngang, thêm hiệu ứng vỡ đá, chữ tiếng Việt và điểm/kỷ lục.

## 6. Sau ra mắt (cổng 5)

Theo dõi 7–21 ngày: tỉ lệ bấm chơi, thời gian chơi trung bình, D1/D7 so với chess-master-3d. Nếu dưới phân vị 40 sau một lần sửa thì gỡ khỏi kệ.

## 7. Chế độ bàn 2D (20/12/2026)

Chủ dự án yêu cầu ngày 20/12/2026: Cờ vua 3D có **chế độ bàn 2D** giống Cờ vua Thang Đấu (tài liệu 40), dùng lại bàn 2D chứ không chép hai bản.

- **Tách lớp** theo mẫu Thang Đấu: `chess-3d-scene.js` xuất `window.Board3D(host, opts)` (cảnh đá dưới trời sao), `chess-board-2d.js` xuất `window.Board2D(host, opts)` và `window.PIECE_SHAPES`; `chess-3d.js` chỉ còn luật ván và giao diện. Hai bàn cùng một giao diện: `kind, canvas, set, move, marks, lift, squareAt, screenOf, setSafe, orbit, view, resetView, resize, frames, spin, dispose`. `move(m, before, done, hit)` gọi `hit` lúc quân chạm quân bị ăn để trang bắn hạt và phát tiếng đúng lúc.
- **Dùng chung một bàn 2D**: `Board2D`, hình quân SVG nhỏ (`Board2D.svg`) và dáng quân (`PIECE_SHAPES`, kèm `PIECE_SHAPES.geometry(THREE, seg)` dựng khối 3D) chuyển từ `chess-ladder.js`/`chess-ladder-3d.js` sang `chess-board-2d.js`; cả hai game cùng nạp tệp này. Mỗi game truyền bảng màu riêng (`theme`): Thang Đấu gỗ phong và óc chó (mặc định), Cờ vua 3D đá cẩm thạch, ô gỗ nhạt và sẫm như mặt bàn 3D.
- **Quân 3D của Cờ vua 3D nay tiện theo đúng dáng chung** (chất liệu đá cẩm thạch giữ nguyên), để quân 2D và quân 3D cùng một dáng. Đổi so với bản đầu: vua có chóp núm tròn thay viên đá tám mặt, xe 5 răng, hậu 9 hạt, mã có bờm hạt tròn.
- **Nút "Bàn 2D" / "Bàn 3D"** ở chân trang (tiếng Việt và tiếng Anh, hai ngôn ngữ game đang hỗ trợ qua `T()`), đổi được cả giữa ván, kể cả khi quân đang chạy (bàn cũ cho chuyển động tới đích rồi mới tắt). Lựa chọn lưu ở `localStorage` khoá `g9k-co-vua-3d-ban`; trình duyệt chặn lưu trữ thì vẫn chơi, chỉ không nhớ. `?view=2d` / `?view=3d` để kiểm.
- **Máy không có WebGL** (hoặc nạp three.js lỗi) thì vào thẳng bàn 2D và ẩn nút đổi.
- **Bàn 2D không tải three.js**: trang không còn thẻ `<script>` hay `preload` cho `vendor/three-r128.min.js`; `chess-3d.js` chỉ thêm thẻ script khi cần bàn 3D. Tải đầu ở bàn 2D: HTML, CSS và mã game khoảng 120 KB (chưa nén), không có 603 KB của three.js.
- **Hiệu ứng ăn quân**: bàn 3D giữ hiệu ứng vỡ đá; bàn 2D cho quân bị ăn phồng nhẹ rồi mờ đi, cùng chùm hạt `FX.burst` và tiếng "cạch" như bàn 3D. Kéo xoay chỉ có ở bàn 3D.
- **Ánh sáng góc thấp** (lỗi đã sửa cho Thang Đấu ở PR #231): đã chụp ở góc thấp nhất (390×844 và 1440×900) trước khi sửa. Cảnh Cờ vua 3D **không có sương** và đèn chính chiếu từ phía trước bên trái, nên kéo máy quay xuống thấp bàn vẫn đủ sáng; không thêm đèn. Ảnh: `docs/nghiep-vu/anh/chess-3d-low-before.webp`, `chess-3d-low-after.webp`.
- Nhân tiện sửa lỗi có sẵn của bàn 2D dùng chung: trên máy tính, bàn 2D của Thang Đấu bị hai cột thông tin đè lên vì `setSafe` của bản 2D không làm gì; nay bàn 2D thu lại vào phần giữa như bàn 3D.
- Ảnh hai cỡ: `docs/nghiep-vu/anh/chess-3d-2d-phone.webp`, `chess-3d-2d-desktop.webp`, `chess-3d-3d-phone.webp`, `chess-3d-3d-desktop.webp`.
- Kiểm tra: `tests/player/co-vua-3d.test.ts` (nút 2D, tệp dùng chung được cả hai game nạp, không còn bản sao `Board2D`, bàn 2D không nạp three-r128); chơi thử bằng Playwright ở 390×844 và 1440×900 cả hai bàn: đi quân, máy đáp, ăn quân, nhập thành, phong cấp, chiếu hết, điểm `round_end` như cũ, đổi bàn giữa ván, máy không WebGL. Chơi lại Cờ vua Thang Đấu cả hai bàn.
