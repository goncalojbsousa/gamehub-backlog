# 156. Cờ vua qua link, và nút "Đi lại" cho mọi ván qua link (30/12/2026)

Chủ dự án yêu cầu 30/12/2026: cắm cờ vua vào khuôn chung của tài liệu [155](155-khuon-chung-van-qua-link.md). Game: Cờ vua 3D (`/play/g9k-chess-3d`).

## Cờ vua qua link

- Link: `/play/g9k-chess-3d#match=1.<mã ván>.<các nước>`. Mỗi nước ba ký tự: (ô đi × 64 + ô đến) × 5 + phong cấp. Chiếu hết kiểu "fool's mate" (4 nước) là 12 ký tự; ván 80 nước mỗi bên là 480 ký tự.
- Chọn cách viết theo ô đi/ô đến (không theo số thứ tự trong danh sách nước hợp lệ, tuy ngắn hơn một ký tự) để một sửa đổi nhỏ trong bộ sinh nước không làm lệch mọi ván cũ.
- Người mời cầm trắng. Người nhận cầm đen; bàn (3D và 2D) xoay về phía quân đen.
- Luật chạy lại ván ở `public/g/chess-link-rules.js`, dùng `chess-core.js` sẵn có: nhập thành, bắt tốt qua đường, phong cấp, chiếu hết, hết nước, lặp ba lần, 50 nước, thiếu quân. Thêm một mức: ván tới 400 nước (tính cả hai bên) thì hoà, để link không dài vô hạn.
- Mở link thì bàn chiếu nước bạn vừa đi rồi mới tới lượt mình.
- Không có nút xin thua hay xin hoà trong ván qua link. Không XP, không kỷ lục, không gửi điểm. Ván nhớ ở `g9k-match-chess`.
- Cờ vua Thang Đấu chưa có chơi qua link.

## Nút "Đi lại" (cho cả ba game)

Ô ăn quan và cờ vua chốt nước ngay trên bàn, nên đi nhầm là mất. Giờ nước vừa đi mà **chưa gửi** thì có nút "Đi lại" để rút lại. Đã gửi, đã chép link hoặc đã mở mã QR thì nút biến mất. Cờ caro không đổi: nút "Gửi nước đi" vẫn vừa chốt vừa gửi.

Vì vậy hai số đếm `invite` và `finish` giờ ghi lúc link được đưa ra lần đầu (Gửi, Sao chép link hoặc Mã QR), không ghi lúc đặt quân. Đi rồi rút lại thì không đếm.

## Lõi

`link-match.js` nhận thêm nước dài ba ký tự (`width: 3`). Link cờ caro và ô ăn quan không đổi.

## Đã kiểm (30/12/2026)

- `tests/player/link-match.test.ts`: 25 ván cờ vua ngẫu nhiên đúng luật (ưu tiên nhập thành, bắt tốt qua đường, phong cấp) chạy lại từ dãy nước ra đúng thế cờ; chiếu hết báo đúng người thắng; nước sai luật và nước sau chiếu hết bị từ chối.
- `tests/mobile/link-match.test.mjs` bằng Chrome, khung game mang sandbox của trang chơi: 7/7, chạy 3 lần. Bài cờ vua: hai điện thoại đi tới chiếu hết, người nhận thấy bàn từ phía đen, rút lại một nước trước khi gửi.
- Thử tay bàn 3D ở 390×780 và 1440×900: mở link với tư cách quân đen, đi một nước bằng chạm; không cuộn ngang, nút cao 44px.

## Giới hạn

- Các giới hạn ở tài liệu 153 và 155 vẫn đúng. Đổi `chess-core.js` (bộ sinh nước, luật hoà) có thể làm hỏng ván đang chơi.
- Ván dài cho link dài và mã QR dày, khó quét; chưa đo quét được tới bao nhiêu nước bằng camera thật.
- Chưa thử trên iPhone, Android, Safari, Messenger/Zalo thật, và trên trang `/play` của bản dựng thật.
- Trang wiki Cờ vua 3D chưa nhắc tới cách chơi qua link.
