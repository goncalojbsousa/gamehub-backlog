# 32. Cờ vua 3D: bàn cờ đá dưới trời sao, đấu máy

Lập ngày 18/12/2026. Nhánh `claude/inspiring-clarke-b2ar3q`. Chủ dự án hỏi ngày 18/12/2026 về repo WizardChess3D ("có nhẹ để đưa vào game9K không?") rồi yêu cầu "Làm bản nhẹ".

- id `g9k-co-vua-3d`, tên **Cờ vua 3D**, tệp `public/g/co-vua-3d.html` + `co-vua-core.js` (luật, máy đánh) + `co-vua-3d.js` (3D, giao diện), ảnh bìa `public/g/covers/co-vua-3d.png`.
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
- Người chơi cầm quân trắng, đi trước. Chọn mức máy trước ván: **Dễ, Vừa, Khó**.
- **Chạm/nhấp** một quân để chọn: chấm xanh bạc hà là nước đi được, vòng san hô là nước ăn quân. Chạm ô đích để đi.
- **Kéo** trên bàn để xoay góc nhìn (giới hạn để bàn luôn dễ đọc). Bàn phím: phím mũi tên dời ô, Enter để chọn/đi.
- Quân bị ăn **vỡ thành mảnh đá** (tắt hiệu ứng khi máy đặt "giảm chuyển động"). Ô vừa đi được tô sáng, vua bị chiếu có vòng đỏ nhấp nháy.
- Bảng bên: quân đã ăn của mỗi bên (gộp "×n" khi nhiều), chênh lệch quân, nhật ký nước đi dạng ký hiệu cờ (♘f3, O-O, e8=♕#).
- Nút **Xin thua** kết thúc ván với 0 điểm.

### Máy đánh (`co-vua-core.js`)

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
- Không gọi mạng, không lưu trữ, không quảng cáo; mọi tài nguyên trong `public/g/`.
- Vua có viên đá tám mặt trên đỉnh, **không có hình chữ thập**; ký hiệu ♔ không dùng ở màn chọn mức vì phông chữ vẽ chữ thập.

## 5. Giao diện (cổng 2)

- Bảng màu: nền trời đêm tím than có chấm sao, quân trắng ngà (#f4ebd9), quân đen xanh đá (#1b1f2e), điểm nhấn bạc hà (nước đi), san hô (ăn quân), vàng (phong cấp).
- Đã chụp ở 390×844 (bàn cờ chiếm gần hết chiều ngang, góc nhìn cao hơn khi cầm dọc) và 1440×900 (bảng bên ở cột phải). So với chess-master-3d trên kho: góc nhìn và chất liệu đẹp ngang, thêm hiệu ứng vỡ đá, chữ tiếng Việt và điểm/kỷ lục.

## 6. Sau ra mắt (cổng 5)

Theo dõi 7–21 ngày: tỉ lệ bấm chơi, thời gian chơi trung bình, D1/D7 so với chess-master-3d. Nếu dưới phân vị 40 sau một lần sửa thì gỡ khỏi kệ.
