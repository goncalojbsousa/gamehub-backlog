# 119 · Chip tập gọi tên gia phả 18 đời

Ngày: 24/12/2026. Trạng thái: chủ dự án đã duyệt, game vào main bằng PR #420.

| | |
| --- | --- |
| Mã game | `g9k-chip-family-tree-18`, chơi ở `/play/g9k-chip-family-tree-18`, file ở `public/g/chip-family-tree-18/` |
| Tên | Chủ dự án đặt ngày 24/12/2026. Đủ 12 ngôn ngữ |
| Thể loại | Nhớ và xếp tên các đời lên cây gia đình |
| Kỹ năng | MEMORY, phụ LOGIC |
| Mã và hình | Viết mới, vẽ mới bằng code. Mặt Chip là hình chuẩn của Game9K. Font SIL OFL 1.1 |

Ý tưởng đến từ một ứng dụng chủ dự án xem trên trang khác. Ứng dụng đó không có giấy phép, nên game này không lấy mã, chữ hay hình nào của nó.

## 1. Vì sao làm game này

Cổng 1 chấm **G = 67,75, dưới ngưỡng 70**:

| Mục | Điểm | Lý do |
| --- | ---: | --- |
| Nhu cầu (0,40) | 55 | Số liệu về đố vui trái chiều, chưa có số nào về game xưng hô |
| Khoảng trống (0,25) | 95 | Kho không có game nào về họ hàng |
| Điểm, kỷ lục, Thách bạn (0,20) | 50 | Chỉ có 19 bậc cố định, thuộc rồi là dễ |
| Làm đẹp trong một đợt (0,15) | 80 | Một cảnh cây, hình đơn giản |

Điểm là đánh giá của người làm, không phải số đo. Chưa xem số liệu của chính Game9K. Nguồn từng con số nằm trong [tài liệu 118](118-do-18-doi.md).

**Chủ dự án quyết ngày 24/12/2026: vẫn làm game.** Đây là ngoại lệ của cổng 1. Sau 21 ngày lên kệ thì chấm lại theo cổng 5; dưới phân vị 40 sau một lần sửa thì gỡ, như mọi game khác.

## 2. Cách chơi

Cây có 19 bậc: 9 đời phía trên, bạn ở giữa, 9 đời phía dưới. Mỗi bậc là một chiếc đèn lồng. Treo đúng tên thì đèn sáng.

| Phần | Luật |
| --- | --- |
| **Ôn trên cây** | Mọi đèn đều sáng. Chạm từng đèn để đọc. Không phải lượt chơi |
| **Sáu chặng** | Nhà mình, Bắc và Nam, Lên ngọn cây, Xuống gốc cây, Chữ Hán, Đủ 18 đời. Trước mỗi chặng được nhìn cây sáng đèn bao lâu tuỳ thích, rồi tự bấm tắt đèn. Xong chặng trước mới mở chặng sau |
| **Leo cây 18 đời** | 48 câu, 3 đèn, sai thì tắt một. Cứ 6 câu là sang cây mới. Lúc đầu hỏi tên thường ngày, sau tới tên Hán Việt, hai bậc một lần ("Ông bà của thiên tổ là ai?"), hỏi ngược ("Bạn là gì của cao tổ?") và chữ Hán |

- **Sai ở chặng:** Chip nói "Cao hơn nữa" hay "Thấp hơn nữa", được thử lại một lần. Sai lần hai thì đèn đúng tự sáng và kể tên.
- **Không đếm giờ, không phần thưởng ngẫu nhiên.** Đọc xong mới bấm Tiếp.
- **Điểm:** đúng ngay 100, thêm 20 cho mỗi câu đúng liền trước, nhiều nhất 200; đúng ở lần thử lại 40. Leo hết 48 câu không sai là 9.300 điểm, đó là điểm cao nhất có thể. Người bằng điểm thì **cùng hạng**. Chủ dự án muốn người nhanh hơn xếp trên, nhưng SDK chưa làm được: `G9K.roundEnd()` chỉ gửi một số điểm, và bảng xếp hạng chỉ so điểm (24/12/2026).
- **Sao:** 3 khi không sai, 2 khi sai tối đa 2 lần, còn lại 1.

## 3. Nội dung

- Tên lấy đúng như trang Wiki 18 đời (`/wiki/world/eighteen-generations`). Nguồn từng tên và chỗ các sách khác nhau ghi ở trang đó. Nguồn mới đọc qua trích đoạn kết quả tìm kiếm.
- **Tên gọi nằm ở một tệp:** `public/g/chip-family-tree-18/generations.js`. Game đọc thẳng tệp này; các bảng của trang Wiki dựng từ nó qua `src/lib/wiki/generations.ts`. Câu văn quanh bảng, ba mục từ điển và bài đố thì vẫn viết tay, nên sửa tên xong phải đọc lại các chỗ đó.
- **Chút và chít:** sách không thống nhất. Game xếp chút ở −4, chít ở −5, luôn kèm tên Hán Việt khi hỏi treo đèn, không bao giờ cho hai chữ này vào cùng một câu chọn, và nói rõ có nơi gọi là chít.
- Ông cố là cụ (+3), ông sơ là kị (+4).
- **Không hỏi tên ai, không có ô nhập chữ, không nói về thờ cúng.** Hình người tròn, không phân biệt nam nữ. Màn chờ có câu "Ai cũng có cả họ nội lẫn họ ngoại".

## 4. Sổ và Chip gợi ý

- Sổ tên gọi có 18 mục và 4 mẹo, theo chuẩn [tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md). Gặp đời nào thì `G9K.learn('up-4')`, `G9K.learn('down-3')`…
- Chip gợi ý bằng câu hỏi khi sai lặp lại hoặc đứng yên 30 giây. Lời của Chip thay chỗ dòng câu hỏi, không che cây.
- Sửa `notes.js` hay `generations.js` xong thì chạy `node --import tsx tools/learn/build-notes.mts`.

## 5. Ngôn ngữ

Chữ giao diện đủ 12 ngôn ngữ ở `text.js`. Tên các đời giữ tiếng Việt ở mọi ngôn ngữ, vì đó là điều game dạy. Mục trong sổ chỉ có tiếng Việt và tiếng Anh theo chuẩn tài liệu 101; mười ngôn ngữ còn lại thấy bản tiếng Anh. **Mười bản dịch chưa có người bản ngữ đọc lại.**

## 6. Giao diện (cổng 2)

Ảnh ở `docs/nghiep-vu/anh/chip-family-tree-18/`, chụp lại bằng `node tools/games/chip-family-tree-18-shots.mjs`. Bảy màu: chàm đêm, tím hoàng hôn, cam bình minh, kem giấy, vàng đèn, xanh lá, đỏ san hô. Trời đêm ở phía tổ tiên, bình minh ở chỗ bạn đứng, đồng cỏ ở phía con cháu.

**Tự nhận xét:** cùng một phong cách ở mọi màn, có chuyển động khi treo tên và khi đèn sáng. **Chưa đặt cạnh được game cùng loại trên Poki hay CrazyGames**, vì mạng của phiên chặn hai trang đó. Điểm còn yếu: đèn tắt trông khá giống nhau; chưa có nhạc nền; Chip chưa đổi nét mặt; chưa có người thật chơi thử.

## 7. Kỹ thuật

- `generations.js`: tên. `core.js`: câu hỏi, điểm, bản lưu. `text.js`: chữ. `art.js`: hình. `notes.js`: sổ. `game.js`: màn hình.
- Bản lưu qua `G9K.load` và `G9K.save`: `{ v, stars, best, plays, met }`. Có "Chơi lại từ đầu" kèm hỏi lại, giữ kỷ lục và sổ. Lượt đang chơi dở không lưu.
- Mở chặng hay leo cây là `round_start`; xong là `round_end` có điểm; bỏ giữa chừng là `round_end` không điểm.
- Phím: mũi tên đi trên cây, Enter chọn, 1 đến 4 chọn đáp án, Esc quay về.
- Chưa nằm trong trang Game giáo dục, vì chưa có môn nào hợp (môn Ngôn ngữ ở đó là tiếng Anh).
- Migration `20270129090000_own_game_chip_family_tree_18`: một dòng `GameCuration`.
