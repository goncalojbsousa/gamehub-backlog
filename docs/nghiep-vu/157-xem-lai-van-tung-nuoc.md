# 157. Xem lại ván từng nước (30/12/2026)

Chủ dự án yêu cầu 30/12/2026. Áp cho ba game chơi qua link: Cờ caro, Ô ăn quan, Cờ vua 3D (tài liệu [153](153-choi-theo-luot-qua-tin-nhan.md), [155](155-khuon-chung-van-qua-link.md), [156](156-co-vua-qua-link.md)).

## Cách dùng

- Nút **"Xem lại ván"** hiện khi ván có từ 2 nước, lúc tới lượt mình hoặc ván đã xong. Lúc vừa đi và đang chờ gửi thì không hiện, vì hàng nút khi đó đã chật.
- Bấm vào: bàn về lúc bắt đầu, hiện thanh ⏮ ◀ "Nước n/N" ▶ ⏭ và nút **Xong**.
- Trong lúc xem lại, bàn không nhận nước đi, không có nút gửi. Ván không đổi, không gì được gửi hay đếm.
- **Xong** trả về đúng ván đang chơi (không chiếu lại nước cuối).
- Ô ăn quan: bước tới một nước thì cho xem sỏi rải (có "Tua nhanh"); lùi hoặc nhảy thì hiện ngay thế cờ. Cờ vua: nước vừa xem được tô sáng, danh sách nước bên cạnh dừng ở đúng nước đó.

## Kỹ thuật

Vì ván là một dãy nước đi, xem lại chỉ là chạy lại `n` nước đầu bằng chính bộ luật đang dùng. Không lưu thêm gì.

- `public/g/link-match-panel.js`: nút, thanh điều khiển, trạng thái đang xem tới nước nào. Game nào đưa hàm `view(m, n, forward)` thì có nút này.
- Mỗi game thêm một hàm vẽ thế cờ sau `n` nước và khoá bàn: `review` trong `gomoku.js`, `mandarin-square-capturing.js`, `chess-3d.js`.

## Đã kiểm (30/12/2026)

- `tests/mobile/link-match.test.mjs` bằng Chrome, khung game mang sandbox của trang chơi: 7/7, chạy 3 lần. Cả ba game: đi từ nước 0 tới nước cuối, chạm bàn lúc xem lại không đặt quân, bấm Xong về đúng ván, số nước lưu trên máy không đổi; thanh điều khiển vừa màn 360px, nút cao 44px.
- Chụp bàn cờ vua 3D ở 390×780 và 1440×900 lúc đang xem lại: không cuộn ngang.

## Chưa làm

- Chỉ xem lại được ván qua link. Ván với máy và ván 2 người cùng máy chưa ghi dãy nước nên chưa có.
- Chưa có tự chạy, chưa có "chơi lại từ nước này".
- Chưa thử trên iPhone, Android, Safari, và trên trang `/play` của bản dựng thật.
