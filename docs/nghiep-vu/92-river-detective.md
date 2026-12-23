# 92 · Chip Thám Tử Qua Sông

Trạng thái (23/12/2026): xong trên nhánh `claude/river-crossing`, **chờ chủ dự án duyệt ảnh**. Tên do chủ dự án chọn ngày 23/12/2026, theo tin của phiên điều phối. Có một migration, **chưa áp lên Supabase**.

| | |
| --- | --- |
| Mã game | `g9k-river-detective`, chơi ở `/play/g9k-river-detective`, file ở `public/g/river-detective/` |
| Thể loại | Câu đố qua sông, một thể loại dân gian có từ ít nhất thế kỷ 9 |
| Kỹ năng | LOGIC, phụ MATH |
| Mã và hình | Viết mới, vẽ mới bằng code. Mặt Chip và gia đình là hình có sẵn của Game9K (`docs/brand/chip-fox/gia-pha/`). Không dùng thư viện. Font SIL OFL 1.1 |

Nguồn kiến thức: [92b](92b-river-detective-sources.md).

## 1. Cổng 1: Vì sao làm

Chủ dự án gửi một ảnh câu đố qua sông đang lan truyền, theo tin của phiên điều phối. Game không dùng ảnh, nhân vật hay chữ của ảnh đó.

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| River Crossing – Logic Puzzles (Wavvy Labs), Google Play | Hơn 10 triệu lượt cài, khoảng 53 nghìn đánh giá, điểm 4,38 đến 4,57 tuỳ nguồn | [AndroidRank](https://www.androidrank.org/application/river_crossing_logic_puzzles/com.androyal.rivercrossing.complete), [AppBrain](https://www.appbrain.com/dev/Wavvy+Labs/), [AppGoblin](https://appgoblin.info/apps/com.androyal.rivercrossing.complete) |
| CrazyGames | Có "River Crossing! Puzzle Adventure", 7,8 điểm từ 714 lượt đánh giá (560 thích, 154 không thích), ra tháng 10/2026. Tự mở trang ngày 23/12/2026; con số 46 lượt trong tin giao việc đã cũ hoặc nhầm | [CrazyGames](https://www.crazygames.com/game/river-crossing-puzzle-adventure) |
| Poki | Sơ đồ trang có 1.553 game, không đường dẫn nào là game qua sông (tự kiểm ngày 23/12/2026, theo tên đường dẫn) | [Poki](https://poki.com/en/sitemaps/games.xml) |
| Việt Nam | "Qua Sông IQ" (27 màn) và "Qua Sông Phá Án" | [App Store](https://apps.apple.com/us/app/qua-song-iq/id909868070) |

Trừ CrazyGames và Poki, số liệu đọc qua trích đoạn kết quả tìm kiếm vì mạng của phiên chặn các trang còn lại. **Chưa có** số liệu của chính Game9K.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 80 | Một app hơn 10 triệu lượt cài. Đó là app điện thoại nhiều năm tuổi, chưa phải số liệu web |
| Khoảng trống (0,25) | 90 | Kho Game9K chưa có game nào cùng loại; trên web rất ít |
| Điểm, kỷ lục, Thách bạn (0,20) | 75 | Số lượt so được với lời giải tốt nhất, thách bằng mã; nhưng ai giải tối ưu cũng bằng điểm nhau |
| Làm đẹp trong một đợt (0,15) | 80 | Một cảnh sông, nhân vật vẽ bằng code |

G = 0,40·80 + 0,25·90 + 0,20·75 + 0,15·80 = **81,5**. Điểm từng mục là đánh giá, không phải số đo.

**Đã có app cùng ý thám tử:** "Qua Sông Phá Án" ([App Store](https://apps.apple.com/us/app/id1426179210), WePlay VN), người chơi là thám tử điều tra vụ án. Phiên này chỉ đọc được phần giới thiệu trong kết quả tìm kiếm, **chưa xem được màn chơi hay hình của app**. Game này khác ở chỗ: không có vụ án, "vụ" chỉ là câu đố; nhân vật là Chip và thú vật của Game9K; tên vụ, số cân và hình tự đặt, tự vẽ; có bộ giải, đò của ngày và mã thách bạn.

## 2. Khung chuyện và luật chơi

Chip là thám tử nhí, có kính lúp và sổ ghi chép. Mỗi màn là một "vụ" có tên riêng, ví dụ "Con sói và chú dê", "Chiếc đèn qua cầu đêm". Không tội phạm, không nạn nhân, không ai bị bắt; test chặn các chữ này.


Chạm nhân vật để lên hoặc xuống đò, chạm đò để chèo. Chèo sai luật thì đò lắc nhẹ, game nói lý do, không mất lượt.

| Chương | Màn | Luật |
| --- | --- | --- |
| Cân nặng | 12 | Đò có mức kg và 4 chỗ. Ai cũng biết chèo, đò trống thì không đi |
| Trông nhau | 8 | Chip chèo, chở thêm 1 hoặc 2. Có cặp không để ở riêng. Chip chèo một mình được |
| Cầu đêm | 8 | Nhiều nhất hai bạn, luôn mang đèn, tính phút theo bạn chậm hơn. Không có đồng hồ thật |

- **Số lượt ít nhất:** Cân nặng 3, 5, 7, 9, 5, 7, 7, 9, 11, 9, 13, 17. Trông nhau 3, 7, 7, 5, 7, 9, 7, 13. **Số phút ít nhất:** Cầu đêm 8, 16, 18, 20, 22, 24, 36, 28.
- Màn Cân nặng 4 và Trông nhau 2 là hai bài cổ trong sách của Alcuin. Các bài còn lại tự đặt số.
- **Đò của ngày:** câu đố cân nặng sinh từ số ngày (giờ Việt Nam), 7 đến 13 lượt, 5 hoặc 6 con thú. Không có chuỗi ngày, không đếm ngược. Test giải thử 3.650 ngày liền.
- **Câu đố mới:** cùng cách sinh, chơi bao nhiêu cũng được.
- Mở sẵn hai màn phía sau màn chưa giải, nên không ai bị kẹt ở một câu.
- Nút Lùi, Lại, Gợi ý. Gợi ý làm sáng những bạn nên đi lượt này, tính từ đúng tình huống đang chơi.

**Bộ giải** (`core.js`) đi theo chiều rộng; riêng cầu đêm tính theo phút (Dijkstra). Test so với một bộ giải thứ hai viết cách khác, và với công thức đã biết của bài cầu đêm. Câu đố trong ảnh của chủ dự án ra đúng 9 lượt.

**Sổ thám tử:** nguồn gốc câu đố và cách máy tính tìm đường ngắn nhất.

**Thách bạn:** mã 7 ký tự chứa câu đố và kết quả của người gửi, sai một chữ là game báo. Mã không chứa thông tin người chơi.

## 3. Lượt chơi và điểm

- Mở một câu đố là `round_start`, sang hết bờ là `round_end` có điểm. Bỏ giữa chừng thì `round_end` không điểm.
- Sao: 3 khi đi tối ưu và không dùng gợi ý; 2 khi dư tối đa 2 lượt (cầu đêm: 20% số phút); còn lại 1.
- **Điểm gửi đi, cao hơn là tốt hơn:** 100 × số lượt của lời giải tối ưu, trừ 40 mỗi lượt dư (cầu đêm: trừ 10 mỗi phút dư), trừ 30 mỗi lần gợi ý, thấp nhất 10.

**Vì sao không gửi thẳng số lượt:** Game9K giữ một kỷ lục cho cả game. Gửi số lượt thì màn 1 (3 lượt) mãi là kỷ lục và không ai phá được. Điểm quy đổi vẫn giữ đúng ý "ít lượt hơn là tốt hơn" trong từng câu đố, và khớp với `DESC` trong yêu cầu migration. Mặt trái: kỷ lục tối đa 1.700 điểm, ở màn Cân nặng 12.

## 4. Chip trong game

Chip chèo đò ở chương Trông nhau, là nhân vật trên thuyền. Bong bóng gợi ý của Chip chỉ hiện trong ba lượt đầu và lần đầu gặp mỗi chương, theo luật P15.

## 5. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/river-detective/`, chụp lại bằng `node tools/games/river-detective-shots.mjs`.

**So với game cùng loại** (23/12/2026, chỉ xem, không chép): đã xem ảnh bìa của River Crossing! Puzzle Adventure trên CrazyGames và trang Brain Games của Poki. **Chưa xem được cảnh chơi bên trong** vì bản chạy của CrazyGames nằm ở máy chủ mà phiên này chưa vào được; vì vậy phần so cảnh chơi còn thiếu.

| | Ảnh bìa game CrazyGames | Game này |
| --- | --- | --- |
| Góc nhìn | Nhìn ngang, hai bờ ở trái và phải; trang ghi màn hình ngang | Bờ xa ở trên, bờ gần ở dưới, chơi được cả dọc và ngang |
| Nhân vật | Bác lái đò, cừu, bắp cải, sói; nét mặt rõ | Chip và 13 loài thú, cùng nét vẽ với Chip; đầu to, dễ nhận khi nhỏ |
| Biểu cảm | Hơn: cừu và bắp cải trông lo thật | Mới thêm giọt mồ hôi và run nhẹ khi bị để cạnh bạn mình sợ; nét mặt vẫn chưa đổi |
| Nước | Hơn: nước trong, thấy đáy thuyền | Sóng phẳng, có gợn trôi |
| Ảnh bìa | Có tên game bằng chữ to | Chip to ở giữa, cầm kính lúp, không chữ (luật bìa của ta) |

Nhận xét: đặt cạnh trang Brain Games của Poki, bìa của ta rõ chủ đề và không lép. So về cảnh chơi thì chưa kết luận được.

- **Được:** 21 nhân vật và đồ vật cùng một nét vẽ với Chip; bốn khung cảnh sáng, trưa, chiều, đêm; cân nằm ngay trên mạn đò; không nhân vật hay nút nào ra ngoài màn hình ở sáu cỡ, có test.
- **Còn yếu:** (1) màn sáu bạn trong khung chơi trên điện thoại (357×592): mỗi bạn rộng ít nhất 64 điểm ảnh, xếp so le, nhưng các bạn đứng sát nhau; (2) nét mặt chưa đổi khi lo; (3) trên máy tính hai bên sông còn thoáng; (4) chưa có nhạc nền, chỉ có tiếng động chung; (5) chưa có người thật chơi thử.

## 6. Tên

**Chip Thám Tử Qua Sông** (tiếng Anh: Chip the River Detective). Mã đổi từ `g9k-river-crossing` sang `g9k-river-detective` trước khi ra mắt, nên không cần chuyển hướng. Nhánh git vẫn tên `claude/river-crossing`.

## 7. Kỹ thuật

- `core.js`: luật, bộ giải, câu đố ngày, mã. `art.js`: hình. `text.js`: chữ. `game.js`: màn hình và lượt chơi.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 102 kB, 59 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU. Chưa đo trên điện thoại thật.
- Lưu trên máy ở khoá `g9k_river_detective_v1`. Không gọi mạng.
- Bàn phím: phím số chọn nhân vật, Space chèo, Z lùi, R lại, H gợi ý.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/river-detective.test.ts`, `tests/mobile/river-detective.test.mjs`, `tools/db-test/own_game_river_detective.test.sql`.
- Migration `20261223030000_own_game_river_detective`: một dòng `GameCuration`.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh.
2. So cảnh chơi với game CrazyGames, sau khi mở được `builds.crazygames.com`.
3. Vài người thật chơi thử, nhất là trẻ em ở bốn màn đầu.
4. Tiến sĩ xem 92b.
5. Áp migration sau khi gộp.
