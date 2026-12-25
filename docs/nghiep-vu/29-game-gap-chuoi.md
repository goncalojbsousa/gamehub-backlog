# 29. Gấp chuỗi: game gấp chuỗi 2D (mô hình HP)

Lập ngày 17/12/2026. Nhánh `claude/folding-game`. Chủ dự án yêu cầu trực tiếp ngày 17/12/2026, theo Sứ mệnh mới ở `docs/quy-tac/01-san-pham.md` ("học bằng cách chơi game", hình mẫu Foldit).

- id `g9k-gap-chuoi`, tên **Gấp chuỗi**, tệp `public/g/chain-fold.html` + `chain-fold-core.js` (luật) + `chain-fold.js` (giao diện), ảnh bìa `public/g/covers/chain-fold.png`.
- Không dùng tên "Foldit" hay tên game khác trong game. Foldit và EternaJS không phải mã nguồn mở (Foldit theo giấy phép Rosetta), nên Game9K tự làm trên mã MIT.

## 1. Vì sao làm game này (cổng 1: đèn xanh)

Số liệu:

- **[N2]** Trên YouTube Playables, nhóm **Brain & Puzzle chiếm 23,6% lượt chơi**, lớn nhất (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/); đã ghi trong `reports/Thị trường và mô hình Game9K.md`).
- **[S1]** Eterna, game thiết kế RNA, có **hơn 250.000 người chơi** ([PLOS Computational Biology 2019, PMC](https://pmc.ncbi.nlm.nih.gov/articles/pmid/31247029); [UC Santa Cruz 2023](https://news.ucsc.edu/2023/02/rna-rescue/) gọi là 250.000 người dùng đã đăng ký).
- **[S2]** Phylo, game xếp chuỗi gen: **khoảng 300.000 người chơi trong 3 năm** đầu (thông cáo của [Đại học McGill, 10/2013](https://www.mcgill.ca/newsroom/node/19281/); con số được nhắc lại trong bài [HCOMP của Waldispühl và Blanchette](https://ojs.aaai.org/index.php/HCOMP/article/view/13137)). Bài báo gốc ([Kawrykow et al., PLOS ONE 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3296692)) ghi số nhỏ hơn, cho 7 tháng đầu: hơn 12.000 người đăng ký và khoảng 350.000 lời giải. Hai con số này không mâu thuẫn, nhưng 300.000 là số của trường, không phải của bài báo.
- **[K]** Kho Game9K ngày 17/12/2026 **chưa có game học khoa học nào**: 2.177 game tuyển chọn trong `src/data/playcombo-games.json` không có danh mục giáo dục, không tên game nào chứa protein, DNA, phân tử, tế bào, hoá, sinh học (đếm bằng script); 16 game tự làm đều là giải trí.
- **[O]** Chủ dự án yêu cầu trực tiếp ngày 17/12/2026.

Điểm (mỗi mục 0–100), `G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn tự nhiên + 0,15·Làm đẹp được trong một đợt`:

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 70 | Brain & Puzzle là nhóm lớn nhất [N2]; game khoa học dạng giải đố có cộng đồng hàng trăm nghìn người [S1][S2]. Trừ điểm vì đây là ngách, số liệu chơi của chính Game9K chưa có. |
| Khoảng trống kho | 100 | Không có game học khoa học nào [K]; Sứ mệnh mới cần đúng loại game này. |
| Điểm tự nhiên | 85 | Năng lượng là con số rõ, chuỗi chuẩn có "mức tốt nhất từng tìm được" để so. Trừ điểm vì Thách bạn đòi bạn bè chơi tới cùng màn. |
| Làm đẹp được | 80 | Có mã nền MIT chạy mượt; phần nhân vật, âm thanh, 3D tự làm thêm. |
| **G** | **82** | **Đạt (≥ 70)**, không phải ngoại lệ. Yêu cầu của chủ dự án [O] là lý do làm ngay trong đợt này. |

## 2. Luật chơi

Mô hình HP (Ken Dill, 1985) trên lưới vuông 2D:

- Chuỗi gồm hạt **cam** (H, kỵ nước) và hạt **xanh ngọc** (P, ưa nước), mỗi hạt một ô, hai hạt liền nhau trong chuỗi nằm ở hai ô kề nhau.
- **Chuỗi không được tự cắt**: hai hạt không bao giờ chung ô.
- Mỗi cặp hạt H–H **kề nhau trên lưới mà không nối liền trong chuỗi** tính **−1 năng lượng**. Năng lượng càng thấp càng tốt.
- Đạt năng lượng mục tiêu của màn là xong màn.

Thao tác (cùng một kiểu cho chạm và chuột):

- **Kéo** một hạt: hạt đi từng ô theo ngón tay, phần chuỗi còn lại tự đi theo bằng "nước kéo" (pull move, Lesh, Mitzenmacher & Whitesides 2003). Mọi nước kéo đều giữ chuỗi liền và không tự cắt.
- **Chạm** một hạt: đoạn ngắn hơn của chuỗi xoay 90° quanh hạt đó. **Giữ lâu** (hoặc chuột phải, Shift) để xoay chiều ngược. Không đủ chỗ thì hạt rung và có tiếng báo.
- **Vùng chạm ≥ 44 px trên màn cảm ứng.** Khi cả chuỗi vừa khung mà mỗi ô dưới 44 px (chuỗi 36–50 hạt trên điện thoại), lần chạm đầu **không đụng hạt** mà phóng to quanh chỗ chạm cho ô đạt khoảng 51 px; từ đó mới chạm/kéo hạt được. Khi đang phóng to: kéo nền để dời khung, kéo hạt sát mép thì khung tự trôi theo, chuỗi duỗi rộng ra cũng không làm ô nhỏ lại dưới 44 px. Chụm hai ngón để phóng/thu (thả ra mà ô còn dưới 44 px thì về cả chuỗi hoặc lên đủ 44 px, tuỳ gần bên nào); nút **🔍 Xem cả chuỗi** đưa về toàn cảnh. Trên máy tính cuộn chuột để phóng to.
- Chuỗi trên 8 hạt bắt đầu thành hình rắn lượn thưa (năng lượng 0), nên 5 màn khởi động có ô từ 44 px trở lên mà không cần phóng to, kể cả trong khung game rộng khoảng 354 px của trang chơi trên điện thoại (48–64 px khi toàn màn hình 390×844).
- **Hoàn tác**, **Làm lại** (duỗi chuỗi, hoàn tác được), **Gợi ý** (vòng xanh chỉ chỗ kéo tới để tạo thêm cặp), **3D**, **Xong** (nộp nếp gấp hiện tại). Phím: Z, R, H, L.

Gợi ý trực quan (luật P7, P8: không quiz, không thẻ bài học lúc chơi; kiến thức đến từ cơ chế):

- Hạt cam có mặt: còn **2 ô nước trở lên** quanh mình thì mắt to, miệng tròn, run nhẹ và **đổ mồ hôi** (giọt nước); còn 1 ô thì mặt bình thường; **trốn kín vào trong** (không còn ô nước) thì cười híp mắt, má hồng. Hạt xanh luôn vui vì thích nước. Người chơi tự thấy "hạt kỵ nước muốn trốn vào trong".
- Mỗi cặp H–H đang được tính có **đường đứt vàng phát sáng** chạy giữa hai hạt, kèm vòng lan, tiếng "ting" và chữ "−1" bay lên khi vừa tạo.
- Lượt đầu ở màn 1 có bàn tay 👆 nhún trên một hạt và một dòng chữ ngắn; không popup.

## 3. Các màn

Năm màn khởi động có năng lượng tối ưu được **máy duyệt hết mọi cách gấp** (`bruteForceMin`, test `tests/player/gap-chuoi.test.ts`). Sáu màn sau là bộ chuỗi chuẩn 2D HP quen thuộc (S1-1…S1-6).

| # | Tên | Hạt | Chuỗi | Mục tiêu |
|---|---|---|---|---|
| 1 | Kẹp tóc | 8 | `PHHPPHHP` | −2 |
| 2 | Zích zắc | 8 | `HPHPPHPH` | −3 |
| 3 | Hai vòng | 10 | `HPHHPPHHPH` | −4 |
| 4 | Khoá vòng | 12 | `HHPPHPPHPPHH` | −5 |
| 5 | Lõi nhỏ | 14 | `HHPHPHPHPHHPHH` | −6 |
| 6 | Chuẩn 20 (S1-1) | 20 | `HPHPPHHPHPPHPHHPPHPH` | −9 |
| 7 | Chuẩn 24 (S1-2) | 24 | `HHPPHPPHPPHPPHPPHPPHPPHH` | −9 |
| 8 | Chuẩn 25 (S1-3) | 25 | `PPHPPHHPPPPHHPPPPHHPPPPHH` | −8 |
| 9 | Chuẩn 36 (S1-4) | 36 | `PPPHHPPHHPPPPPHHHHHHHPPHHPPPPHHPPHPP` | −14 |
| 10 | Chuẩn 48 (S1-5) | 48 | `PPHPPHHPPHHPPPPPHHHHHHHHHHPPPPPPHHPPHHPPHPPHHHHH` | −23 |
| 11 | Chuẩn 50 (S1-6) | 50 | `HHPHPHPHPHHHHPHPPPHPPPHPPPPHPPPHPPPHPHHHHPHPHPHPHH` | −21 |

### Kiểm năng lượng tối ưu

- Nguồn của chuỗi và mức năng lượng: R. Unger & J. Moult, "Genetic algorithms for protein folding simulations", *J. Mol. Biol.* 231:75–81 (1993), doi:10.1006/jmbi.1993.1258; bảng 1 của A. Shmygelska & H. H. Hoos, "An ant colony optimisation algorithm for the 2D and 3D hydrophobic polar protein folding problem", *BMC Bioinformatics* 6:30 (2005), doi:10.1186/1471-2105-6-30 ([bảng trên PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC555464/table/T1)). Nước kéo: N. Lesh, M. Mitzenmacher & S. Whitesides, RECOMB 2003, doi:10.1145/640075.640108.
- Mạng của phiên làm việc không mở được trang PMC (máy chủ bị chặn), nên mức năng lượng được đối chiếu theo trích dẫn ở trên và **tự kiểm bằng máy**: một thuật toán trao đổi bản sao (replica exchange) trên nước kéo, chạy với đúng luật của game (`chain-fold-core.js`), đã tìm được nếp gấp đạt **đúng** −9, −9, −8, −14, −23, −21. Mã của sáu nếp gấp này nằm trong test (`BENCH_FOLDS`); test kiểm chúng hợp lệ, không tự cắt và cho đúng năng lượng. Như vậy mọi mục tiêu đều chơi tới được trong game. Máy không chứng minh được không có nếp nào tốt hơn với chuỗi dài; tài liệu khoa học coi đó là mức tốt nhất đã biết, nên game ghi "tốt nhất từng tìm được", không ghi "kỷ lục thế giới".

## 4. Lượt chơi, điểm, kỷ lục, Thách bạn

- **Một lượt là một màn.** Lượt bắt đầu (`G9K.roundStart()`) ở nước đi đầu tiên của màn, không phải lúc mở màn, để xem thử các màn không sinh lượt rỗng.
- Lượt kết thúc **đúng một lần**:
  - đạt mục tiêu: `G9K.roundEnd(điểm)`, pháo giấy, tiếng thắng, hạt nảy lần lượt theo chuỗi, rồi màn kết quả;
  - bấm **Xong**: `G9K.roundEnd(điểm)` với nếp gấp hiện tại (nút chỉ bật khi có ít nhất một cặp);
  - rời màn giữa chừng (chọn màn khác): `G9K.roundEnd()` **không kèm điểm**.
- **Điểm** (số nguyên, cao hơn là tốt hơn, `scoreOrder = DESC`): `100 × số cặp H–H + 300 nếu đạt mục tiêu`. Chuỗi dài cho nhiều điểm hơn, nên kỷ lục là nếp gấp hay nhất trên chuỗi khó nhất người chơi đã giải; Thách bạn là "gấp được chuỗi khó hơn hoặc gấp chặt hơn". Ví dụ: xong màn 1 = 500, xong chuỗi 50 = 2.400.
- Trong lúc chơi game gọi `G9K.score()` sau mỗi nước để trang Game9K biết điểm hiện tại.
- Màn kết quả có 1–3 sao (3 sao: đạt mục tiêu; 2 sao: thiếu tối đa 2 cặp hoặc đạt 80%), điểm, năng lượng, số nước, **một câu khoa học thật** (cho phép tối đa một câu, P7/P8), nút "Màn tiếp →" (lớp `.cover .go`, nên nút "Chơi lại" của trang Game9K bấm được nó) và "Gấp lại màn này".
- Năng lượng tốt nhất từng màn lưu trên máy bằng cookie `g9k_gap` (đường dẫn `/g/`), không dùng localStorage; mở lại game thì vào màn đầu tiên chưa xong.

## 5. Xem 3D

Nút **3D** chỉ tải `public/g/vendor/three-r128.min.js` (đã có sẵn, MIT, 603 KB) khi bấm, rồi dựng nếp gấp hiện tại bằng quả cầu, ống nối và đường đứt cho các cặp H–H, tự xoay chậm, kéo để xoay. Máy không có WebGL thì ẩn nút. Tải đầu của game (trang, `shell.css`, `g9k.js`, `shell.js`, `fx.js`, hai tệp game) khoảng **99 KB**, dưới 1 MB rất xa (test kiểm < 120 KB).

## 6. Khoa học thật và luật "Không nói quá"

- Trong game không có câu nào nói người chơi đang góp sức cho nghiên cứu thật (test kiểm).
- Trên trang chơi của Game9K (cột thông tin, **ngoài** iframe game) có một dòng: "Game này là mô hình để học. Muốn góp sức cho nghiên cứu thật, hãy thử:" kèm link ngoài **Foldit, Eterna, Phylo** (`OWN_GAME_SCIENCE_LINKS` trong `src/data/own-games.ts`, hiện trong `src/app/play/[id]/play-game-frame.tsx`). Dòng này dùng tiếng Việt khi giao diện là tiếng Việt, tiếng Anh cho các ngôn ngữ khác, để không phải sửa 12 tệp i18n.

## 7. Giấy phép (cổng 3)

- Mã nền: [Protein Origami](https://github.com/kraewon7422/protein-origami) (`protein-origami.html`, nhánh main, tải ngày 17/12/2026), **MIT, Copyright (c) 2026 kraewon7422**. Game9K dùng lại phần lưới, năng lượng, nước kéo, xoay, gợi ý, duyệt hết, lò xo khi vẽ và cách kéo theo ngón tay; toàn văn giấy phép MIT ở đầu `chain-fold-core.js` và `chain-fold.js`.
- Đã bỏ khỏi bản gốc: font Google (gọi mạng ngoài), localStorage, nhập chuỗi qua địa chỉ `?seq=`, chữ tiếng Anh.
- Game9K tự làm thêm: nhân vật hạt có nét mặt theo độ "chạm nước", màn 8 hạt, màn chuỗi chuẩn 50, chữ tiếng Việt, âm thanh và hạt bung qua `fx.js`, SDK `g9k.js`, màn kết quả, chọn màn, 3D, ảnh bìa (chụp từ chính game).
- three.js r128: MIT (`public/g/vendor/three-r128.LICENSE.txt`).
- Không gọi mạng ngoài, không quảng cáo, không phần thưởng may rủi, không cờ bạc.

## 8. Đăng ký và dữ liệu

- `src/data/own-games.ts`: game, kỹ năng `LOGIC`, link khoa học; `src/components/play/play-extras.ts`: điều khiển chạm/chuột.
- Migration `prisma/migrations/20270107110000_own_game_gap_chuoi/migration.sql`: một dòng `GameCuration` (SHELF, ALL, LOGIC, DESC, `hasResultSdk = true`, `ON CONFLICT DO NOTHING`). Test `tools/db-test/own_game_gap_chuoi.test.sql`. **Chưa áp lên Supabase**: phiên quản lý áp khi gộp.
- Test người chơi: `tests/player/gap-chuoi.test.ts`.

## 9. Cổng 2: giao diện, tự so với game top

Ảnh chụp (deviceScaleFactor 2, tiếng Việt), thư mục `docs/nghiep-vu/anh/`:

- 390×844: `29-gap-chuoi-390-man1.webp` (phút đầu), `-390-keo.webp` (sau một lần kéo bằng chạm thật), `-390-dang-gap.webp` (chuẩn 24 đang gấp), `-390-phong-to.webp` (chuẩn 50 sau lần chạm đầu: ô 51 px, nút 🔍), `-390-chuyen-man.webp` (chuyển màn), `-390-mung.webp` (mừng năng lượng tối ưu), `-390-ket-qua.webp` (màn kết quả).
- 1440×900: `29-gap-chuoi-1440-chuan36.webp` (mở màn, cột tiến độ), `-1440-cot-ben.webp` (sau khi xong chuẩn 20: ✓, kỷ lục 1.200), `-1440-3d.webp` (Xem 3D).
- 900×620, cỡ khung game trên trang chơi ở laptop: `29-gap-chuoi-900-khung-game.webp` (cột bên vẫn hiện).
- Trang chơi Game9K: `29-gap-chuoi-trang-choi-1280.webp` (khung game có cột tiến độ; dòng link Foldit · Eterna · Phylo ở cột thông tin) và `29-gap-chuoi-trang-choi-390.webp` (khung game rộng khoảng 356 px, ô màn 1 khoảng 44,7 px).

So với các game giải đố top trên Poki/CrazyGames cùng kiểu "kéo trên lưới" (game nối điểm cùng màu, game gỡ dây rối):

- **Ngang hoặc hơn:** một bảng màu riêng (nền biển xanh sẫm, cam, xanh ngọc, vàng), nhân vật hạt có cảm xúc đổi theo luật chơi (game cùng loại thường chỉ có chấm tròn phẳng), lò xo khi kéo, vòng lan, chữ bay, pháo giấy, hạt nảy theo chuỗi khi thắng, âm thanh có nút tắt và nhớ lựa chọn, vẽ theo `devicePixelRatio`. Phút đầu: bàn tay chỉ và một dòng chữ, hiểu trong 10 giây.
- **Điện thoại 390×844:** bàn gấp chiếm phần lớn màn hình, 5 nút dưới cùng cao 56 px, chữ ≥ 14 px, không cuộn. **Laptop 1440×900:** bàn ở giữa, nút có chữ cạnh biểu tượng.
- **Lượt sửa thứ hai (17/12/2026, theo nhận xét của phiên quản lý), ba chỗ trước đây còn kém đã làm xong:**
  1. Vùng chạm ≥ 44 px cho chuỗi dài trên điện thoại: tự phóng to chỗ chạm, chụm hai ngón, kéo khung, nút 🔍 (§2). Đã thử bằng sự kiện chạm thật (Playwright, CDP): chuẩn 50 lúc vừa khung có ô 29 px → sau lần chạm đầu 51 px, chuỗi không bị đổi; chạm lệch tâm 18 px vẫn trúng hạt; kéo hạt đầu chuỗi được; chuỗi duỗi rộng vẫn giữ 51 px; chụm hai ngón về toàn cảnh.
  2. Chuyển màn: bàn gấp trượt vào và mờ dần hiện ra, hạt bật lên lần lượt, tên màn kèm số hạt và mục tiêu bật lên giữa bàn. Mừng năng lượng tối ưu: băng vàng "Năng lượng tối ưu!" / "Nếp tốt nhất từng tìm được!", hai vòng sáng lan từ tâm nếp gấp, hạt vàng bung ở từng cặp H–H lần lượt, sóng nảy chạy dọc chuỗi, pháo giấy, tiếng thắng; màn kết quả hiện sau 1,6 giây với sao bật lần lượt.
  3. Từ 880 px trở lên (cả khung game ~900 px trên trang chơi lẫn 1440×900) có cột bên 280–320 px: thanh tiến độ "Đã xong x/11 màn", kỷ lục trên máy này, danh sách 11 màn với tên, số hạt, năng lượng của bạn (✓ khi xong) và năng lượng tốt nhất đã biết; bấm để chuyển màn. Điện thoại giữ một cột, danh sách màn mở bằng nút tên màn.
- Nhạc nền: không thêm (không bắt buộc); tiếng động theo nút 🔊 sẵn có.
- Chữ ≥ 14 px ở mọi chỗ, trừ chữ nút dưới cùng trên máy hẹp hơn 360 px (13 px).
- Không nâng ngân sách tải nào; tải đầu của game khoảng 99 KB.
