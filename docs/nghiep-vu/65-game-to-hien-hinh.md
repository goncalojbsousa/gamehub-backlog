# 65. Hai game tô hiện hình: Chip Tô Rừng và Chip Tranh Ô Số

Lập ngày 21/12/2026. Nhánh `claude/forest-reveal-games`. Chủ dự án giao: "Nghiên cứu và làm 2 game từ thể loại này". Thể loại lấy từ một cuốn sách tô màu bán trên Amazon (ra mắt 21/12/2026): mỗi trang là một hình nhiều vùng chia bởi hoa văn, vùng nào có chấm thì tô, tô xong thì hình bóng một con vật hiện ra; trong sách giấu thêm trái tim để tìm.

**Bản quyền**: Game9K chỉ lấy **thể loại và cơ chế** (tô vùng có chấm để hiện hình, tìm vật giấu). Không dùng tên sách, tranh, bố cục, danh sách con vật hay câu chữ của sách; không nhắc tên sách trong game. Mọi hình bóng con vật do Game9K tự vẽ bằng hình cơ bản (elip, đường cong) trong `tools/games/animal-shapes.mjs`; hoa văn sinh bằng mã. Danh sách con vật được chọn khác sách (sách có cú, gấu trúc, ếch, cá voi, chim bói cá: Game9K không dùng các con này); riêng cáo là **Chip**, linh vật của Game9K, chủ dự án yêu cầu làm màn đầu.

| | Game A | Game B |
|---|---|---|
| Tên | **Chip Tô Rừng** | **Chip Tranh Ô Số** |
| id / địa chỉ | `g9k-forest-reveal` → `/play/g9k-forest-reveal` | `g9k-grid-reveal` → `/play/g9k-grid-reveal` |
| Tệp | `public/g/forest-reveal.html`, `forest-reveal.js`, `forest-reveal-core.js` | `public/g/grid-reveal.html`, `grid-reveal.js`, `grid-reveal-core.js` |
| Cơ chế | Chạm/kéo tô vùng có chấm, hình con vật hiện ra, rồi tìm 2 trái tim giấu trong hoa văn | Giải đố logic theo gợi ý số hàng/cột (thể loại nonogram), lời giải duy nhất, hiện ra con vật điểm ảnh |

## 1. Vì sao làm game này (cổng 1: đèn xanh)

### 1.1. Kho Game9K đã có gì cùng thể loại?

Đếm ngày 21/12/2026 trong `src/data/playcombo-games.json` (2.177 game của nhà phát hành), `src/data/selection.json` (324 game được chọn) và bảng `GameCuration` trên Supabase (chỉ chạy SELECT). Lọc theo tên game.

| Nhóm | Trong file kho | Trong `selection.json` | Ở kệ SHELF | Có điểm (`hasResultSdk`) | Ghi chú |
|---|---|---|---|---|---|
| Tô màu (coloring, paint) | 8 | 1 (`diamond-painting-by-number`) | 3 (`coloringgame`, `kidsglowpain`, `diamond-painting-by-number`) | 0 | Đều là tô tự do cho trẻ em hoặc tô theo số; **không có game tô hiện hình nào**. 1 game đã bị gỡ (REMOVED). |
| Nonogram | 5 (`nonogram`, `a-nonogram-a-day`, `picture-nonogram`, `nonogram-saga`, `daily-nonograms`) | 1 (`daily-nonograms`) | 1 | 0 | Đều tiếng Anh, không báo điểm. 4/5 còn ở kệ TRIAL. |
| Tìm đồ vật (hidden, find it) | 43 | 1 | 4 (`farmhiddenob`, `hidden-basketball`, `junglehidden`, `kidshiddenob`) | 0 | Nhiều nhất, nhưng đều là game tìm đồ trong ảnh chụp/tranh vẽ sẵn. |
| Tìm điểm khác | 7 | 2 | | 0 | |

Số liệu chơi của Game9K (`PlayEvent`: 640 sự kiện, 116 người, 16–21/12/2026, mẫu rất nhỏ): cả ba nhóm gần như chưa ai chơi (`diamond-painting-by-number` 1 người, 0 giây; `hidden-basketball` 1 người, 0 giây). Chỉ dùng làm tín hiệu yếu: game nhúng tiếng Anh, không điểm, ít được mở. Game tự làm có điểm, có tên tiếng Việt chiếm phần lớn lượt mở (tài liệu 63, §2), có thiên lệch vì luôn đứng đầu danh sách.

### 1.2. Số liệu ngành

- **[N1]** Brain & Puzzle chiếm 23,6% lượt chơi YouTube Playables, nhóm lớn nhất (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/)).
- **[N2] Tô màu theo số trên điện thoại**: Happy Color (X-FLOW) và Pixel Art (Easybrain) đều ở mức **100 triệu+ lượt cài** trên Google Play ([Google Play, Happy Color](https://play.google.com/store/apps/details?id=com.pixel.art.coloring.color.number); [Easybrain, mốc 100 triệu](https://easybrain.com/news/100-million-downloads); tracker [AppGoblin](https://appgoblin.info/apps/com.pixel.art.coloring.color.number/keywords) ước tính Happy Color khoảng 306 triệu). Đây là cùng nhu cầu "tô thư giãn, nhìn hình hiện ra".
- **[N3] Sách tô màu cho người lớn**: ở Mỹ năm 2015 bán khoảng 12 triệu cuốn, tăng từ khoảng 1 triệu năm trước đó (Nielsen BookScan, qua [Publishers Weekly](https://publishersweekly.com/pw/print/20150518/66663-coloring-books-grow-up.html) và [Nielsen](https://www.nielsen.com/insights/2016/childs-play-millennial-women-drive-sales-of-adult-coloring-books/)); 71% người tô là nữ. Cơn sốt đã hạ nhưng vẫn cao hơn trước 2015 ([Book Riot](https://bookriot.com/adult-coloring-books-trend/)).
- **[N4] Nonogram**: Nonogram.com (Easybrain) khoảng 64,7 triệu lượt cài trên Google Play (tracker [AppGoblin](https://appgoblin.info/apps/com.easybrain.nonogram), ước tính bên thứ ba); Easybrain xếp Nonogram.com cạnh Sudoku.com trong nhóm game kéo lượt tải chính của hãng ([Easybrain](https://easybrain.com/news/easybrain-reaches-new-heights-with-2-000-000-000-downloads)).
- **[N5] Tìm đồ vật**: June's Journey (Wooga) vượt 1 tỉ USD doanh thu, đứng đầu nhánh hidden object từ 2019 ([GamesBeat](https://gamesbeat.com/woogas-junes-journey-hidden-object-game-surpasses-1b-in-revenue/), [PocketGamer.biz](https://www.pocketgamer.biz/junes-journeys-1billion-revenue-makes-german-gaming-history)). Người chơi chủ yếu là nữ lớn tuổi ([Naavik](https://naavik.co/deep-dives/junes-journey-hidden-object-game/)).
- **[N6] Cổng game web**: Poki có trang "Color Games" (tô màu, tranh điểm ảnh, xếp màu) ([poki.com/en/color](https://poki.com/en/color)); CrazyGames có tag "Coloring" ([crazygames.com/t/coloring](https://www.crazygames.com/t/coloring)). Không có số lượt chơi công khai.
- **[N7]** Game bứt phá 2025 của Poki đều đơn giản, hợp điện thoại ([Mobidictum](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/)); casual tăng phiên mạnh nhất ở Việt Nam (+46%) ([PPC Land, dữ liệu Adjust](https://ppc.land/vietnams-app-market-hits-2-88b-downloads-what-the-data-really-shows/)).

Lưu ý: số [N2], [N4] một phần là ước tính của tracker; số Google Play là mốc làm tròn ("100M+"). Chưa có số liệu tìm kiếm `/search` của Game9K (chưa ghi sự kiện tìm kiếm, xem tài liệu 63).

### 1.3. Game A: Chip Tô Rừng (tô vùng có chấm để hiện hình)

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 75 | Tô thư giãn có app trên 100 triệu lượt cài [N2], sách tô màu người lớn bán hàng chục triệu cuốn [N3], tìm đồ vật là nhánh tỉ đô [N5]; Poki/CrazyGames có trang riêng [N6]. Trừ điểm vì cơ chế "tô chấm hiện hình" cụ thể chưa có số đo riêng, và chưa có số liệu Game9K. |
| Khoảng trống kho | 85 | Kho có 8 game tô màu (tô tự do cho trẻ em), **0 game tô hiện hình**, 0 game tô màu có điểm, 0 có tiếng Việt (§1.1). Nhóm người chơi thư giãn (nữ, lớn tuổi [N3], [N5]) chưa có game tự làm nào phục vụ. |
| Điểm tự nhiên | 70 | Điểm theo tốc độ và độ chính xác dễ hiểu; tranh của ngày giống nhau cho mọi người nên Thách bạn công bằng. Trừ điểm vì thể loại vốn là thư giãn, đua giờ chỉ là lớp phụ. |
| Làm đẹp được | 70 | Vùng tô tính tự động từ hoa văn sinh bằng mã và hình bóng tự vẽ; canvas 2D nhẹ. Rủi ro lớn nhất là hình bóng con vật tự vẽ phải dễ nhận ra: hình nào xấu thì bỏ (§3). |
| **G** | **76** | **Đạt (≥ 70).** 0,40·75 + 0,25·85 + 0,20·70 + 0,15·70 = 30 + 21,25 + 14 + 10,5 = 75,75. |

### 1.4. Game B: Chip Tranh Ô Số (giải đố logic hiện hình điểm ảnh)

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 75 | Brain & Puzzle là nhóm lớn nhất [N1]; nonogram có app khoảng 65 triệu lượt cài [N4]; một phiên 2–6 phút, hợp điện thoại [N7]. Trừ điểm vì là nhánh ngách hơn tô màu, chưa có số liệu Game9K. |
| Khoảng trống kho | 70 | Kho có 5 game nonogram, chỉ 1 ở kệ SHELF, **0 có điểm, 0 có tiếng Việt** (§1.1). Không bản nào có màn được kiểm lời giải duy nhất công khai. |
| Điểm tự nhiên | 90 | Mỗi màn có một lời giải duy nhất (bộ giải trong test kiểm), nên thời gian giải là thước đo công bằng; tranh của ngày cho Thách bạn. |
| Làm đẹp được | 80 | Luật nhỏ, lưới 2D; tranh điểm ảnh lấy từ chính các hình bóng của Game A rồi lọc bằng bộ giải; hình vector hiện ra khi giải xong. |
| **G** | **78** | **Đạt (≥ 70).** 0,40·75 + 0,25·70 + 0,20·90 + 0,15·80 = 30 + 17,5 + 18 + 12 = 77,5. |

Yêu cầu của chủ dự án không cộng vào điểm. Cổng 5 sẽ so Chip Tô Rừng với 8 game tô màu nhúng, Chip Tranh Ô Số với 5 game nonogram nhúng: dưới phân vị 40 sau 21 ngày và một lần sửa thì gỡ; vượt hẳn thì cân nhắc cất bớt bản nhúng yếu.

## 2. Game A: Chip Tô Rừng

### 2.1. Cách chơi

- Trang tranh khổ dọc 100×125 (như trang sách) chia thành nhiều vùng bởi hoa văn. Vùng nằm trong con vật có **chấm cam**.
- **Chạm** vào vùng có chấm để tô (màu loang ra từ chỗ chạm, chấm loé sáng). **Kéo** ngón tay để tô liền nhiều vùng; kéo chỉ tô vùng có chấm.
- **Chạm nhầm vùng không chấm** là một lỗi: vùng nháy đỏ, khung tranh rung nhẹ, **cộng 5 giây**. Chạm lại vùng đã tô để bỏ tô (kéo bắt đầu từ vùng đã tô thì là kéo để xoá).
- Tô đủ mọi chấm: con vật hiện ra (hoa văn bên ngoài mờ đi, hình bóng nảy nhẹ và sáng viền, pháo giấy, tên con vật). Mảnh rất nhỏ của con vật (nhỏ hơn 200 điểm lưới hoặc mỏng hơn 2,6 điểm) không có chấm, tự tô khi hiện hình.
- Tiếp theo là màn **tìm 2 trái tim** giấu trong hoa văn (vẽ cùng nét). Chạm trúng: tim tô đỏ, +50. Sau 18 giây có vòng gợi ý mờ gần một tim. Có nút "Bỏ qua tim".
- 28 tranh: **trang tập** (cá nhỏ, 2 chấm) rồi 5 chương **Rừng** (mở đầu bằng **Cáo Chip**), **Đồng cỏ**, **Sông**, **Núi**, **Biển**, mỗi chương 5–6 tranh, mỗi tranh 11–30 chấm. Mỗi chương một màu mực và hoa văn riêng: rừng bạch dương và lá; đồi, hoa, cỏ; sóng, gợn nước, cỏ nến; núi răng cưa, thông, mây; sóng, bọt, rong. Thêm vài "bụi" cong cùng nét để con vật không lộ ngay.
- Giải tranh k thì mở tới tranh k+3. **Tranh của ngày**: con vật và hoa văn chọn bằng hạt giống là ngày (`YYYY-MM-DD`), giống nhau cho mọi người, nên Thách bạn công bằng.
- Tiến độ (điểm cao nhất, sao, số tim mỗi tranh; 7 ngày gần nhất của tranh ngày) lưu trên máy trong cookie `g9k_forest` (đường dẫn `/g/`), không gửi đi đâu.

### 2.2. Điểm (cổng 4)

**Điểm CAO HƠN LÀ TỐT HƠN** (`scoreOrder = DESC`), số nguyên (`ForestCore.score`):

`điểm = 10 × số chấm + max(0, làm tròn(4 × (chuẩn − (giây tô + 5 × lỗi)))) + 50 × số tim`, với `chuẩn = 2 × số chấm + 10` giây.

Tranh lớn cho nhiều điểm hơn, nên kỷ lục chung của game thưởng cho người đi xa. Sao: 1 sao khi xong tranh, thêm 1 khi tô kịp chuẩn (tính cả lỗi), thêm 1 khi tìm đủ 2 tim. Brief cho phép chọn điểm là thời gian hoặc điểm số; chọn điểm số vì game có 28 tranh to nhỏ khác nhau: một kỷ lục thời gian chung sẽ chỉ thưởng tranh nhỏ nhất.

Mỗi tranh là một lượt: `round_start` ở lần chạm đầu tiên, `round_end(điểm)` **đúng một lần** khi tìm xong tim hoặc bấm bỏ qua. Rời tranh giữa chừng (chọn tranh khác): `round_end()` không điểm. Đồng hồ (`Clock` của `shell.js`) chỉ đếm khi tab đang mở.

### 2.3. Cách làm hình (không vẽ tay từng vùng)

- `public/g/animal-shapes.js`: 28 hình bóng con vật Game9K tự vẽ bằng hình cơ bản (elip, đường cong Catmull-Rom, đa giác, nét dày), có "lỗ" cho mắt. Dùng chung cho cả hai game. **Không lấy hình từ bộ icon nào**, nên không có giấy phép ngoài.
- `public/g/forest-reveal-core.js` (`ForestCore.build`): sinh hoa văn theo chương bằng hạt giống, rồi **raster hoá bằng JavaScript thuần trên lưới cố định 500×625** (không dùng canvas): vẽ nét, tô hình bóng bằng quét dòng, viền hình bóng là dải ngay ngoài vùng tô, tách vùng bằng loang 4 hướng, đặt chấm ở điểm xa nét nhất (khoảng cách chamfer). Nhờ vậy mọi máy và test Node thấy **cùng một tập vùng và chấm**.
- Màn hình (`forest-reveal.js`): nét vẽ lại bằng vector theo `devicePixelRatio` (tối đa 3); lớp tô là ảnh 500×625 phóng lên, tô thêm cả phần nét quanh vùng đã tô để hai vùng tô kề nhau liền mạch, không lộ vệt sáng.

### 2.4. Hình đã kiểm (cổng 2)

Đã xem cả 28 tranh ở dạng đã hiện hình (ảnh tổng hợp khi làm). Vẽ lại hai con khó nhận: **sói** (bản đầu giống kangaroo, nay đứng nghiêng, tai nhọn, đuôi xù) và **báo tuyết** (đuôi dài cong). Các hình còn lại nhận ra ngay. Danh sách con vật cố ý khác sách gốc.

## 3. Game B: Chip Tranh Ô Số

### 3.1. Cách chơi

- Lưới vuông; số cạnh mỗi hàng và trên mỗi cột là **độ dài các đoạn ô tô liền nhau, theo thứ tự**. Giải xong, một con vật điểm ảnh hiện ra, kèm hình bóng vector cùng con ở màn kết quả.
- Hai chế độ: **Tô** và **Gạch ✕** (nút ở thanh dưới; chuột phải luôn là gạch). **Kéo** để làm cả đoạn; kéo giữ theo hàng hoặc cột đã bắt đầu, vuốt nhanh không bỏ sót ô.
- Tô nhầm ô phải để trống: ô nháy đỏ, thành ✕, **cộng 10 giây**, kéo dừng lại. Hàng/cột xong thì số mờ đi và ô còn lại tự gạch nhạt.
- **Gợi ý** (💡, phím H): sửa một dấu ✕ đặt sai nếu có, nếu không thì tô hoặc gạch một ô mà suy luận theo hàng/cột cho ra từ những gì đã đúng trên bàn; **cộng 15 giây**. Không giới hạn, không đổi bằng gì.
- Bàn phím: mũi tên di chuyển, Space/Enter tô, X gạch, Shift + mũi tên tô liên tiếp.
- 36 màn trong 4 chặng: **Làm quen** (2 màn 5×5 vẽ tay: cá, mèo; 2 màn 8×8), **Dễ 10×10** (12), **Vừa 12×12** (10), **Khó 15×15** (10). Giải màn k thì mở tới k+3. **Tranh của ngày** chọn trong các màn từ 10×10 bằng hạt giống là ngày. Tiến độ trong cookie `g9k_grid`.

### 3.2. Lời giải duy nhất (kiểm bằng bộ giải)

- `tools/games/grid-reveal-levels.mjs` biến mỗi hình bóng thành ô (ô tô khi ≥ 50% nằm trong con vật; chân, tai, sừng mảnh chỉ cần ≥ 24% để không biến mất; ô có mắt để trống), thử 3 tỉ lệ × 3 ngưỡng × 10 vị trí lệch, và **chỉ giữ biến thể mà suy luận theo hàng/cột giải hết** (nên lời giải duy nhất, không cần đoán); trong các biến thể đạt, chọn bản giống hình gốc nhất. Cá heo 10×10, cò 10×10 và cá ngựa 15×15 không có biến thể nào đạt nên bị bỏ.
- `GridCore.solve` (trong game và test): bộ giải dòng (liệt kê mọi cách xếp hợp lệ có ghi nhớ) lặp tới khi đứng yên, rồi quay lui đếm tới 2 lời giải.
- Test `tests/player/grid-reveal.test.ts` giải lại cả 36 màn: đúng 1 lời giải, giải được bằng suy luận, ra đúng tranh; thêm **một bộ đếm độc lập** (quay lui theo hàng, không dùng suy luận dòng) xác nhận lại cho mọi màn đến 10×10.

### 3.3. Điểm

**Điểm CAO HƠN LÀ TỐT HƠN** (`scoreOrder = DESC`): `điểm = 2 × số ô + max(0, làm tròn(3 × (chuẩn − (giây + 10 × lỗi))))`, `chuẩn = 0,9 × số ô` giây; giây đã gồm phạt gợi ý. Sao: xong; kịp chuẩn; không sai ô nào. Lượt: `round_start` ở nước đầu, `round_end(điểm)` một lần khi xong tranh, `round_end()` không điểm khi rời giữa chừng. Brief nói "điểm theo thời gian": điểm vẫn tính từ thời gian, nhưng đổi thành số để màn 15×15 đáng điểm hơn màn 5×5.

## 4. Giao diện, so với game top (cổng 2)

Bảng màu: Game A nền kem `#f7efdb`, mực theo chương (xanh rừng `#1f4d3a`, ô liu `#3f5a1e`, xanh sông `#18556a`, chàm núi `#34406b`, xanh biển `#173f66`), cam `#ee9a2f` cho chấm, đỏ `#e0584b` cho tim. Game B nền kem `#f6f0e1`, mực theo chặng (`#2f6b4f`, `#1d5a6a`, `#3b4a86`, `#1b3c63`), cam `#f0a030`. Giấy có hạt mịn, thẻ bo tròn có bóng, tiếng WebAudio của `fx.js` có nút tắt (nhớ lựa chọn). Chip ở bìa và màn kết quả.

Ảnh chụp (Playwright, chơi tự động hết một tranh, tiếng Việt):

| | Màn đầu | Đang chơi | Hình đã hiện | Kết quả | Chọn tranh |
|---|---|---|---|---|---|
| A, 390×844 | [ảnh](../screenshots/forest-reveal/phone-1-start.webp) | [ảnh](../screenshots/forest-reveal/phone-2-playing.webp) | [ảnh](../screenshots/forest-reveal/phone-3-reveal.webp) | [ảnh](../screenshots/forest-reveal/phone-4-result.webp) | [ảnh](../screenshots/forest-reveal/phone-5-picker.webp) |
| A, 1440×900 | [ảnh](../screenshots/forest-reveal/desktop-1-start.webp) | [ảnh](../screenshots/forest-reveal/desktop-2-playing.webp) | [ảnh](../screenshots/forest-reveal/desktop-3-reveal.webp) | [ảnh](../screenshots/forest-reveal/desktop-4-result.webp) | [ảnh](../screenshots/forest-reveal/desktop-5-picker.webp) |
| B, 390×844 | [ảnh](../screenshots/grid-reveal/phone-1-start.webp) | [ảnh](../screenshots/grid-reveal/phone-2-playing.webp) | [ảnh](../screenshots/grid-reveal/phone-3-reveal.webp) | [ảnh](../screenshots/grid-reveal/phone-4-result.webp) | [ảnh](../screenshots/grid-reveal/phone-5-picker.webp) |
| B, 1440×900 | [ảnh](../screenshots/grid-reveal/desktop-1-start.webp) | [ảnh](../screenshots/grid-reveal/desktop-2-playing.webp) | [ảnh](../screenshots/grid-reveal/desktop-3-reveal.webp) | [ảnh](../screenshots/grid-reveal/desktop-4-result.webp) | [ảnh](../screenshots/grid-reveal/desktop-5-picker.webp) |

So theo trang và mô tả của game top cùng thể loại trên cổng web (mục [N6]; môi trường này không chơi được game ngoài, chỉ so theo trang giới thiệu và kinh nghiệm thể loại):

| | Game tô màu top (tô theo số, tranh điểm ảnh) | Chip Tô Rừng |
|---|---|---|
| Hình | Tranh màu chi tiết, nhiều bảng màu | Một màu mực trên giấy kem kiểu sách tô; hình bóng sạch, nảy và sáng viền khi hiện; hoa văn theo chương. Kém hơn về độ chi tiết và số màu |
| Mục tiêu | Tô hết theo số, không có điểm | Tô + đoán con vật + tìm tim; có điểm, sao, tranh của ngày, Thách bạn |
| Quảng cáo, mở khoá trả tiền | Thường có | Không |

| | Game nonogram top | Chip Tranh Ô Số |
|---|---|---|
| Luật, điều khiển | Tô/gạch, kéo, có mạng hoặc kiểm lỗi | Như vậy, có kiểm lỗi tức thì (+10 giây thay vì mất mạng), tự gạch khi xong hàng, gợi ý miễn phí có phạt giờ |
| Màn | Hàng nghìn màn, nhiều màu | 36 màn một màu, **mỗi màn được kiểm lời giải duy nhất và giải được không cần đoán** |
| Hình hiện ra | Tranh điểm ảnh | Tranh điểm ảnh + hình bóng vector cùng con ở màn kết quả |

## 5. Kỹ thuật (cổng 4)

- Tải đầu (trang, `shell.css`, `g9k.js`, `shell.js`, `fx.js`, `animal-shapes.js`, lõi, giao diện): **A 120 kB, 38 kB gzip**; **B 105 kB, 34 kB gzip**; `chip-kit.js` (35 kB) tải sau khung hình đầu. Không có ảnh, font hay âm thanh tải về. Mục tiêu < 1 MB: đạt, test giữ dưới 150 kB / 50 kB gzip.
- Dựng một tranh A (hoa văn, raster, tách vùng, khoảng cách) mất khoảng 15–30 ms trên máy chạy thử.
- Không gọi mạng ra ngoài: test chặn `http(s)://`, `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `import(` trong các tệp game.
- Tạm dừng khi chuyển tab: vòng vẽ không xin khung mới khi `document.hidden`, đồng hồ `Clock` không đếm khi ẩn, `fx.js` tạm dừng âm thanh.
- Nút ≥ 44 px (thanh dưới 52 px, thẻ chọn tranh ≥ 64 px, dải tranh 46 px), chữ ≥ 14 px (số gợi ý Game B tối thiểu 14 px; nhãn phụ dưới số liệu 12 px như các game tự làm khác), `touch-action: none` trên bàn.
- Tệp: `public/g/forest-reveal.{html,js}`, `forest-reveal-core.js`, `grid-reveal.{html,js}`, `grid-reveal-core.js`, `animal-shapes.js`; bìa `public/g/covers/{forest,grid}-reveal{.png,.webp,-320.webp}` sinh bằng `node tools/images/reveal-covers.mjs`; màn B sinh bằng `node tools/games/grid-reveal-levels.mjs`.
- Tên game ở 12 ngôn ngữ (`owngame.<id>.title`, `tools/i18n/batches/reveal-games.json`), như các game tự làm khác.
- Migration `prisma/migrations/20270122100000_own_games_reveal/` (một migration cho cả hai game: SHELF, ALL, `hasResultSdk`, DESC), test `tools/db-test/own_games_reveal.test.sql`. **Chưa áp lên Supabase, chờ chủ dự án duyệt.**
- Test: `tests/player/forest-reveal.test.ts`, `tests/player/grid-reveal.test.ts`; `tests/mobile/reveal-games.test.mjs` (390×844 cảm ứng và 1440×900: không cuộn ngang, mọi nút ≥ 44 px, chơi hết một tranh mỗi game, đúng một `round_start` và một `round_end` có điểm, không lỗi trang; chạy khi `next start -p 3005` đang chạy).

## 6. Chưa đạt, việc sau

- **Chữ trong game mới có tiếng Việt và tiếng Anh** (`T()` của `shell.js`); tên game đã đủ 12 ngôn ngữ. Chip Taxi có bảng chữ 12 ngôn ngữ; làm tương tự cho hai game này ở đợt sau.
- Game A: hình bóng một màu, kém game tô màu top về số màu và độ chi tiết. Viền con vật vẫn đoán được trước khi tô xong ở vài tranh (đã thêm "bụi" cùng nét để che bớt).
- Game B: chỉ 36 màn một màu; một số tranh 10×10 có hàng trống ở mép (dễ hơn). Trên điện thoại cầm dọc còn khoảng trống trên/dưới bàn vì bàn vuông.
- Raster của Game A dùng `Math.sin/cos`; trình duyệt khác nhau có thể lệch ở chữ số cuối, hiếm khi làm một vùng mảnh tách/gộp khác đi (không ảnh hưởng luật, chỉ có thể lệch một chấm giữa hai máy).
- Chỉ chạy `tests/mobile/reveal-games.test.mjs` (4/4 đạt trên bản build), chưa chạy cả bộ `test:mobile`; chỉ thử Chromium, chưa thử WebKit (Safari iPhone).
