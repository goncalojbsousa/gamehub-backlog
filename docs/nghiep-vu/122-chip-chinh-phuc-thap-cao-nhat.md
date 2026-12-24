# 122 · Chip chinh phục tháp cao nhất Thế Giới

Trạng thái (24/12/2026): làm xong trên nhánh `claude/chip-tallest-tower`, chờ chủ dự án duyệt. Migration `20270129100000_own_game_chip_tallest_tower` **chưa áp** lên Supabase.

| | |
| --- | --- |
| Mã game | `g9k-chip-tallest-tower`, chơi ở `/play/g9k-chip-tallest-tower`, tệp ở `public/g/chip-tallest-tower/` |
| Môn | Vật lý, kỹ thuật |
| Kỹ năng | LOGIC, phụ REFLEX |
| Ngôn ngữ | Đủ 12, chỉ tải tệp của ngôn ngữ đang dùng |
| Mã và hình | Viết mới, vẽ mới bằng code. Mặt Chip là hình có sẵn. Không thư viện. Font SIL OFL 1.1. Tiếng tự tạo bằng WebAudio |

Chủ dự án gợi ý từ một ứng dụng mô phỏng tháp trên trang GON. Ứng dụng đó không có giấy phép, nên không chép mã, chữ hay hình; phiên này cũng không mở nó. Nguồn số liệu: [122b](122b-nguon-thap-cao-nhat.md).

## 1. Cổng 1: Vì sao làm game này

| Bằng chứng | Số (tự mở trang 24/12/2026) | Gần với game này tới đâu |
| --- | --- | --- |
| [Idle Construction 3D](https://play.google.com/store/apps/details?id=com.gpp.idleconstruction), Google Play | Hơn 50 triệu lượt tải, 292.450 đánh giá, 4,58 | Dựng công trình, "từ nhà nhỏ tới những toà nhà nổi tiếng nhất". Gần nhất về chủ đề, khác cách chơi |
| [My Tiny Tower](https://play.google.com/store/apps/details?id=com.arcade.idle.tiny.tower), Google Play | Hơn 10 triệu lượt tải, 89.749 đánh giá | Chủ đề tháp, theo tên; trang không cho đọc mô tả |
| [Stack City](https://poki.com/en/g/stack-city), Poki | 4,17 điểm, 29.223 phiếu | Xếp khối thành công trình cao rồi mở rộng phố |
| [Stack](https://play.google.com/store/apps/details?id=com.ketchapp.stack), Google Play | Hơn 50 triệu lượt tải, 447.133 đánh giá | Canh thả khối, giống "Xây tháp" đã có hơn |
| [Pocket Tower](https://www.crazygames.com/game/pocket-tower-rtr), CrazyGames | 8,1 điểm, chỉ 372 phiếu | Xây và quản lý nhà chọc trời, còn ít người chơi |
| Ofcom 2025, trẻ có chơi game | Xây dựng, sáng tạo đứng đầu ở 3–12 tuổi (46%), thứ hai ở 13–17 (42%) | [Tài liệu độ tuổi](../research/do-tuoi-va-the-loai-poki-crazygames.md) |

**Điểm yếu của bằng chứng:** không game nào ở trên có cách chơi giống game này. Số chỉ cho thấy nhiều người thích xây dựng và tháp, không chứng minh họ thích sáu câu đố kỹ thuật.

**Đã bỏ một bằng chứng sai.** Bản đầu tính cả Tiny Towers (Poki, 62.905 phiếu). Dòng tóm tắt của Poki nói là xây nhà chọc trời, nhưng mô tả của nhà phát triển, thể loại và ảnh bìa đều cho thấy đó là game thủ thành. Bỏ nó thì điểm Nhu cầu hạ từ 72 xuống 68.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 68 | Chủ đề mạnh; thấp hơn Chip Bắc Cầu (72) vì chưa có số cho đúng cách chơi |
| Khoảng trống kho (0,25) | 75 | Xem mục 2 |
| Điểm, kỷ lục, Thách bạn (0,20) | 74 | Tổng sáu chặng, tối đa 6.000 |
| Làm đẹp trong một đợt (0,15) | 66 | Sáu cảnh riêng là nhiều việc |

**G = 70,7, rất sát ngưỡng 70.** Nhu cầu dưới khoảng 66 là trượt. Đây là đánh giá, không phải số đo, và lần chấm lại diễn ra khi game đã làm gần xong nên có thể thiên vị. Chủ dự án nên xem lại bảng này trước khi quyết gộp.

## 2. Khác game đã có

| Game trong kho | Cách chơi | Khác ở đâu |
| --- | --- | --- |
| Xây tháp (`g9k-xay-thap`) | Canh thả từng tầng, rơi ba lần là hết | Ở đây không có rơi, không thua |
| Chip Bắc Cầu (`g9k-bridge-builder`) | Nối thanh, xem lực kéo và nén | Ở đây không nối thanh; mỗi chặng một thao tác |
| Build a Skyscraper!, BuildTower, Stack Tide, Sugar Rush Tower | Xếp hoặc thả khối | Theo mô tả của nhà phát hành, chưa chơi thử |
| Babel Tower | Khai thác và nâng cấp dần | Theo mô tả, chưa chơi thử |

Lọc 2.177 mục trong `playcombo-games.json` theo tên có chữ tháp, xây, thành phố; không thấy game nào về cách xây một toà tháp có thật.

## 3. Cách chơi

| Chặng | Việc làm | Điều học được |
| --- | --- | --- |
| 1. Móng | Giữ nút khoan năm cọc, thả khi sức bám vào vùng xanh. Rồi bật dòng điện chống gỉ và xem cốt thép qua nhiều năm | Cọc ma sát, bảo vệ catốt |
| 2. Lõi ba cánh | Đặt 12 khối vào ba cánh, giữ bọt nước ở giữa | Lõi có ba cánh đỡ |
| 3. Chống gió | Chọn mặt bằng, đổi bề ngang năm đoạn, kéo thanh gió 0–240 km/h và nhìn đồ thị độ lắc | Bề ngang khác nhau thì xoáy gió không cùng nhịp |
| 4. Bơm bê tông | Giữ và thả để kim nằm trong vùng xanh, vùng này lên theo độ cao | Bơm lên cao |
| 5. Trời nóng | Chọn ngày hay đêm và số kg đá cho năm xe, bê tông tới nơi không quá 32 °C | Đá thay một phần nước |
| 6. Chóp | Đẩy trái, phải để chóp thẳng khi gió đổi | Kích thuỷ lực từ trong lòng tháp |

- Không thua, không đồng hồ đếm, không cảnh sập hay người bị thương. Làm ẩu thì tháp lắc nhiều, bơm chậm, chóp lên chậm.
- "Chinh phục" là xây tới đỉnh. Sổ kỹ sư nhắc không tự leo nhà cao tầng hay giàn giáo.
- Chip nhắc một câu khi người chơi lặp lại cách làm chưa tốt (chặng 2, 3, 5, 6). Các câu này nằm trong game, không dùng `chip-coach.js`, vì tệp đó chỉ có tiếng Việt và tiếng Anh.
- Tám trang sổ gửi qua `G9K.learn`.

## 4. Điểm và lượt

- Mỗi chặng 100 tới 1.000 điểm, cộng lại tối đa 6.000. Cao hơn là tốt hơn. Ba sao từ 85%, hai sao từ 60%.
- Sáu bản vẽ xoay vòng theo số lượt đã xong, không ngẫu nhiên. Hai người thách nhau có thể gặp bản vẽ khác nhau; test bảo đảm bản nào cũng có cách đạt điểm cao.
- `round_start` ở thao tác đầu tiên. `round_end(điểm)` một lần khi xong chặng 6. Bỏ giữa chừng thì `round_end()` không điểm.
- Lưu sau mỗi chặng qua `G9K.save`. Quay lại thì xây tiếp đúng chặng.

## 5. Cổng 2: tự chấm giao diện

So với **Pocket Tower** ([CrazyGames](https://www.crazygames.com/game/pocket-tower-rtr), xây và quản lý nhà chọc trời, 8,1 điểm). Tôi đã mở game và chơi khoảng hai phút đầu phần hướng dẫn, chưa chơi sâu hơn (24/12/2026). Ảnh của họ không chép vào kho vì không có quyền.

| Tiêu chí | Pocket Tower | Game này | Nhận xét |
| --- | --- | --- | --- |
| Chi tiết hình | Mỗi tầng là một căn phòng vẽ tay, có đồ đạc và người đi lại | Vẽ phẳng bằng code, tháp nhìn từ xa, chỉ có Chip | **Kém hơn** |
| Phút đầu | Có mũi tên lớn chỉ đúng nút cần bấm ở từng bước | Một câu nhắc của Chip và một nút lớn, không có mũi tên | **Kém hơn một chút**, rõ nhất ở chặng 3 có nhiều nút |
| Đa dạng cảnh | Hai phút đầu chỉ có một cảnh toà nhà | Sáu cảnh khác nhau, từ dưới đất lên đỉnh, ngày và đêm | **Hơn**, xét trong phần đã xem |
| Dùng màn hình máy tính | Một cột hẹp ở giữa, hai bên là nền trống | Cảnh phủ kín khung | **Hơn** |
| Thao tác | Bấm để thu tiền và nhập hàng | Giữ, cân, kéo, chỉnh; kết quả thấy ngay trên tháp | Khác loại, không so được |
| Quảng cáo, tiền trong game | Có tiền xu và tiền mặt trong game | Không có | |

**Kết luận: chưa ngang về độ chi tiết và sức sống của hình, hơn về đa dạng cảnh và cách dùng màn hình.** Theo cổng 2 thì chưa thể ghi là đạt trọn. Nếu chủ dự án muốn nâng, hai việc đáng làm nhất là thêm vài chú thợ xây và xe cộ chuyển động trong các cảnh, và thêm mũi tên chỉ thao tác đầu ở mỗi chặng.

Ảnh: [`anh/chip-tallest-tower/`](anh/chip-tallest-tower/). Chụp lại bằng `node tools/games/chip-tallest-tower-shots.mjs`.

## 6. Tốc độ

- Tải đầu 126 kB (mục tiêu dưới 1 MB).
- Máy đo `own-game-weight.mjs` (CPU chậm 6 lần, **không có GPU**): 43 khung hình/giây, không khung nào quá 50 ms. Trung vị các game tự làm khác khoảng 37, Chip Bắc Cầu đo cùng lúc được 35.
- Đo riêng từng chặng trong cùng điều kiện: 36 tới 49. Chậm nhất là chặng 6 (36) và hai chặng 3, 4 (38). Máy yếu thì game tự giảm độ nét của hình.
- **Mục tiêu 60 khung hình/giây chưa được xác nhận trên điện thoại thật.**

## 7. Chưa kiểm được

- Máy thật, trình duyệt trong Zalo. WebKit chỉ chạy ở CI.
- Trẻ em và người lớn chơi thử: độ khó mới chỉ được đo bằng người máy trong test.
- Bản dịch 10 ngôn ngữ (trừ tiếng Việt và tiếng Anh) chưa có người bản ngữ đọc.
- Toàn văn các nguồn (122b).
