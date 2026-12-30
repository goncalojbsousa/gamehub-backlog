# 155. Khuôn chung cho ván theo lượt qua link, game thứ hai: Ô ăn quan (30/12/2026)

Chủ dự án yêu cầu 30/12/2026: học cách boardgame.io lưu ván bằng dãy nước đi (không chép mã), làm khuôn chung và cắm Ô ăn quan vào. Nối tiếp tài liệu [153](153-choi-theo-luot-qua-tin-nhan.md).

## Ý tưởng

Một ván = thế ban đầu + dãy nước đi. Không lưu bàn cờ: máy nào mở link cũng chạy lại từng nước theo luật để dựng bàn và kiểm link. Luật là hàm thuần, tách khỏi phần vẽ.

## Các phần

| Tệp trong `public/g/` | Việc |
| --- | --- |
| `link-match.js` | Lõi, không biết game nào: mã hoá link, kiểm dãy nước bằng luật được đưa vào, nhớ ván trên máy (10 ván, 30 ngày), gộp với ván đã nhớ. |
| `link-match-panel.js` + `link-match.css` | Giao diện chung: Gửi nước đi, Sao chép link, Mã QR, Chơi ván mới, ô link chép tay, danh sách ván ở màn mở đầu, mở link bạn gửi, ba số đếm `link_match`. |
| `gomoku-rules.js` | Luật cờ caro (tách từ lõi cũ). |
| `mandarin-square-rules.js` | Luật ô ăn quan (tách từ file game; ván với máy, ván 2 người và ván qua link dùng chung một bộ luật). |

Một game mới cần khai với lõi bốn thứ: `codes` (số mã nước), `max` (số nước nhiều nhất), `width` (1 hoặc 2 ký tự mỗi nước), và `play(dãy nước)` trả về `null` nếu sai luật hoặc `{ over, winner, turn }`. Phần còn lại của game là vẽ ván (`enter`) và nhận nước đi.

## Ô ăn quan qua link

- Link: `/play/g9k-mandarin-square-capturing#match=1.<mã ván>.<các nước>`. Mỗi nước một ký tự (ô × 2 + hướng, 24 mã). Ván thử 18 nước cho link 61 ký tự; ván dài nhất (240 nước) khoảng 300 ký tự.
- Người mời đi trước và giữ hàng 1–5. Người nhận giữ hàng 7–11; bàn trên máy họ xoay nửa vòng để hàng của mình vẫn nằm phía mình, kho của mình ở dưới.
- Chọn ô rồi chọn hướng là nước đi được chốt và nhớ ngay trên máy (khác cờ caro, nơi nút Gửi mới chốt). Sỏi rải xong thì nút "Gửi nước đi" sáng lên.
- Mở link của bạn: máy chiếu lại nước bạn vừa đi rồi mới tới lượt mình.
- Điểm chỉ hiện trong ván. Không XP, không kỷ lục, không bảng xếp hạng, không gửi điểm lên máy chủ.
- Ván cũ lưu ở `g9k-match-mancala`, tách khỏi cờ caro (`g9k-match-gomoku`). Link cờ caro đã gửi vẫn đọc được: định dạng không đổi.

## Đã kiểm (30/12/2026)

- `tests/player/link-match.test.ts`: 40 ván ô ăn quan đi ngẫu nhiên đúng luật đều chạy lại được từ dãy nước, tổng điểm thô luôn 70; link có nước sai luật, nước sau khi ván xong, hay dài hơn mọi ván đều bị từ chối; lõi không chứa luật game nào.
- `tests/mobile/link-match.test.mjs` (Chrome, khung game mang đúng sandbox của trang chơi): 6/6, trong đó một bài hai điện thoại chơi ô ăn quan qua link; 5 bài cờ caro cũ vẫn qua sau khi chuyển sang khuôn chung.
- `tests/mobile/two-players.test.mjs`: 13/13 (ván 2 người cùng máy của ô ăn quan, cờ caro, cờ vua).
- Thử tay bằng hai trình duyệt giả làm hai người, 390×780 và 1280×720: chơi tới hết ván, hai máy thấy cùng tỉ số, không cuộn ngang.

## Giới hạn

- Các giới hạn ở tài liệu 153 vẫn đúng (link không ký, đổi trình duyệt mất danh sách, không tự báo tới lượt).
- **Đổi luật là hỏng ván đang chơi.** Sửa `mandarin-square-rules.js` hay `gomoku-rules.js` làm link cũ chạy lại ra thế khác hoặc bị từ chối. Khi cần đổi luật: tăng số phiên bản trong link (`1.` → `2.`) và giữ luật cũ để đọc ván cũ.
- Điểm âm hiện là 0 như game vốn có, nên tỉ số cuối có thể cộng lại hơn 70 (ví dụ 72 – 0) khi một bên vay nhiều hơn số gỡ lại.
- Chưa thử trên iPhone, Android, Safari và Messenger/Zalo thật. Chưa thử trên trang `/play` thật của bản dựng Next (mới thử trên trang bọc có cùng sandbox).
- Trang wiki và bài hướng dẫn của Ô ăn quan chưa nhắc tới cách chơi qua link.

## Bước sau

Đã làm 30/12/2026: cờ vua và nút "Đi lại", xem [156](156-co-vua-qua-link.md). Từ đó `width` nhận cả 3, và hai số đếm `invite`/`finish` ghi lúc gửi link chứ không ghi lúc đặt quân. Còn lại: xem lại ván từng nước từ dãy nước đi.
