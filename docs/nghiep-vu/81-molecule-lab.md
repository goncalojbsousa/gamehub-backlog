# 81 · Chip Ghép Phân Tử (Chip Builds Molecules): phòng thí nghiệm hoá học lớp 8–9

Trạng thái (22/12/2026): xong bản đầu, tên đã chốt, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu bước đặt ảnh cạnh game top, xem mục 7.

| | |
| --- | --- |
| Mã game | `g9k-molecule-lab`, chơi ở `/play/g9k-molecule-lab`, file ở `public/g/molecule-lab/` |
| Thể loại | Giải đố nhẹ kết hợp idle. Xếp vào `puzzle` |
| Kỹ năng | LOGIC, phụ MATH (hệ số, tỉ lệ) |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |
| Nguồn khoa học | [Tài liệu 81b](81b-nguon-khoa-hoc-ghep-phan-tu.md) |

**Tên** (chủ dự án chốt 22/12/2026): "Chip Ghép Phân Tử", tiếng Anh "Chip Builds Molecules". Đã cân nhắc và bỏ: "Chip Cân Phản Ứng", "Chip và Chiếc Bình Đổi Màu".

## 1. Cổng 1: Vì sao làm game này

### Mười game nhiều người chơi trên thế giới, 2025–2026

Mạng của phiên chặn các trang ngoài, nên mọi con số dưới đây đọc từ **bản tóm tắt kết quả tìm kiếm ngày 22/12/2026, chưa đọc toàn văn**. Các con số đo theo cách khác nhau (theo tháng, theo ngày, ước tính), nên đây là danh sách mười game rất lớn, **không phải thứ hạng chính xác**.

| Game | Người chơi | Loại số | Nguồn |
| --- | --- | --- | --- |
| Roblox | 138 triệu mỗi ngày, quý 3/2026 | Công ty báo cáo | [GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/), [Quartr](https://quartr.com/events/roblox-rblx-q3-2026_ozGBemPh) |
| Block Blast | 300 triệu mỗi tháng, 01/2026. Bên thứ ba ước tính khoảng 170 triệu | Công ty tự công bố | [PocketGamer.biz](https://www.pocketgamer.biz/block-blast-reaches-70m-daily-active-users-and-300m-monthly-active-users-worldwide) |
| Honor of Kings | Hơn 260 triệu mỗi tháng, 10/2025 | Nhà phát hành công bố | [PocketGamer.biz](https://www.pocketgamer.biz/honor-of-kings-surpasses-260m-global-maus) |
| Subway Surfers | Khoảng 190 triệu mỗi tháng, 06/2026 | Ước tính bên thứ ba | [levvvel](https://levvvel.com/statistics/subway-surfers/) ghi 140 triệu (2024) |
| Minecraft | 155 triệu mỗi tháng, 10/2025. Ước tính khác: 212 triệu | Blog dẫn lời Microsoft | [Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/how-many-people-play-minecraft), [Tech Insider](https://tech-insider.org/roblox-vs-minecraft-vs-fortnite-2026/) |
| League of Legends | 120–150 triệu mỗi tháng | Ước tính bên thứ ba | [WeCoach](https://wecoach.gg/blog/article/league-of-legends-player-count-and-statistics-2026) |
| Candy Crush Saga | Khoảng 120 triệu mỗi tháng, 2026 | Ước tính của Sensor Tower | [Sensor Tower](https://sensortower.com/blog/candy-crush-saga-hits-15b-lifetime-iap-revenue-milestone) |
| Fortnite | Khoảng 110 triệu mỗi tháng | Ước tính bên thứ ba | [Tech Insider](https://tech-insider.org/roblox-vs-minecraft-vs-fortnite-2026/) |
| Free Fire | Hơn 100 triệu mỗi ngày, quý 2/2026 | Công ty báo cáo | [Sea Limited](https://finviz.com/news/380359/sea-limited-reports-second-quarter-2026-results) |
| PUBG Mobile | 89 triệu mỗi tháng ngoài Trung Quốc, 11/2025 | Ước tính bên thứ ba | [iXBT Games](https://ixbt.games/en/news/2025/11/27/ezemesiacnaia-auditoriia-pubg-mobile-prevysaet-89-millionov-celovek-bez-uceta-kitaia-smi.html) |

**Game idle, ghép và mô phỏng trên web:**

- **YouTube Playables:** Brain & Puzzle 23,6% lượt chơi, Simulation 22,3% ([Playables Radar](https://playablesradar.com/), ước tính, đã ghi trong skill `game9k-own-game-quality`). Một nhà phát hành báo game quản lý cửa hàng nằm trong nhóm chơi nhiều nhất mùa hè 2026 ([Mediacube](https://mediacube.io/en/blog/four-mediacube-games-in-top-10), có lợi ích riêng).
- **CrazyGames:** Merge Miner 9,2 điểm từ 6.159 phiếu ([trang game](https://www.crazygames.com/game/merge-miner)). Chưa có số lượt chơi.
- **Poki:** Monkey Mart có mặt trong nhiều danh sách game được chơi nhiều năm 2026, nhưng không nguồn nào ghi số lượt.

### Cơ chế chung, và phần game này học

| Cơ chế giữ chân | Thấy ở | Game này dùng thế nào |
| --- | --- | --- |
| Kéo thả vài giây, thấy kết quả ngay | Block Blast, Candy Crush | Kéo nguyên tử chạm nhau: đủ hoá trị thì phân tử hiện ra |
| Xây từ mảnh nhỏ, tự hiểu ra công thức | Minecraft, Roblox | Nguyên tử thành phân tử, phân tử vào phản ứng |
| Dây chuyền tự lớn dần | Game idle và quản lý cửa hàng | Bình này làm ra nguyên liệu cho bình kia |

Chỉ học cơ chế. Tên, hình, chữ, luật cấp nguyên liệu đều thiết kế mới. **Không có cây công thức ghép hai vật bất kỳ:** phân tử chỉ hiện khi đúng hoá trị, phản ứng chỉ chạy khi đúng hệ số.

### Người chơi có muốn chủ đề này không?

- **Little Alchemy 2:** khoảng 17 triệu lượt cài trên Google Play theo ước tính của [AppGoblin](https://appgoblin.info/apps/com.recloak.littlealchemy2). Đây là game "ghép ra chất mới" lớn nhất tôi tìm thấy, dù không dạy hoá học thật.
- **Chương trình học:** phản ứng, bảo toàn khối lượng, acid và base là bài bắt buộc lớp 8; kim loại và dãy hoạt động là bài lớp 9 (mục 2).
- **Chưa có** số liệu của chính Game9K, và chưa có số riêng cho học sinh Việt Nam.

**Khoảng trống kho:** đếm ngày 22/12/2026 trong 2.177 game tuyển chọn, 3 game có chữ liên quan tới hoá học hay phân tử, và không game nào trong số đó dạy hoá học. 20 game có chữ idle, clicker hoặc incremental.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 74 | Puzzle và simulation là hai nhóm lớn nhất trên Playables; game ghép chất có hit lớn. Trừ điểm vì hoá học là môn nhiều người ngại và chưa có số của Game9K |
| Khoảng trống (0,25) | 90 | Kho chưa có game hoá học nào |
| Điểm, kỷ lục, Thách bạn (0,20) | 68 | Sao 0–30, so được giữa hai người. Trừ điểm vì nhiều người sẽ hoà ở 30 |
| Làm đẹp trong một đợt (0,15) | 72 | Hình 2D vẽ bằng code, không cần tài sản ngoài |

G = 0,40·74 + 0,25·90 + 0,20·68 + 0,15·72 = **76,5**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Phạm vi kiến thức

Theo sách Khoa học tự nhiên bộ Kết nối tri thức. Tên bài lấy từ kết quả tìm kiếm, **chưa mở được sách**: [KHTN 8](https://vietjack.com/khoa-hoc-tu-nhien-8-kn/index.jsp), [KHTN 9, bài 18](https://vietjack.com/khoa-hoc-tu-nhien-9-kn/bai-18-tinh-chat-chung-cua-kim-loai.jsp), [KHTN 7, chương 1](https://vietjack.com/giao-an-khoa-hoc-tu-nhien-7/chuong-1-nguyen-tu-so-luoc-ve-bang-tuan-hoan-cac-nguyen-kntt.jsp).

| Lớp | Bài | Phần trong game |
| --- | --- | --- |
| 7, ôn lại | Nguyên tử, nguyên tố, phân tử, hoá trị | Ghép chất |
| 8 | Bài 2 Phản ứng hoá học; bài 5 Định luật bảo toàn khối lượng và phương trình hoá học | Cân hai đĩa, cân bằng 13 phản ứng |
| 8 | Tính theo phương trình; tốc độ phản ứng và chất xúc tác | Bình cấp nguyên liệu theo hệ số; nâng cấp "tăng tốc" |
| 8 | Bài 8 Acid; bài 9 Base, thang pH; oxide; muối | Thí nghiệm pH, năm phản ứng có acid hoặc base |
| 9 | Bài 18 Tính chất chung của kim loại; bài 19 Dãy hoạt động hoá học | Thí nghiệm kim loại; sắt đẩy đồng |

**Nguyên tử, hoá trị và phân tử nằm ở lớp 7** trong chương trình 2018, nên game dùng làm phần khởi động. Hoá hữu cơ để cho game của tài liệu 83. Bảng tuần hoàn chưa làm.

## 3. Luật chơi

1. **Ghép chất.** Lấy nguyên tử H, O, C, N, Cl rồi kéo chạm nhau. Số tay của mỗi nguyên tử là hoá trị. Chạm dấu + trên thanh nối để thành liên kết đôi, ba. Đủ tay thì phân tử vào sổ. Có 8 chất.
2. **Cân bằng phản ứng.** Bấm + và − để đặt các chất lên hai đĩa cân. Cân nghiêng theo khối lượng thật. Hai bên bằng nhau với số nhỏ nhất thì xong. Có 13 phản ứng, mở lần lượt.
3. **Đặt bình.** Mỗi bình tạo ra **mẫu**. Bình sau đắt hơn bình trước 14%. Đạt 10, 25, 50, 100, 150, 200, 300, 400 bình thì phản ứng đó cho gấp đôi mẫu.
4. **Cấp nguyên liệu.** Sáu chất phải do bình khác làm ra: O₂, CO₂, CuO, CuSO₄, CaO, Ca(OH)₂. Lượng chuyển đi đúng theo hệ số. Ví dụ 1 bình nhôm mỗi lượt cần 3 O₂, tức 3 bình điện phân nước; 1 bình quang hợp cần 6 bình nung đá vôi. Thiếu thì chạy chậm theo tỉ lệ, không mất gì.
5. **Tăng tốc.** Đủ 10 bình thì mua được cách làm phản ứng nhanh hơn có thật (viên nhỏ hơn, đun ấm, thêm ánh sáng), ×3.
6. **Thí nghiệm.** Trung hoà một cốc acid tới pH 7 từng giọt; đo pH bảy thứ quen thuộc với ba loại chỉ thị; xếp bốn kim loại theo độ mạnh.
7. **Buổi mới.** Cân bằng 4 phản ứng và có ít nhất một trang sổ mới thì kết thúc được. Mỗi trang cho mọi buổi sau thêm 6% mẫu.
8. **Bốn góc phòng** mở theo tổng số trang sổ: Phòng học (0), Góc đá vôi (2), Góc đồng (6), Góc vườn (15). Mỗi góc giúp vài phản ứng ×1,5.

**Màn chính cho thấy một phản ứng theo ba cách cùng lúc:** mắt thường (màu, bọt khí, kết tủa), kính nhìn các hạt, và phương trình. Trong kính, đúng những nguyên tử lúc trước tách ra rồi ghép thành chất mới, không nguyên tử nào thêm vào hay mất đi.

**Không có may rủi** ở bất cứ luật nào; `core.js` không gọi số ngẫu nhiên. Màn hình chỉ xáo thứ tự bốn ống kim loại, chọn cốc acid đầu tiên và chọn câu "Bạn có biết".

## 4. Lượt chơi, yêu cầu và sao

- **Một lượt là một buổi thí nghiệm.** `round_start` gửi ở việc đầu tiên người chơi làm. `round_end` gửi khi bấm "Kết thúc buổi này".
- **Điểm là tổng sao của các yêu cầu làm xong**, số nguyên từ 0 tới 30, cao hơn là tốt hơn (DESC).
- Mẫu, trang sổ và tốc độ không cộng vào điểm. Tiêu mẫu không làm mất sao.
- Đóng trang giữa chừng thì không gửi điểm, bàn vẫn được lưu.

| # | Yêu cầu | Sao | Dạy điều gì |
| --- | --- | --- | --- |
| 1 | Ghép một phân tử nước | 1 | Hoá trị |
| 2 | Cân bằng phản ứng đầu tiên | 1 | Hai bên bằng nhau |
| 3 | Chạm vào bình 10 lần | 1 | Cách có mẫu |
| 4 | Có 5 bình sắt và lưu huỳnh | 1 | Cách đặt bình |
| 5 | Cân bằng phản ứng tách nước | 2 | Hệ số khác 1 |
| 6 | Ghép đủ 5 chất khác nhau | 2 | Liên kết đôi, ba |
| 7 | Đưa một cốc acid về pH 7 | 3 | Trung hoà |
| 8 | Có 3 bình đồng gặp oxygen | 2 | Nguyên liệu từ bình khác |
| 9 | Giữ mọi bình đủ nguyên liệu 40 giây, tính cộng dồn | 3 | Tỉ lệ theo phương trình |
| 10 | Xếp 4 kim loại từ mạnh tới yếu | 3 | Dãy hoạt động |
| 11 | Có một bình dung dịch xanh lam | 2 | Oxide và acid |
| 12 | Yêu cầu riêng của góc phòng | 4 | |
| 13 | Cân bằng áo oxide của nhôm | 3 | Bội chung nhỏ nhất |
| 14 | Cân bằng phương trình quang hợp | 2 | Phương trình dài |

**Có công bằng không?** Đo bằng người chơi máy (`node tools/games/molecule-lab-sim.mjs`), có tính thời gian thao tác tay. **Người thật sẽ chậm hơn; chưa thử với người thật.**

| Trang sổ | Góc phòng | Sao | Thời gian để đủ sao |
| --- | --- | --- | --- |
| 0 (người mới) | Phòng học | 30/30 | 7,6 phút |
| 2 | Góc đá vôi | 30/30 | 10,8 phút |
| 6 | Góc đồng | 30/30 | 6,5 phút |
| 15 | Góc vườn | 30/30 | 10,8 phút |
| 200 | Phòng học | 30/30 | 7,7 phút |

Người mới đủ 30 sao ngay trong buổi đầu. **Đánh đổi:** trần 30 sao nên nhiều người sẽ hoà nhau ở hạng 1, như Chip Soi Giọt Nước Màu.

| Thứ | Loại | Ghi chú |
| --- | --- | --- |
| Sao | Đã kiếm | Thứ duy nhất lên bảng xếp hạng |
| Trang sổ, chất và phản ứng đã ghi | Đã kiếm | Giữ mãi trên máy, không tiêu được |
| Mẫu | Để tiêu | Loại tiền duy nhất. Hết buổi thì bắt đầu lại |

Không bán gì, không bỏ qua thời gian, không đếm ngược, không chấm đỏ, không nút "Nhận". Chip không hiện khi đang chơi.

**Khi vắng:** bình chạy nửa tốc độ, tối đa 8 giờ, không mất gì. Chuyển tab thì game dừng.

## 5. An toàn và chỗ đơn giản hoá

- Mọi phản ứng trừ quang hợp có một câu rủi ro riêng, rồi tới câu: "Hoá chất và lửa chỉ người lớn được dùng. Ở trường thì làm cùng thầy cô. Không làm ở nhà."
- Không có lượng cân, không có các bước làm. Không phản ứng nào **tạo** chất nổ hay khí độc. Không đốt khí. Có test chặn CO, Cl₂, SO₂, H₂S và vài chất khác.
- Khí độc chỉ được nhắc trong câu cảnh báo của lưu huỳnh.

**Đơn giản hoá, chờ tiến sĩ xác nhận:**

- Hoá trị vẽ thành số tay. Nhiều nguyên tố (N, S, Fe) có nhiều hoá trị; game chỉ nói về các phân tử trên bàn ghép.
- Muối, base, oxide kim loại vẽ thành cụm theo công thức. Thật ra chúng gồm các ion. Câu này hiện ngay dưới cân và trên thẻ kết quả.
- Màu và kích thước nguyên tử là quy ước. Khối lượng nguyên tử làm tròn như sách giáo khoa.
- Phản ứng lặp lại vài giây một lần. Ngoài đời, lớp oxide của nhôm hay vôi nung mất thời gian khác hẳn.
- Số mẫu, giá, tốc độ và ×3 của "tăng tốc" là luật chơi.
- Dưới kính, các chất được vẽ riêng lẻ, không vẽ nước xung quanh.

Không có nhãn "Đã kiểm chứng kiến thức". Phiên kiểm chứng (AI) đã đọc danh sách câu, kết quả ở tài liệu 81b; **chưa có tiến sĩ nào xác nhận**.

## 6. Kỹ thuật

- `core.js`: luật, không vẽ, chạy được trong Node. `stage.js`: năm cảnh trên một canvas. `text.js`: tên và câu kiến thức. `game.js`: nút, lưu, lượt chơi.
- Tải đầu 104 KB nén, kể cả font. Không gọi mạng ngoài.
- Đo bằng `tools/perf/own-game-weight.mjs` (làm chậm CPU 6 lần, không GPU): 47 khung hình/giây, 2% khung chậm. Phép đo chạy khi vừa vào game, **chưa đo trên điện thoại thật**.
- Máy yếu thì game tự giảm độ phân giải.
- Lưu ở `localStorage`, khoá `g9k_molecule_lab_v1`. Dữ liệu hỏng thì bắt đầu mới.
- Số lớn viết bằng chữ ở tiếng Việt ("2,16 nghìn tỷ", dưới 100 nghìn thì viết đủ "14.100"), và K, M, B, T ở tiếng Anh.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản dịch ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Migration `20270122140000_own_game_molecule_lab`: một dòng `GameCuration`. Áp lên Supabase sau khi chủ dự án duyệt.
- Test: `tests/player/molecule-lab.test.ts`, `tests/mobile/molecule-lab.test.mjs`, `tools/db-test/own_game_molecule_lab.test.sql`.

## 7. Cổng 2: giao diện

Ảnh ở [`docs/nghiep-vu/anh/molecule-lab/`](anh/molecule-lab/), hai cỡ, hai ngôn ngữ. Chụp lại bằng `node tools/games/molecule-lab-shots.mjs`.

**Chưa đặt được ảnh cạnh ảnh.** Mạng của phiên chặn `poki.com` và `crazygames.com`, nên **chưa kết luận được game đẹp bằng game top**. Người duyệt nên mở [Monkey Mart](https://poki.com/en/g/monkey-mart) và [Merge Miner](https://www.crazygames.com/game/merge-miner) bên cạnh ảnh của game này.

Tự nhận xét từ ảnh:

- **Được:** mỗi phản ứng có dụng cụ và màu riêng, nhận ra ngay. Nguyên tử bóng, chữ rõ. Cảnh đầu tiên chỉ có một việc để làm. Kệ bình nhỏ trên tường đầy dần theo tiến độ.
- **Còn yếu:** cảnh phòng giống nhau ở cả bốn góc. Không có nhân vật trên bàn chơi, vì Chip không được che bàn. Trong khung ngắn trên điện thoại, dụng cụ khá nhỏ. Phân tử glucose vẽ phẳng nên các nguyên tử H ở giữa chụm lại.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh, so với game top như mục 7.
2. Tiến sĩ hoá học đọc tài liệu 81b.
3. Thử với học sinh lớp 8 trong 5 phút đầu, trên một điện thoại tầm trung.
4. Áp migration sau khi gộp.
