# 110 · Đoàn Tàu Thời Gian

Trạng thái (24/12/2026): đã vào main (PR #378). Phiên điều phối báo chủ dự án đã duyệt và sẽ áp migration sau khi gộp. Chip gợi ý và bản lưu theo tài khoản làm ở PR sau đó.

| | |
| --- | --- |
| Mã game | `g9k-time-train`, chơi ở `/play/g9k-time-train`, file ở `public/g/time-train/` |
| Thể loại | Xếp mốc lịch sử theo thứ tự thời gian |
| Môn, tuổi | Lịch sử, hợp nhất từ 10 tuổi. Nhãn tuổi trong kho là ALL vì không có gì phải chặn |
| Kỹ năng | LOGIC, phụ MEMORY |
| Mã và hình | Viết mới, vẽ mới bằng code. Không dùng thư viện, không dùng mã hay dữ liệu Wikitrivia. Mặt Chip là hình chuẩn của Game9K. Font SIL OFL 1.1 |

Nguồn từng năm: [110b](110b-nguon-doan-tau-thoi-gian.md).

## 1. Cổng 1: vì sao làm game này

Chủ dự án chọn ngày 23/12/2026, từ [báo cáo game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md).

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 68 | iCivics hơn 200 triệu lượt chơi cộng dồn; Wikitrivia, cùng cơ chế, lan rộng đầu năm 2022. Báo cáo ghi đây là đề xuất có bằng chứng nhu cầu **yếu nhất** trong mười game |
| Khoảng trống (0,25) | 95 | Kho chưa có game lịch sử. Tra trên Poki (đường dẫn game) và CrazyGames (nhãn history, quiz, train) ngày 23/12/2026: không thấy game xếp mốc thời gian |
| Điểm, kỷ lục, Thách bạn (0,20) | 82 | Đường dài có điểm mở; chuyến của ngày chung đề |
| Làm đẹp trong một đợt (0,15) | 82 | Một cảnh tàu, 54 tranh vẽ bằng code |

G = 0,40·68 + 0,25·95 + 0,20·82 + 0,15·82 = **79,7**. Chưa có số liệu của chính Game9K.

## 2. Cách chơi

Chip lái tàu về phía hôm nay. Bên trái là xưa hơn, bên phải là gần đây hơn. Kéo toa đang đợi vào giữa hai toa, hoặc chạm dấu + giữa chúng. Tàu dài thì chạy tiếp ở hàng dưới, qua đường hầm.

- Đúng: biển năm lật ra, tàu nhả khói, có điểm.
- Sai: toa lắc nhẹ rồi **tự chạy về đúng chỗ**, game nói "Muộn hơn chút nữa" hay "Sớm hơn chút nữa". Không mất lượt.
- Sau mỗi toa là một câu kể về mốc đó. Không hẹn giờ, đọc xong mới bấm tiếp.

| Chế độ | Luật |
| --- | --- |
| Ba tuyến: Phát minh, Thế giới, Việt Nam | Mỗi tuyến 6 ga, mỗi ga 5 đến 8 toa, ga sau có mốc sát nhau hơn. Luôn mở sẵn một ga phía trước |
| Chuyến hôm nay | 8 toa giống nhau cho mọi người (giờ Việt Nam), ít nhất 2 toa mỗi tuyến. Chỉ lần chạy đầu được tính; chạy lại cho vui. Nút chép kết quả chỉ có ngày, điểm và các ô đúng, lệch |
| Đường dài | 3 đèn, lệch một toa thì tắt một đèn. Đủ 8 toa là tàu tới ga: giữ lại 2 toa, thắp lại một đèn, mốc sau sát nhau hơn |
| Hai người | Thay lượt trên một máy, mỗi bạn 6 toa |

**Gợi ý:** gạch bỏ khoảng một nửa số chỗ sai, toa đó còn 50 điểm.

**Cùng năm:** năm 1789 có cả Ngọc Hồi – Đống Đa và Cách mạng Pháp. Xếp toa nào trước cũng đúng.

## 3. Lượt và điểm

- Mở một chuyến là `round_start`. Tới ga cuối là `round_end` có điểm. Bỏ giữa chừng hay chạy lại chuyến của ngày: `round_end` không điểm. **Hai người cùng máy: không báo gì** cho Game9K, nên không XP, không kỷ lục, không bảng xếp hạng ([tài liệu 98](98-hai-nguoi-cung-may.md)).
- Điểm một toa: 100, thêm 20 cho mỗi toa đúng liên tiếp trước đó, nhiều nhất 200. **Cao hơn là tốt hơn** (`DESC`).
- Kỷ lục chung của game gần như luôn đến từ Đường dài, tối đa khoảng 10.000 điểm.
- Sao ở ga: 3 khi không lệch và không dùng gợi ý; 2 khi lệch và gợi ý cộng lại tối đa 2; còn lại 1.

## 4. Nội dung

54 mốc, mỗi tuyến 18. Chọn mốc có năm rõ, bỏ mốc còn tranh luận; hai mốc ước chừng ghi dấu "~" (Giza, sách in Gutenberg).

- Các trận trong lịch sử Việt Nam viết một câu, nêu ai, ở đâu, kết quả. Tranh là cọc sông, thuyền, hoa đào, hoa ban, Dinh Độc Lập; không có cảnh đánh nhau, không có người bị thương.
- Không bình luận chính trị. Câu chữ theo cách gọi trong sách giáo khoa.
- Tôn giáo: chỉ có một chỗ, sách in của Gutenberg là một bộ Kinh Thánh, viết như một sự kiện in ấn. Không đố về đức tin (A6).
- Tranh không dùng huy hiệu của tổ chức nào.

## 5. Sổ học tập và Chip gợi ý

- **Sổ thời gian** trong game: 54 mục, mục nào đã gặp mới hiện.
- `notes.js` theo chuẩn [tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md): 54 `found` và 6 `tips`, đúng trần 60 mục một game. **Muốn thêm mốc mới thì phải nâng trần hoặc gộp mục.**
- Game gọi `G9K.learn(id)` khi toa vào tàu, nên mục đã gặp có trong sổ chung `/me/notebook`.
- **Chip gợi ý** (`chip-coach.js`): lệch lần hai cùng kiểu, hoặc ba lần liền, thì Chip hỏi một câu gợi mở (năm TCN đếm lùi, thứ này cần gì có trước, nhìn vật liệu, đoán thế kỷ, bắt đầu từ toa chắc chắn). Đứng yên 30 giây cũng được hỏi, khi hàng ray cuối còn trống. Chip đứng ngay trên sân ga, không che toa đang chờ. Mẹo đã nghe nằm ở tab "Chip mách" trong sổ.
- Sửa `notes.js` xong thì chạy `node --import tsx tools/learn/build-notes.mts`.

## 6. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/time-train/`, chụp lại bằng `node tools/games/time-train-shots.mjs`.

Phong cách: áp phích đường sắt cổ điển. Bảy màu: chàm, kem, đỏ son, vàng mù tạt, xanh két, xanh dương, tím mận. Mỗi hàng ray là một thời: sáng ở sa mạc xưa, trưa ở thị trấn cối xay, tối ở thành phố có cầu treo.

**So với game cùng loại** (23/12/2026, chỉ xem, không chép). Không có game xếp mốc thời gian nào trên Poki hay CrazyGames để đặt cạnh, nên so với nhóm đố kiến thức và nhóm tàu hoả. Mạng của phiên chặn máy chủ chạy game của hai cổng: xem được **ảnh bìa** của Google Feud, The Impossible Quiz, Trivia Crack, đố cờ, Where Is Your Country trên Poki và **màn tải** của Train Adventure trên CrazyGames; **chưa xem được cảnh chơi bên trong** của game nào.

| | Nhóm đố và tàu trên hai cổng | Game này |
| --- | --- | --- |
| Ảnh bìa | Đa số là chữ to hoặc biểu tượng phẳng trên nền một màu | Chip lái đầu tàu, toa có tranh, trời từ sáng sang tối; không chữ, rõ khi nhỏ |
| Nhân vật | Ít game có nhân vật chính | Chip ở trong mọi khung hình |
| Độ nặng | Train Adventure báo tải 50 MB | 133 kB |
| Chiều sâu hình | Train Adventure có ánh sáng, hiệu ứng kiểu 3D: hơn ở độ hoành tráng | 2D phẳng, nét viền, cùng một hệ |

Tự chấm cổng 2: **8/10**. Đạt so với nhóm đố kiến thức; phần cảnh chơi thì chưa đủ căn cứ để kết luận.

- **Được:** 54 tranh cùng một nét với Chip; ba phong cảnh theo thời; biển năm lật, toa chui hầm sang hàng dưới, tàu chạy khỏi ga; không gì bị cắt ở sáu cỡ màn hình, có test.
- **Còn yếu:** (1) đầu chuyến, hai hàng ray dưới còn trống; (2) chưa có nhạc nền, còi tàu là tiếng còi dùng chung; (3) tên toa trên điện thoại 13,5 điểm ảnh, dưới mốc 14 của cổng 2 một chút để vừa hai dòng; (4) Chip chưa đổi nét mặt khi đúng hay lệch; (5) chưa có người thật chơi thử.

## 7. Kỹ thuật

- `facts.js`: 54 mốc. `core.js`: luật, chọn toa, chuyến của ngày. `art.js`: hình. `notes.js`: sổ học tập. `text.js`: chữ màn hình. `game.js`: màn hình, kéo thả, tàu chạy.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 133 kB, 59 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU. Chưa đo trên điện thoại thật.
- **Bản lưu** ([tài liệu 100](100-ban-luu-toan-cuc.md)): `{ v, stars, day, long, met, plays, now }` qua `G9K.load`/`G9K.save`. Bản cũ ở khoá `g9k_time_train_v1` được đưa lên một lần. `progress` là tổng sao × 100 + số toa đã gặp.
  - `now` là **chuyến đang dở**: hạt giống và các chỗ đã chọn, không ghi điểm. Mở lại thì `resume()` trong `core.js` xếp lại từng toa theo luật, nên điểm, đèn và gợi ý đã dùng đều đúng như lúc rời đi; dữ liệu sai thì bỏ.
  - Vào lại là thấy đúng toa đang chờ, hoặc đúng lời đáp đang hiện. Lượt tính điểm chỉ bắt đầu ở thao tác đầu tiên.
  - Chuyến hai người không lưu và không đụng tới chuyến một người đang dở. Chuyến của ngày hôm trước không mở lại. Mở một chuyến mới mà chưa xếp toa nào thì chuyến dở vẫn còn.
  - Nút **Tuỳ chọn** ở màn chờ: bật tắt Chip gợi ý, chơi lại từ đầu (có hỏi lại, giữ kỷ lục và sổ), mở lại bản trước đó.
- Hoạt ảnh dùng transform; tự dừng khi chuyển tab. Tôn trọng giảm chuyển động.
- Bàn phím: mũi tên chọn chỗ, Enter đặt toa, H gợi ý, Esc về sân ga.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- **Chưa nằm trong trang Game giáo dục.** Môn Lịch sử (`history`) cần ít nhất hai game (`tests/player/page-end.test.ts`), mà kho chưa có game thứ hai hợp. Đã lọc toàn bộ `playcombo-games.json` theo tên và mô tả ngày 23/12/2026: đa số chỉ mượn chủ đề cổ đại cho ghép 3, bắn bóng, mạt chược. Hai game đáng xét đã mở thử: *Senet* (trò cờ Ai Cập cổ) đi theo số gieo được, luật A2 không cho lên trang chủ, nơi có kệ này; *Ancient Wonders Jigsaw* chỉ ghép tranh, không có mốc hay sự kiện, và hiện màn chặn quảng cáo trước lượt đầu. Địa lý là môn riêng (PR #376).
- Test: `tests/player/time-train.test.ts` (có test bắt mọi năm trong game phải khớp tài liệu 110b), `tests/mobile/time-train.test.mjs`, `tools/db-test/own_game_time_train.test.sql`.
- Migration `20261223172000_own_game_time_train`: một dòng `GameCuration`.

## 8. Việc còn lại

1. Người có sách giáo khoa hiện hành đối chiếu 18 mốc Việt Nam; tiến sĩ xem 110b.
2. Vài người thật chơi thử, nhất là trẻ 10 đến 12 tuổi.
3. Áp migration sau khi gộp.
4. Mở môn Lịch sử khi có game lịch sử thứ hai.
