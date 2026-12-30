# 153. Chơi theo lượt qua link tin nhắn (30/12/2026, chờ chủ dự án duyệt)

Chủ dự án gửi ảnh game Mini Golf trong Messenger và yêu cầu nghiên cứu rồi làm cho game9k.com. Game9K đã có thách đấu điểm, chia sẻ Messenger/Zalo và 2 người cùng máy; chỗ thiếu lớn nhất là "Tới lượt bạn": hai người chơi một ván mà không cần cùng lúc (doc 97). Đợt này làm cho **Cờ caro**.

## Cách chơi

1. Màn mở đầu có nút **Chơi với bạn qua tin nhắn**. Người mời đi X trước.
2. Chọn một ô (xem trước, đổi được), bấm **Gửi nước đi**: máy mở bảng chia sẻ (Messenger, Zalo…), không có thì chép link.
3. Bạn mở link, thấy bàn cờ, đi một nước rồi gửi lại. Cứ thế tới khi có 5 quân.
4. Màn mở đầu liệt kê tối đa 3 ván gần nhất: **Tới lượt bạn** / **Đợi bạn ấy** / **Đã xong**.

## Kỹ thuật

- Link: `/play/g9k-gomoku#match=1.<mã ván>.<các nước>`. Phần sau `#` không gửi lên máy chủ. Không cần database, không migration.
- Bàn cố định 11×11 để hai máy thấy như nhau và ô đủ chạm trên điện thoại.
- `public/g/link-match.js`: mã hoá, kiểm từng nước, gộp với ván đã nhớ (localStorage, tối đa 10 ván, 30 ngày). Giao diện ở `gomoku.js`.

## Theo bộ luật

Không ghép người lạ, không chat, không tên hay ảnh, không điểm/XP/bảng xếp hạng, không chuỗi ngày, không thông báo đẩy, chơi miễn phí, không quảng cáo mới.

## Giới hạn đã biết

- Link không ký: người rành kỹ thuật sửa được nước đi. Chấp nhận vì ván không có điểm hay thưởng.
- Đổi trình duyệt (ví dụ từ trình duyệt trong Messenger sang Safari) thì danh sách ván không theo sang; link mới nhất vẫn mang đủ ván.
- Trang game9k.com không tự báo khi tới lượt: tin nhắn của bạn chính là lời báo.
- Chưa thử trên iPhone, Android và Messenger/Zalo thật.

## Bước sau (nếu chủ dự án duyệt)

Ô ăn quan và Cờ vua 3D dùng lại `link-match.js` (mỗi game có luật kiểm nước riêng). Bản lưu trên máy chủ để báo "tới lượt" cần migration và xét riêng cho người dưới 18.

## Nguồn tham khảo

- [Meta đưa Instant Games ra khỏi Messenger (2019)](https://www.gamedeveloper.com/business/facebook-will-yank-instant-games-out-of-messenger-and-into-its-main-app)
- [boardgame.io](https://github.com/boardgameio/boardgame.io) (MIT): ván lưu bằng dãy nước đi. Chỉ học cách làm, không chép mã.
