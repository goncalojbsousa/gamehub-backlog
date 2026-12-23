# 97b · Tính nhẩm 60 giây: 2 người cùng máy

Ngày 23/12/2026. Đợt 1, bước 1 của tài liệu 97 (rà soát chơi 2 người, PR #360). Không mạng, không database, không migration.

## Cách chơi

- Mặc định vẫn là **Một mình**, luật cũ không đổi. "2 người cùng máy" là lựa chọn ở màn đầu.
- Mỗi người một nửa màn hình, một bàn phím số, một mức riêng: Cộng trong 10, Cộng trừ trong 20, Cộng trừ trong 100, Nhân chia, Cả bốn phép. Hai người chọn cùng mức thì gặp cùng một dãy câu.
- Đếm 3, 2, 1 rồi cùng chơi 60 giây. Đủ số chữ số là chấm luôn. Đúng: 10 điểm, nhân thêm sau mỗi 3 câu liền, tối đa ×5, như chơi một mình.
- Sai hoặc bỏ qua: xem đáp án 1,3 giây rồi sang câu mới. Không trừ điểm, không ảnh hưởng người kia.
- Kết quả: tiêu đề nói tổng số câu cả hai cùng giải, mỗi người một lời khen có thật. Không có chữ "thua".

## Bố cục

| Màn hình | Hai nửa | Điều khiển |
| --- | --- | --- |
| Dọc, có cảm ứng | Trên và dưới, nửa trên xoay 180° | Chạm, hai người chạm cùng lúc đều tính |
| Dọc, không cảm ứng | Trên và dưới, không xoay | Như màn ngang |
| Ngang | Trái và phải | Trái: hàng số, Backspace xoá, Q bỏ qua. Phải: bàn phím số hoặc chuột |

Chống chạm nhầm: phím số nằm sát phía từng người, giữa hai bàn phím cách nhau ít nhất 90px. Góc nút ✕ toàn màn hình được chừa trống.

## Điểm và giờ chơi

Máy chủ tính **mọi** `round_end`, kể cả không kèm điểm, vào số lượt: +2 XP, và thử thách ngày kiểu "chơi N lượt" có thể xong. Vì vậy ván 2 người chỉ gửi `round_start`, không gửi `round_end` (`round.end(undefined, { silent: true })` trong `shell.js`).

- Không kỷ lục, không bảng xếp hạng, không XP lượt chơi, không tính vào thử thách "N lượt" hay "Thách bạn".
- Giờ chơi do trang chơi đếm nên giới hạn giờ của người dưới 18 vẫn chạy. Thử thách ngày kiểu "chơi N phút" dùng chung số giờ này nên vẫn tính.
