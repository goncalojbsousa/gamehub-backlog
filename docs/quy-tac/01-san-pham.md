# 01 · Sản phẩm: Game9K là gì

## Một câu

**Game9K là cổng game HTML5 miễn phí cho người Việt, kiểu Poki/CrazyGames: chỉ đưa lên những game thật tốt, một chạm là chơi, chơi được trên điện thoại, chơi một mình hay cùng bạn bè và gia đình.**

Địa chỉ đang chạy: https://game9khub.vercel.app (định hướng tên miền Game9K.com).

## Luật

| # | Luật | Ghi chú |
| --- | --- | --- |
| P1 | **Game9K là cổng tuyển chọn, không phải xưởng làm game.** Việc chính là chọn game tốt và cổ vũ game thủ, studio. | Game tự làm (`public/g/`) chỉ là ngoại lệ ít ỏi, phải qua skill `game9k-own-game-quality`. |
| P2 | **Game đi trước.** Trang chủ là kệ game. Hành trình, nhóm, sự kiện chỉ là lý do để quay lại, không bao giờ chắn đường vào game và không hiện khi đang chơi. | Thước đo: lượt chơi mỗi người và tỉ lệ quay lại tăng, tỉ lệ bấm vào game không giảm. |
| P3 | **Một chạm là chơi.** Không bắt đăng ký trước khi chơi; khách có danh tính tạm, đăng nhập sau để giữ tiến trình. | |
| P4 | **Điện thoại trước.** Mọi trang phải đẹp ở 390×844 và tận dụng màn hình máy tính 1440×900. | Skills `game9k-mobile-check`, `game9k-screen-space`. |
| P5 | **Nhanh và nhẹ** trên điện thoại tầm trung, mạng 4G. Có ngân sách JS cho từng trang. | Skill `game9k-fast-load`, lệnh `npm run perf:budget`. |
| P6 | **Không dùng mẹo thao túng (dark pattern).** Không tự phát game kế tiếp, không ép chuỗi ngày, không thông báo gây áp lực. | Skill `game9k-player-delight`. |
| P7 | **Tiến sĩ chỉ thẩm định game.** Họ xác nhận game có giá trị, không chèn câu đố, thẻ kiến thức hay bài học vào lúc chơi. Khi chơi chỉ có game. | `docs/nghiep-vu/17-tien-si-xac-nhan-game.md` |
| P8 | **Học bằng mắt, không bằng bài kiểm tra.** Kiến thức đến qua cảnh 3D (gió, mây, mưa, quỹ đạo), không quiz, không sổ ghi chép. | |
| P9 | **Slogan:** "Một thế giới trong tim hay trong đầu". Trong tim là chơi game (trí tưởng tượng), trong đầu là học (hiểu thế giới thật), hai bên song hành. | Không dùng cách gọi "thế giới trong lọ". |
| P10 | **Tuyên ngôn người sáng lập** (St 1,31, "Một chạm là chơi") chỉ đặt ở `/about`, chân trang, đầu trang Studio và Playground. Không đặt ở trang chủ, popup hay lúc chơi. Cổng vẫn trung lập. | `docs/north-star-charter.md` |

## Người dùng chính

- Game thủ Việt mọi lứa tuổi, nhiều người chơi bằng điện thoại, trong trình duyệt Zalo/Facebook.
- Nhóm bạn và gia đình (bố mẹ chơi cùng con).
- Studio game nhỏ cần người chơi đầu tiên và số liệu thật.

## Kho game hiện có (17/12/2026)

- Khoảng 2.177 game tuyển chọn trong `src/data/playcombo-games.json` cùng game studio nộp qua `/studio/submit`.
- Khoảng 16 game tự làm trong `public/g/` (Lật thẻ trí nhớ, Tính nhẩm 60 giây, Ghép số 2048, Ô ăn quan, Cờ caro, Rắn săn mồi, Dò mìn, Xe ủi tuyết, Đấu pháo tuyết…).
- Đã bỏ phần danh sách game PC/console lấy từ IGDB; chỉ giữ khối "Game đáng chờ".
