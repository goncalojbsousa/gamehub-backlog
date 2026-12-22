# 67. Xưởng tô của Chip (tô vật liệu 3D): chấm cổng 1, chưa làm

Lập ngày 22/12/2026. Nhánh `claude/material-workshop`. Người làm: phiên tự động (chủ dự án vắng mặt).

Chủ dự án duyệt ý tưởng một game thể loại **"tô vật liệu 3D"**, tên tạm "Xưởng tô của Chip":

- Người chơi chọn quả cầu chất liệu (gỗ, đá, lá, vải, kim loại, nước, cỏ, tuyết...) rồi chạm để phủ lên từng phần của một mô hình 3D dễ thương.
- Có hai chế độ: **Tự do sáng tạo** (không điểm, có nút chụp ảnh) và **Làm giống mẫu** (chấm điểm, dùng cho thử thách ngày).

Brief yêu cầu chấm cổng 1 (skill `game9k-own-game-quality`) trước khi viết mã, và dừng lại nếu **G < 70**.

**Kết luận: G = 65. Chưa đạt, nên chưa viết game.** Nhánh này chỉ có tài liệu. Hướng thay thế ở §4, điều kiện mở lại ở §5.

## 1. Vì sao làm game này (cổng 1: đèn xanh)

### 1.1. Kho Game9K đã có gì cùng loại?

Đếm ngày 22/12/2026, lọc theo tên game rồi đọc lại tay từng tên:

- `src/data/playcombo-games.json`: 2.177 game của nhà phát hành.
- `src/data/selection.json`: 324 game được chọn.
- Bảng `GameCuration` trên Supabase `dqvyocmurgutmcksexts`: chỉ chạy SELECT.

| Nhóm | Trong file kho | Trong `selection.json` | Ở kệ SHELF | Có điểm (`hasResultSdk`) | Ghi chú |
|---|---|---|---|---|---|
| Tô màu 2D (tô tự do, tô theo số) | 10 (`coloringgame`, `kidsglowpain`, `polly-painter`, `coloring-books`, `cute-animals-coloring…`, `kids-coloring-book-vip`, `game-coloring-kids`, `color-fun-for-kids`, `coloring-book-games-for-kids`, `diamond-painting-by-number`) | 1 | 2 (`coloringgame`, `diamond-painting-by-number`) | 0 | Đều là tô tự do cho trẻ em; 1 game đã bị gỡ (REMOVED). Chưa tính game tự làm **Chip Tô Rừng** (PR #273, chưa gộp). |
| **Tô 3D / tô vật liệu** | **0** | 0 | 0 | 0 | Chỉ có game xếp màu mang chữ "3D" (`rope-color-sort-3d`), không phải tô. |
| Trang trí / makeover | 2 (`home-makeover-fix-asmr-clean`, `house-design-match-3`) | 0 | 0 | 0 | Đều ở kệ TRIAL. |
| Thiết kế / xây nhà | 2 (`kids-build-house`, `room-sort-floor-plan`) | 0 | 0 | 0 | Đều ở kệ TRIAL. |
| Sáng tạo (tạo nhân vật, thủ công, thay đồ) | khoảng 12 (`cute-little-dragon-creator`, `poly-art`, `princess-nail-art`, `cake-maker-kids-cooking`, `anime-couple-dress-up`, `superstar-family-dress-up-game`...) | 4 | 6 | 0 | |
| Nhãn kỹ năng `CREATIVITY` (chính hoặc phụ) trong `GameCuration` | | | 49 (TRIAL 62, REMOVED 3) | **1** (`g9k-forest-reveal`) | Nhóm có điểm ít nhất trong kho. |

**Số liệu chơi của Game9K** (`PlayEvent`, 16–22/12/2026, mẫu rất nhỏ):

| Nhóm | Sự kiện | Người chơi | Số game | Thời gian TB/sự kiện có thời lượng |
|---|---|---|---|---|
| Game có nhãn `CREATIVITY` (nhúng) | 13 | 7 | 7 | **3,1 giây** |
| Game nhúng khác | 243 | 59 | 84 | 26,4 giây |
| Game tự làm `g9k-*` | 388 | 76 | 15 | 19,8 giây |

Trong các game ở bảng §1.1, chỉ 3 game có lượt mở: `anime-couple-dress-up` (2 người, 11 giây cộng dồn), `poly-art` (1 người, 10 giây), `diamond-painting-by-number` (1 người, 1 giây). Chip Tô Rừng chưa lên production nên chưa có số.

Đọc số này thế nào:

- Đây là tín hiệu yếu: mẫu nhỏ, game nhúng tiếng Anh, không có điểm.
- Nhưng đây là **tín hiệu duy nhất của chính Game9K**, và nó nghiêng về phía **không**. Nhóm sáng tạo/tô màu được mở ít nhất và bị bỏ nhanh nhất.
- Chưa có số liệu từ khoá tìm kiếm `/search` (xem tài liệu 63).

### 1.2. Số liệu ngành

- **[M1] Tô màu 3D theo số là nhánh ngách.**
  - App lớn nhất tìm được: Voxly: 3D Color by Number (byss mobile), mốc **10 triệu+ lượt cài** trên Google Play ([Google Play](https://play.google.com/store/apps/details?id=mobi.byss.voxelator)).
  - Các app 3D khác nhỏ hơn hẳn: "Color by Number – 3D Pixel Art" cùng hãng có 500 nghìn+ lượt cài ([Google Play](https://play.google.com/store/apps/details?id=mobi.byss.threedcolorbynumber)); "Color 3D Color by Number" có 10 nghìn+ ([Google Play](https://play.google.com/store/apps/details?id=com.gorealgames.color3dpixelart)).
  - So với tô màu 2D: Happy Color và Pixel Art (Easybrain) đều ở mốc 100 triệu+ (tài liệu 65, [N2]). Nhánh 3D nhỏ hơn khoảng **10 lần**.
  - Không tìm được số liệu nào cho đúng cơ chế "phủ chất liệu" (gỗ, đá, nước) lên mô hình.
- **[M2] Trang trí / makeover rất lớn, nhưng tiền nằm ở vòng ghép 3 chứ không ở thao tác trang trí.**
  - Theo AppMagic, 4 game lớn nhất nhóm casual năm 2024 vẫn là Royal Match, Gardenscapes, Homescapes và Project Makeover ([GameDev Reports, AppMagic](https://gamedevreports.substack.com/p/appmagic-casual-games-tier-1-west)). Ba trong bốn game có lớp trang trí nhà hoặc vườn, nhưng vòng chơi chính là ghép 3.
  - Playtika mua Reworks, hãng làm game thiết kế nhà Redecor, với giá tối đa 600 triệu USD ([Playtika](https://playtika.com/pr-news/playtika-enters-design-entertainment-market-through-acquisition-of-reworks,-maker-of-redecor)). Sau đó MAU của Redecor giảm 46% từ tháng 7 đến tháng 10/2022 ([Naavik](https://naavik.co/deep-dives/redecor-playtika-reverse-midas-touch/); [Mobilegamer.biz](https://mobilegamer.biz/how-playtika-fumbled-its-600m-acquisition-of-redecor/)).
  - Theo báo cáo InvestGame, các game trang trí mới ra năm 2023 (Home Design Makeover, Decor Match) không vào được nhóm đầu năm 2024 ([InvestGame](https://investgame.net/wp-content/uploads/2025/02/Pdf-Casual.pdf)).
- **[M3] Sáng tạo tự do cho trẻ em có nhu cầu thật.**
  - Toca Boca World là game trẻ em được tải nhiều nhất ở Mỹ năm 2023, khoảng 8 triệu lượt (AppMagic qua [Statista](https://statista.com/statistics/1339232/most-popular-us-gaming-apps-children)).
  - Đây là nhánh "chơi tự do, không điểm". Nó hợp với chế độ Tự do sáng tạo, nhưng không hợp với điểm, kỷ lục hay Thách bạn.
- **[M4] Cổng game web.**
  - Poki có nhóm "Decoration Games" trong trang Cozy Games, ví dụ Decor Life của SayGames ([poki.com/en/cozy](https://poki.com/en/cozy), [Decor Life](https://poki.com/en/g/decor-life)). Poki cũng có trang Color Games ([poki.com/en/color](https://poki.com/en/color)).
  - Không có số lượt chơi công khai. Không tìm thấy game tô vật liệu 3D nổi bật trên Poki.
- **[M5] Nền chung** (đã kiểm trong skill): thể loại là tiêu chí số 1 khi chọn game ([GamesBeat](https://gamesbeat.com/gamerefinery-facebook-heres-why-gamers-will-pick-up-a-new-game)). Trên YouTube Playables, Simulation chiếm 22,3% lượt chơi (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/)).

Lưu ý về nguồn:

- Số Google Play là mốc làm tròn ("10M+").
- Số của Statista, AppMagic và Naavik là ước tính của bên thứ ba.
- Mạng của phiên bị chặn tới Poki/CrazyGames, nên không đếm được số game trong từng trang.

### 1.3. Chấm điểm

| Mục | Trọng số | Điểm | Lý do |
|---|---|---|---|
| Nhu cầu | 0,40 | **62** | Trang trí/makeover là thị trường lớn [M2] và sáng tạo tự do có nhu cầu [M3]. Nhưng nhánh gần nhất với ý tưởng là tô màu 3D, và app lớn nhất chỉ ở mốc 10 triệu+ [M1], nhỏ hơn tô 2D khoảng 10 lần. Phần lớn tiền của makeover nằm ở vòng ghép 3, không ở thao tác phủ chất liệu. Số liệu của chính Game9K nghiêng về phía không: nhóm sáng tạo có 7 người, trung bình 3,1 giây (§1.1). |
| Khoảng trống kho | 0,25 | **75** | Kho có **0 game tô 3D**, 0 game trang trí ở kệ SHELF, 0 game sáng tạo có điểm. Đây là ô trống thật. Trừ điểm vì Chip Tô Rừng (PR #273) sắp chiếm ô "tô thư giãn, tiếng Việt, có điểm" và chưa qua cổng 5. Làm thêm một game tô ngay sau đó thì hai game tự làm cùng nhóm sẽ chia nhau cùng một nhóm người chơi trước khi có dữ liệu. |
| Có điểm / kỷ lục / Thách bạn tự nhiên | 0,20 | **60** | Sức hút cốt lõi của thể loại là **Tự do sáng tạo, không điểm** [M3]. Chế độ "Làm giống mẫu" chấm được (số phần đúng + thời gian), nhưng đó là một câu đố ghép đúng-sai khá mỏng: người chơi chỉ so màu với thẻ mẫu. Kỷ lục dễ dồn về "chạm nhanh nhất", và không có chiều sâu như Chip Taxi hay Chip Tranh Ô Số. |
| Làm được đẹp trong một đợt | 0,15 | **65** | three r128 đã có sẵn (Chip Taxi dựng mô hình bằng hình khối). Nhưng phải làm cùng lúc 12+ mô hình dễ thương chỉ bằng hình khối, 8+ vân chất liệu bằng code đẹp ngang game top, hoạt hình phủ vân loang và 60 fps trên điện thoại tầm trung. Đây là khối việc nghệ thuật lớn nhất trong các game tự làm. Bộ vân chung (`claude/procedural-textures`) chưa gộp nên phải tự làm bản riêng rồi sau này thay, tức là làm hai lần. |
| **G** | | **65** | 0,40·62 + 0,25·75 + 0,20·60 + 0,15·65 = 24,8 + 18,75 + 12 + 9,75 = **65,3 ≈ 65. Chưa đạt (< 70).** |

Kiểm độ nhạy: muốn G ≥ 70 thì phải nâng Nhu cầu lên khoảng 74 (với các mục khác giữ nguyên), hoặc nâng đồng thời Nhu cầu lên 70 và Điểm tự nhiên lên 70. Với số liệu hiện có, không mục nào nâng được như vậy một cách trung thực. Như tài liệu 65, việc chủ dự án đã duyệt ý tưởng không được cộng vào điểm.

## 2. Quyết định

**Chủ dự án chọn hướng A (22/12/2026): làm chương "Phủ chất liệu" trong Chip Tô Rừng, không làm game 3D riêng.**

- Làm chương này khi đủ hai điều kiện: PR #273 (Chip Tô Rừng) đã gộp, và bộ vân chung `claude/procedural-textures` đã được duyệt và gộp. Không chờ 21 ngày của cổng 5: đây là thêm một chương cho game sẵn có, không thêm game mới lên kệ.
- Số liệu của chương (tỉ lệ chọn chương chất liệu, thời gian chơi) là tín hiệu 2 ở §5 để chấm lại game 3D riêng.

Phần dưới đây là ghi chép lúc chấm cổng 1, trước khi chủ dự án chọn.

### Ghi chép lúc chấm

- **Không viết game.** Không thêm vào `own-games.ts`, không có migration `GameCuration`, không có bìa và ảnh chụp.
- Không đụng Supabase ngoài các câu SELECT ở §1.1.
- Nhánh `claude/material-workshop` chỉ có tài liệu này. PR vào `main` để chủ dự án đọc. **Không tự gộp.**

Nếu chủ dự án vẫn muốn làm (đó là quyền của chủ dự án), xem §5 để biết phần việc đã được phân rã sẵn.

## 3. Rủi ro đã thấy (dù có làm)

- **Hai game tô tự làm liền nhau.** Chip Tô Rừng chưa ra mắt. Cổng 5 cần 7–21 ngày dữ liệu mới biết nhóm "tô" có giữ được người chơi Game9K không.
- **Chế độ tự do không có điểm.** Game9K xếp hạng, đề xuất và Thách bạn đều dựa trên `round_end` có điểm. Chế độ chính của thể loại sẽ không đi vào các vòng đó.
- **Ngân sách tải và khung hình.** Vân bằng code trên canvas, mỗi phần mô hình một texture, cộng hạt lấp lánh: trên máy yếu phải hạ cỡ vân. Mỗi mô hình 4–8 phần, 12 mô hình, tức khoảng 70 lưới cần dựng tay cho dễ thương.
- **Câu kiến thức.** 8 chất liệu × 1 câu đúng khoa học thì làm được. Nhưng nếu người chơi chỉ thấy câu khi chọn quả cầu, phần "học qua chơi" sẽ mỏng.

## 4. Hướng thay thế (đề xuất)

**A. Chế độ "Phủ chất liệu" trong Chip Tô Rừng** (đề xuất chính, sau khi PR #273 được gộp):

- Thêm một chương mới. Các vùng có chấm được phủ bằng **vân chất liệu** (vỏ cây, đá, lá, nước, cỏ, tuyết) thay vì một màu. Người chơi chọn quả cầu chất liệu ở thanh dưới; vùng nào cũng nhận đúng chất liệu gợi ý trên chấm (ví dụ chấm hình giọt nước là nước).
- Hình hiện ra như kính màu nhiều chất liệu. Thẻ con vật thêm **một câu kiến thức về chất liệu** của môi trường sống (ví dụ: "Tuyết mới rơi có tới khoảng 90% là không khí, nên giữ ấm cho hang cáo").
- Vẫn 2D, không cần mô hình 3D. Dùng lại điểm, `round_start`/`round_end`, tranh của ngày và Thách bạn sẵn có. Phần vân dùng bộ vân chung `claude/procedural-textures` khi bộ đó được gộp.
- Chi phí khoảng 1/4 game mới. Kiểm được nhu cầu "tô chất liệu" ngay trong một game đang chạy, không thêm một ô trên kệ.
- **Điều kiện:** Chip Tô Rừng đạt cổng 5 ở phân vị ≥ 40 sau 21 ngày.

**B. Chờ số liệu rồi chấm lại game 3D** (§5).

**C. Tuyển chọn thay vì tự làm.** Game9K là cổng game: nếu có studio làm game trang trí hoặc tô 3D cho web (Poki có Decor Life [M4]), ưu tiên đưa lên kệ và gắn SDK điểm thay vì tự làm.

## 5. Điều kiện mở lại "Xưởng tô của Chip" (game 3D riêng)

Chấm lại cổng 1 khi có ít nhất một trong các tín hiệu sau. Mỗi tín hiệu có thể nâng mục Nhu cầu từ 62 lên trên 74:

1. Chip Tô Rừng sau 21 ngày đạt **phân vị ≥ 70** trong kho (thời gian chơi, D1). Đây là bằng chứng nhóm "tô thư giãn" giữ được người chơi Game9K.
2. Chế độ "Phủ chất liệu" (hướng A) có tỉ lệ người chơi chọn chương chất liệu cao hơn các chương thường.
3. Từ khoá `/search` có nhóm "tô", "trang trí", "nhà", "decor", "3D" vào top các tìm kiếm mà kho trả về ít.

Khi mở lại, phần việc đã được phân rã theo brief:

- Tệp `public/g/material-workshop.html`, `material-workshop.js`, `material-workshop-core.js` (luật, điểm, hạt giống ngày; test được không cần trình duyệt) và `material-workshop-materials.js` (bộ vân tối thiểu riêng; chuyển sang bộ chung khi gộp). id `g9k-material-workshop`.
- 12+ mô hình dựng bằng hình khối three r128: nhà gỗ, thuyền, xe 9KShip, ghế, đèn lồng Trung thu, cây thông, chậu cây, xe đẩy, tủ sách, cối xay gió, người tuyết, hộp bút. Mỗi mô hình 4–8 phần.
- Điểm "Làm giống mẫu": 100 điểm cho mỗi phần đúng, cộng thưởng tốc độ `max(0, 60 − giây) × 5`, cao hơn là tốt hơn. Báo `round_start` một lần khi bắt đầu, `round_end` đúng một lần khi phần cuối đúng.
- Các chất liệu, mỗi loại có tên tiếng Việt và một câu kiến thức đã kiểm:
  - gỗ: vân gỗ là các vòng sinh trưởng hằng năm;
  - đá: đá granit hình thành khi magma nguội chậm dưới lòng đất;
  - lá: lá xanh vì chất diệp lục hấp thụ ánh sáng đỏ và xanh lam;
  - vải bông: sợi bông chủ yếu là xenlulozơ;
  - kim loại: kim loại dẫn nhiệt tốt nên chạm vào thấy lạnh;
  - nước: nước nở ra khi đóng băng nên băng nổi;
  - cỏ, tuyết: tuyết mới rơi chứa nhiều không khí.
- Ngân sách: dưới 1 MB tải đầu, không tính three r128. Vân 256 px, hạ xuống 128 px khi khung hình dưới 50 fps.

## 6. Những gì chưa làm

- Chưa so ảnh cạnh ảnh với game top trên Poki/CrazyGames (mạng chặn hai trang này).
- Số liệu chơi của Game9K chỉ có 7 ngày, mẫu rất nhỏ. Chấm lại sau khi Chip Tô Rừng có dữ liệu.
- Chưa chạy `tsc`, `lint`, `test:db`, `test:player`, `build`: nhánh chỉ thêm một tệp Markdown, không đổi mã hay migration.
