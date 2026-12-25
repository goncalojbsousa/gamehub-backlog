# 109 · Chip Ra Lệnh

Trạng thái (23/12/2026): xong trên nhánh `claude/command-car`, **chờ chủ dự án duyệt ảnh**. Một migration, **chưa áp lên Supabase**.

| | |
| --- | --- |
| Mã game | `g9k-command-car`, chơi ở `/play/g9k-command-car`, file ở `public/g/command-car/` |
| Môn | Tin học (môn mới trong `src/data/education.ts`), từ 7 tuổi |
| Kỹ năng | LOGIC, phụ MATH |
| Mã và hình | Viết mới, vẽ mới bằng code. Mặt Chip lấy từ `docs/brand/chip-fox/`. Không dùng thư viện. Font SIL OFL 1.1 |

Nguồn kiến thức: [109b](109b-nguon-chip-ra-lenh.md).

## 1. Cổng 1: vì sao làm game này

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| Scratch | 135 triệu tài khoản, 164 triệu dự án (7/2024) | [Báo cáo game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md) |
| Craftomation 101 trên Poki | 13.403 phiếu, 4,27/5 (tự mở trang 23/12/2026) | [Poki](https://poki.com/en/g/craftomation-1) |
| Kho Game9K | Chưa có game lập trình nào | Báo cáo trên |

**G = 0,40·78 + 0,25·95 + 0,20·72 + 0,15·78 = 81,1.** Điểm từng mục là đánh giá, không phải số đo. Điểm yếu: trên cổng giải trí, nhu cầu nhỏ hơn nhiều so với Scratch.

## 2. Thư viện: đã xét Blockly và Blockly Games, không dùng

| | Blockly 13.5.1 | Blockly Games |
| --- | --- | --- |
| Giấy phép (đọc tệp LICENSE thật) | Apache-2.0 | Apache-2.0 |
| Tải | Lõi 182 kB và chữ Việt 12 kB gzip; trang thử nhỏ nhất tải 206 kB | Chưa đo: phải build cả bộ |
| Mở trang thử, CPU chậm 6 lần | 0,68 giây, trong đó dựng vùng ghép 0,33 giây | |
| Khối trong khung 357×592 | **Cao 30 px**, dưới mức 44 px của ta | |

Về dung lượng thì Blockly **vừa** ngân sách 1 MB. Lý do không dùng là cách chơi:

- khối mặc định thấp hơn ngón tay; phóng to thì vùng ghép cuộn hai chiều, cộng thêm khay khối bên trái, không còn chỗ trên điện thoại cầm dọc;
- hình khối là dáng quen của Scratch và Blockly, muốn có hình riêng phải viết lại bộ vẽ;
- game chỉ cần 8 loại khối. Phần tự viết (`blocks.js`) nặng khoảng 5 kB gzip.

## 3. Cách chơi

Kéo hoặc chạm khối để xếp lệnh, bấm Chạy, xe tự hành của Chip làm theo. Lấy hết mẫu đá rồi **dừng đúng** ở trạm.

| Nơi | Học | Khối mới | Số khối ít nhất của 7 màn |
| --- | --- | --- | --- |
| Sân tập | Trình tự | Đi tới, Rẽ trái, Rẽ phải | 2, 5, 6, 8, 8, 11, 12 |
| Mặt Trăng | Vòng lặp, lặp lồng | Lặp 2 đến 9 lần | 2, 5, 4, 5, 4, 8, 7 |
| Sao Hoả | Điều kiện | Lặp tới trạm, Nếu, Nếu – không | 2, 4, 4, 6, 5, 5, 7 |
| Chiều Sao Hoả | Hàm | Khung A, Gọi A | 8, 13, 8, 8, 7, 8, 9 |

- **"Không cách nào gọn hơn" là điều đã chứng minh**, không phải ước đoán. `tools/games/command-car-solve.mjs` xét mọi chương trình ngắn hơn bằng một bộ chạy viết riêng: hai đoạn lệnh đưa xe đi giống hệt nhau từ mọi vị trí thì chỉ giữ một. Test chạy lại phép này cho cả 28 màn.
- **Việc của ngày:** sinh từ số ngày (giờ Việt Nam), viết chương trình trước rồi dựng đường quanh vết bánh xe nên luôn giải được; test 3.650 ngày. Ở đây game chỉ nói "gọn bằng cách của Chip", vì chưa chứng minh ít nhất.
- **Tìm lỗi:** khối đang chạy sáng viền vàng, khối sai viền đỏ, vòng lặp hiện số vòng. Nút "Từng lệnh" chạy từng bước.
- **Gợi ý:** lần một là một câu, lần hai vẽ đường đi trên bàn. Không đưa sẵn chương trình.
- Xong màn, người chơi xem chương trình của mình bằng JavaScript.
- Mở sẵn hai màn sau màn chưa giải. Cả bốn nơi vào được ngay.

**Lượt và điểm:** mở màn là `round_start`; tới trạm là `round_end` có điểm; bỏ dở là `round_end` không điểm. Điểm = 100 × số khối ít nhất, trừ 40 mỗi khối dư, trừ 30 mỗi gợi ý, thấp nhất 10; **cao hơn là tốt hơn**. Chạy thử sai không bị trừ. Gửi thẳng số khối thì màn đầu (2 khối) mãi là kỷ lục. Mặt trái: kỷ lục tối đa của các màn là 1.300 điểm, ở màn 4-2. Sao: 3 khi gọn nhất và không gợi ý, 2 khi dư tối đa 2 khối.

## 4. Chip, sổ và bản lưu

- Chip ngồi lái xe, quay mặt theo hướng xe.
- **Chip gợi ý khi kẹt** ([tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md)): sai lần hai cùng kiểu, ba lần liền, hoặc đứng yên 40 giây thì Chip nói một câu ở vùng trời phía trên bàn. Sáu kiểu gợi ý, 5 mẹo và 5 điều tìm ra, vào tab "Chip mách" và sổ chung `/me/notebook`. Sửa `notes.js` xong thì chạy `tools/learn/build-notes.mts`.
- **Bản lưu** ([tài liệu 100](100-ban-luu-toan-cuc.md)): sao và số khối từng màn, việc của ngày, kỷ lục sao, và **chương trình đang ghép dở**. `progress` là tổng số sao (tối đa 84). Vào lại là thấy đúng chương trình cũ; lượt chỉ bắt đầu ở thao tác đầu tiên. Việc của ngày hôm trước thì không mở lại. Luật kiểm tra nằm ở `tidy()` và `resume()` trong `core.js`.
- **Nút Tuỳ chọn** ở màn chờ: bật tắt Chip gợi ý, chơi lại từ đầu (có hỏi lại, giữ kỷ lục), mở lại bản trước đó. Tốc độ chạy nhanh là cài đặt của máy, không nằm trong bản lưu.

## 5. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/command-car/`, chụp lại bằng `node tools/games/command-car-shots.mjs`.

**So với game cùng loại** (chỉ xem, không chép): đã xem ảnh bìa Craftomation 101 (Poki) và Robotik (CrazyGames, 1.628 phiếu, game robot đi lưới, không hẳn là lập trình). **Chưa xem được cảnh chơi bên trong hai game**, nên phần so cảnh chơi chỉ là tự đánh giá.

| | Craftomation 101, Robotik | Game này |
| --- | --- | --- |
| Bìa | Nét tay, tông trầm, một nhân vật; Robotik có chữ to | Chip lái xe rất to, ba khối lệnh màu, rõ khi nhỏ, không chữ |
| Nhân vật | Robot không quen mặt | Chip có nét mặt: vui, ngạc nhiên, chớp mắt |

- **Được:** bàn nghiêng có chiều sâu; bốn nơi, bốn ánh sáng; xe quay mượt mọi góc, để vết bánh; mọi hình vẽ theo mật độ điểm ảnh.
- **Còn yếu:** (1) không có nhạc nền, chỉ có tiếng động chung; (2) trên máy tính, vùng ghép còn trống khi chương trình ngắn; (3) ở khung 357×592, màn có khung A phải cuộn khi chương trình dài; (4) chưa có người thật chơi thử, nhất là trẻ 7 đến 9 tuổi.

## 6. Kỹ thuật

- `core.js` luật và màn · `blocks.js` khối kéo thả · `art.js` hình · `text.js`, `notes.js` chữ · `game.js` màn hình.
- Kéo không giật: đo trang một lần lúc nhấc khối, sau đó chỉ đổi `transform` của khối bay và vạch chỉ chỗ thả.
- Độ nặng: tải 130 kB, 60 khung hình/giây khi CPU chậm 6 lần và không GPU (`src/data/own-game-weights.json`). Chưa đo trên điện thoại thật.
- Bàn phím: ↑ ← → thêm lệnh, Space chạy, S từng lệnh, Z lùi, Delete bỏ khối đang chọn.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game và tên môn có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/command-car.test.ts`, `tests/mobile/command-car.test.mjs`, `tools/db-test/own_game_command_car.test.sql`.
- Migration `20261223170000_own_game_command_car`: một dòng `GameCuration`.

**Môn Tin học:** thêm môn `computing` vào kệ giáo dục, gồm game này và Chip Thám Tử Qua Sông (sổ của game đó giải thích cách máy tính tìm đường ngắn nhất), vì luật kệ đòi mỗi môn ít nhất hai game.

## 7. Việc còn lại

1. Chủ dự án duyệt ảnh, tên game và môn Tin học.
2. Vài trẻ chơi thử, xem kỹ bốn màn đầu và màn đầu của mỗi nơi.
3. Tiến sĩ xem 109b.
4. Áp migration sau khi gộp.
