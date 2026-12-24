# 98 · Hai người cùng máy: Cờ caro, Ô ăn quan, Cờ vua 3D

Ngày 23/12/2026. Bước 1 của đợt 1 trong tài liệu 97 (`97-ra-soat-choi-hai-nguoi.md`, PR #360), chủ dự án đã duyệt cả 4 đề xuất. Phần online (bước 2) chưa làm. Tính nhẩm 60 giây làm ở PR #365.

## Người chơi thấy gì

- Màn đầu có hai nút: **Chơi với máy** (chọn sẵn, như trước) và **2 người cùng máy**.
- Chọn 2 người thì chọn thêm chỗ ngồi:
  - **Ngồi cạnh nhau** (chọn sẵn trên máy tính và khi cầm ngang): hai thẻ người chơi nằm cạnh nhau ở trên.
  - **Ngồi đối diện** (chọn sẵn trên điện thoại cầm dọc): mỗi người một thẻ ở phía mình, thẻ và chữ của Người 2 xoay 180°.
- **Đến lượt ai:** thẻ của người đó sáng màu (Người 1 đỏ, Người 2 xanh), có quân của họ và chữ "▶ Đến lượt". Không chỉ dựa vào màu.
- Không đồng hồ, không đếm ngược, không tên thật.
- **Dừng ván** phải chạm hai lần trong 3 giây, vì hai người với tay qua bàn dễ chạm nhầm. Dừng giữa ván thì không ai thắng.
- Hết ván: ai thắng, tỉ số từ lúc mở game (không lưu), và người đi trước ván sau. Người đi trước đổi sau mỗi ván xong.

| Game | Riêng của game |
| --- | --- |
| Cờ caro | Người 1 là X, Người 2 là O. Bàn đọc được từ mọi phía nên không xoay |
| Ô ăn quan | Hàng của mỗi người có màu theo thẻ. Đối diện thì số trên hàng và kho của Người 2 xoay lại; số 6 và 9 có gạch chân để khỏi lẫn |
| Cờ vua 3D | Người đi trước cầm trắng. Cạnh nhau: bàn tự xoay về phía người đang đi, tắt được bằng nút "Tự xoay". Đối diện: bàn đứng yên, bàn 3D nhìn gần như từ trên xuống, bàn 2D thì quân của người phía trên quay đầu về phía họ |

## Điểm và giờ chơi

- Chủ dự án quyết 23/12/2026 (khi duyệt PR #365): ván 2 người **không cho XP**. Ván kết thúc bằng `round.end(undefined, { silent: true })` của `shell.js`, nên Game9K không nhận `round_end`: không kỷ lục, không bảng xếp hạng, không Thách bạn, không XP, không tính vào thử thách "chơi N lượt". Thử thách "chơi N phút" vẫn tính giờ của ván 2 người.
- Game không dùng `Round()` của `shell.js` thì gọi `G9K.together(true)` trước `G9K.roundStart()`: SDK tự không gửi `round_end` dù ván xong hay bỏ ngang. `tests/player/two-players-no-xp.test.ts` đỏ nếu một game có chế độ 2 người mà thiếu cả hai cách.
- Giờ chơi do trang chơi đếm, không phụ thuộc chế độ, nên giới hạn giờ của người dưới 18 vẫn áp dụng.
- Thẻ Khoảnh khắc của Cờ caro vẽ "bạn đấu với máy", nên ván 2 người không tạo thẻ này.

## Hàng chơi đôi và bộ lọc

- `OWN_TOGETHER_IDS` trong `src/lib/shelves/lobby.ts` là danh sách chung cho hàng "Chơi cùng nhau" ở `/family`, bộ tìm của Chip và ô tìm kiếm. Gồm 16 game: ba game ở trên, Tính nhẩm 60 giây, Chip Chia Phần, Chip Đoán Con Gì, Đoàn Tàu Thời Gian, Đấu pháo tuyết, Đội Bạch Cầu, Xe Tăng Tí Hon, Tuần Tra Tế Bào, Hoà Nhạc, Rung Chuông Đêm Đông, Thả Ghim Trái Đất, Khám Phá Cơ Thể, Phóng Tàu.
- **Checkers Legend** và **Chess Master 3D** ở lại `TOGETHER_IDS` theo quyết định của chủ dự án (23/12/2026), dù mô tả của nhà phát hành chỉ nói đấu với AI. Hai game đứng ngay sau sáu game đầu của hàng, vì laptop chỉ hiện hai hàng (10 hoặc 12 thẻ); điện thoại vuốt được cả 18 thẻ.
- Game của nhà phát hành còn lại mới được xét theo mô tả của họ, chưa chơi thử từng game.

## Tệp

- `public/g/two-players.js`: phần chung (nút chọn, thẻ người chơi, tỉ số, nút dừng hai lần chạm). Game theo lượt khác muốn có 2 người thì dùng tệp này.
- `chess-board-2d.js`, `chess-3d-scene.js`: thêm `seat()` để xoay bàn. Cờ vua Thang Đấu dùng chung bàn 2D nhưng không gọi hàm này.
- Test: `tests/player/two-players.test.ts`; `tests/mobile/two-players.test.mjs` chơi trọn ván ở 390×844 và 1440×900.
