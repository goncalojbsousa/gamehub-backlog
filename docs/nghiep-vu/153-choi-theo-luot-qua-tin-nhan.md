# 153. Chơi theo lượt qua link tin nhắn (30/12/2026, chờ chủ dự án duyệt)

Chủ dự án gửi ảnh game Mini Golf trong Messenger và yêu cầu nghiên cứu rồi làm cho game9k.com. Game9K đã có thách đấu điểm, chia sẻ Messenger/Zalo và 2 người cùng máy; chỗ thiếu lớn nhất là "Tới lượt bạn": hai người chơi một ván mà không cần cùng lúc (doc 97). Đợt này làm cho **Cờ caro**.

## Cách chơi

1. Màn mở đầu có nút **Chơi với bạn qua tin nhắn**. Người mời đi X trước.
2. Chọn một ô (xem trước, đổi được), bấm **Gửi nước đi**: máy mở bảng chia sẻ (Messenger, Zalo…), không có thì chép link.
3. Bạn mở link, thấy bàn cờ, đi một nước rồi gửi lại. Cứ thế tới khi có 5 quân.
4. Màn mở đầu liệt kê tối đa 3 ván gần nhất: **Tới lượt bạn** / **Đợi bạn ấy** / **Đã xong**.

## Kỹ thuật

- Link: `/play/g9k-gomoku#match=1.<mã ván>.<các nước>`. Phần sau `#` không gửi lên máy chủ. Không cần database, không migration.
- Bàn cố định 11×11 để hai máy thấy như nhau. Trên điện thoại rộng 390px mỗi ô khoảng 29px (đo 30/12/2026), nhỏ hơn mức 44px của nút bấm; bù lại nước đi chỉ chốt khi bấm "Gửi nước đi", chọn nhầm thì chọn lại được.
- `public/g/link-match.js`: mã hoá, kiểm từng nước, gộp với ván đã nhớ (localStorage, tối đa 10 ván, 30 ngày). Giao diện ở `gomoku.js`.

## Đợt sửa nhỏ (30/12/2026)

- **Link luôn tới tay người chơi.** Máy không có bảng chia sẻ và không cho chép tự động thì link hiện ngay trên trang trong một ô để tự chép. Trước đó game gọi hộp thoại `prompt`, mà khung game trên trang chơi không cho mở hộp thoại, nên người chơi không thấy gì.
- **Ván đang chờ mình nằm trên cùng** màn hình bắt đầu ("Tới lượt bạn · #mã"), tối đa 3 ván; nút "Bắt đầu" vẫn nằm trong màn hình điện thoại. Ván đã xong hoặc đang đợi bạn nằm dưới.
- **"Chơi ván mới"** hiện khi ván kết thúc.
- **Nút "Mã QR"** (chủ dự án yêu cầu 30/12/2026) nằm cạnh "Sao chép link" sau khi đã gửi nước đi: mở một bảng có mã QR của đúng link đó để bạn ngồi cạnh quét bằng camera. Mã vẽ ngay trên máy bằng `vendor/qrcode-generator` (đã có sẵn cho Xe Cào Tuyết, chỉ tải khi bấm); link không gửi tới dịch vụ nào. Đóng bằng nút "Đóng", chạm ra ngoài hoặc phím Esc.
- **Link hỏng** (bị cắt khi dán, sai nước): màn hình bắt đầu ghi "Link ván cờ này không đọc được. Nhờ bạn gửi lại link mới nhất."
- **Ba số đếm** để biết tính năng có người dùng không: sự kiện `link_match` với bước `invite` (gửi nước đầu của ván mới), `open` (một máy mở ván nó chưa biết), `finish` (gửi nước kết thúc). Chỉ ghi tên game và tên bước; không ghi mã ván, nước đi hay link. Sự kiện đi qua kênh sẵn có của trang chơi nên gắn với mã người chơi của máy như mọi sự kiện khác, và chỉ có khi chơi trên trang `/play` của Game9K. Không cần migration.

## Theo bộ luật

Không ghép người lạ, không chat, không tên hay ảnh, không điểm/XP/bảng xếp hạng, không chuỗi ngày, không thông báo đẩy, chơi miễn phí, không quảng cáo mới.

## Giới hạn đã biết

- Link không ký: người rành kỹ thuật sửa được nước đi. Chấp nhận vì ván không có điểm hay thưởng.
- Đổi trình duyệt (ví dụ từ trình duyệt trong Messenger sang Safari) thì danh sách ván không theo sang; link mới nhất vẫn mang đủ ván.
- Trang game9k.com không tự báo khi tới lượt: tin nhắn của bạn chính là lời báo.
- Người gửi mở lại chính link mình vừa gửi trên một trình duyệt khác thì máy đó coi họ là bên kia (link không mang tên ai).
- Chưa thử trên iPhone, Android và Messenger/Zalo thật.

## Bước sau

Đã làm 30/12/2026: khuôn chung và Ô ăn quan, xem [155](155-khuon-chung-van-qua-link.md). `public/g/link-match.js` giờ nhận luật từ từng game; giao diện ở `link-match-panel.js`. Còn lại: Cờ vua 3D; bản lưu trên máy chủ để báo "tới lượt" cần migration và xét riêng cho người dưới 18.

## Nguồn tham khảo

- [Meta đưa Instant Games ra khỏi Messenger (2019)](https://www.gamedeveloper.com/business/facebook-will-yank-instant-games-out-of-messenger-and-into-its-main-app)
- [boardgame.io](https://github.com/boardgameio/boardgame.io) (MIT): ván lưu bằng dãy nước đi. Chỉ học cách làm, không chép mã.
