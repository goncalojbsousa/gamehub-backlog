# 99 · Hai game giáo dục đợt 1: Chip Chia Phần và Chip Đoán Con Gì

Ngày 23/12/2026. Chủ dự án duyệt đợt 1 cùng ngày ("Duyệt đợt 1"), theo đề xuất ở [nghiên cứu game giáo dục](https://github.com/xuankhanh1612/gamehub-backlog/pull/361). **Trạng thái: xong trên nhánh `claude/edu-games-batch1`, chờ chủ dự án duyệt ảnh.** Có một migration, **chưa áp lên Supabase**.

| | Chip Chia Phần | Chip Đoán Con Gì |
| --- | --- | --- |
| Mã game | `g9k-fair-slice` | `g9k-animal-guess` |
| File | `public/g/fair-slice/` | `public/g/animal-guess/` |
| Môn | Toán: phân số, phần trăm, diện tích | Sinh học: phân loại động vật |
| Kỹ năng | MATH, phụ REFLEX | LOGIC, phụ MEMORY |
| Tuổi hợp nhất | 7+ | 6+ |
| Một lượt | 10 món, khoảng 2–3 phút | 5 con, khoảng 3–4 phút |
| Mã và hình | Viết mới, vẽ mới bằng mã. Không thư viện. Font SIL OFL 1.1 | Như bên |

## 1. Vì sao làm hai game này

| | Nhu cầu (0,40) | Trống (0,25) | Điểm số (0,20) | Làm đẹp (0,15) | **G** |
| --- | --- | --- | --- | --- | --- |
| Chip Chia Phần | 82 | 88 | 92 | 90 | **86,7** |
| Chip Đoán Con Gì | 78 | 86 | 78 | 76 | **79,7** |

Điểm từng mục là đánh giá, không phải số đo.

- **Chia Phần:** ArithmeticA có 203.700 phiếu trên [Poki](https://poki.com/en/g/arithmetica); Slice Master có 78,4 triệu lượt chơi trên [CrazyGames](https://www.crazygames.com/game/slice-master). Kho không có game phân số.
- **Đoán Con Gì:** Akinator có hơn 100 triệu lượt tải trên [Google Play](https://play.google.com/store/apps/details?id=com.digidust.elokence.akinator.freemium); Guess Their Answer có 23,8 triệu lượt chơi trên [CrazyGames](https://www.crazygames.com/game/guess-their-answer). Các game sinh học đang có đều ở cấp tế bào hoặc cơ quan.
- **Vì sao tự làm:** chưa tìm thấy game mã nguồn mở hợp giấy phép cho hai thể loại này, và cả hai đều nhỏ.

## 2. Chip Chia Phần

**Cách chơi.** Kéo tay ngang qua món ăn, đường cắt kéo dài qua cả miếng; thả tay là cắt. Game đo phần cắt được.

| Loại đề | Ví dụ | Cách chấm |
| --- | --- | --- |
| Cắt lấy một phần | 1/3 ổ bánh mì, 30% pizza | Độ lệch của phần gần đúng nhất |
| Chia đều cho nhà Chip | 4 bạn bằng 2 nhát, 6 bạn bằng 3 nhát | Độ lệch của đĩa lệch nhất. Ra sai số phần thì cắt lại nhát đó, không mất điểm |

- 12 món. Đề đi từ bánh tròn, vuông tới trái tim, ngôi sao, chữ L và trứng ốp la.
- **Điểm mỗi món:** 100 khi lệch dưới 0,5%, sau đó mỗi 1% trừ 9. Cả lượt tối đa 1.000.
- **Mâm của ngày:** cùng mười đề cho mọi người, đổi lúc nửa đêm giờ Việt Nam.
- **Hai người:** cùng cắt một món, chỉ hiện kết quả khi cả hai đã cắt, ai lệch ít hơn được điểm. 7 món, đổi người đi trước.
- **Bàn phím:** trái phải xoay, lên xuống dời, Space cắt, giữ Shift để chỉnh nhỏ.

## 3. Vì sao các mẹo trong game là đúng

Diện tích tính bằng công thức dây giày trên đường viền của món, và test kiểm lại từng mẹo.

- **Qua tâm là một nửa:** hình tròn, vuông, chữ nhật, lục giác đều đối xứng qua tâm, nên nửa này quay 180° trùng nửa kia.
- **Hai nhát vuông góc qua tâm:** hình tròn và vuông quay 90° vẫn trùng chính nó, nên bốn phần bằng nhau. Hình tròn quay 60° cũng vậy, nên ba nhát cho sáu phần.
- **Tam giác:** đường nối đỉnh với trung điểm cạnh đối diện chia thành hai tam giác cùng đáy, cùng chiều cao.
- **1/3 hình tròn:** cắt cách tâm 0,265 bán kính, tức khoảng 37% đường kính. Test so với công thức hình viên phân.

## 4. Chip Đoán Con Gì

**Cách chơi.** Chip nghĩ tới một trong 24 loài. Mỗi lần có tối đa bốn câu hỏi, luôn có câu tốt nhất trong đó. Loài không khớp mờ đi; chạm vào loài đã mờ thì game nói vì sao. Chạm một loài còn lại để đoán.

- **Điểm mỗi con:** bắt đầu 200. Câu chia đôi tốt nhất không mất điểm, câu kém hơn mất tối đa 90, đoán sai mất 50, thấp nhất còn 20. Cách này thưởng cho hỏi khéo, không thưởng cho đoán may.
- Hỏi tốt nhất thì nhiều nhất 5 câu là ra. Hỏi bừa thì trung vị khoảng 150 điểm mỗi con.
- **Sổ loài vật:** 24 loài theo 9 nhóm, đọc được hết ngay từ đầu. Loài chưa gặp được ưu tiên, nên sau 5 lượt là gặp đủ; không có loài hiếm.
- **Hai người:** chung một bảng, mỗi lượt hỏi một câu hoặc đoán một con. Ai trúng 3 con trước thì thắng.
- Nguồn từng loài và các chỗ chưa có nguồn: [99b](99b-nguon-doan-con-gi.md).

## 5. Lượt chơi

Mỗi lượt gọi `round_start` một lần. Xong lượt thì `round_end` kèm điểm. Bỏ giữa chừng thì `round_end` không điểm. Chơi hai người thì không gửi `round_end` (`G9K.together(true)`), nên không có XP và kỷ lục. Điểm cao hơn là tốt hơn (`DESC`).

## 6. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/edu-games-batch1/`, chụp lại bằng `node tools/games/edu-games-shots.mjs`.

- **Được:** mỗi game một bảng màu riêng; hình cùng nét vẽ với Chip; chơi được ngay không cần đọc hướng dẫn dài; không nút hay chữ nào bị cắt ở sáu cỡ màn hình, có test.
- **Còn yếu:** (1) chưa đặt cảnh chơi cạnh game cùng loại trên Poki và CrazyGames, mới so qua ảnh bìa và số liệu; (2) chưa có nhạc nền; (3) trên điện thoại tên loài chỉ hiện khi chạm vào; (4) chưa có trẻ em chơi thử.

## 7. Kỹ thuật

- `core.js` là luật và chấm điểm, `art.js` là hình, `text.js` là chữ, `game.js` là màn hình. `public/g/sheet.css` và `sheet.js` là phần khung dùng chung của hai game.
- Lưu trên máy ở `g9k_fair_slice_v1` và `g9k_animal_guess_v1`. Không gọi mạng.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/edu-games-batch1.test.ts`, `tests/mobile/edu-games-batch1.test.mjs`, `tools/db-test/own_games_edu_batch1.test.sql`.
- Migration `20261223160000_own_games_edu_batch1`: hai dòng `GameCuration`.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh và đồng ý gộp.
2. Áp migration lên Supabase, một lần, sau khi được duyệt.
3. Vài gia đình chơi thử, nhất là trẻ 6–8 tuổi.
4. chuyên gia sinh học xem 99b.
5. Chấm theo cổng 5 sau 21 ngày. Dưới phân vị 40 thì sửa một lần, rồi gỡ nếu vẫn thấp. Kết quả này quyết định có làm đợt 2 không.
