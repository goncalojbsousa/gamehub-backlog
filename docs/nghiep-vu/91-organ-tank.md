# 91 · Chip Và Xe Tăng Tí Hon: game thứ hai từ các trang "Bảo vệ cơ thể" của chủ dự án

Trạng thái (22/12/2026): **chủ dự án đã duyệt ảnh, nội dung và tên "Chip Và Xe Tăng Tí Hon"** (23/12/2026), theo tin của phiên cha. Có một migration, **chưa áp lên Supabase**; phiên cha áp sau khi gộp. Cổng 2 còn thiếu bước đặt ảnh cạnh game top (mục 6). Đây là phần thứ hai của tài liệu 89; tách riêng để hai PR không sửa cùng một file.

| | |
| --- | --- |
| Mã game | `g9k-organ-tank`, chơi ở `/play/g9k-organ-tank`, file ở `public/g/organ-tank/` |
| Nguồn | `co-the-tank-camera-key.html` và `human-tank-camera-key.html` của chính chủ dự án, bản mới nhất ở `xuankhanh1612/bao-ve-co-the` (`55320ca`). Hai bản ở `ai-doctor-admin` chỉ thiếu đoạn báo điểm cho cổng cũ |
| Thể loại | Hành động giữ tuyến, chơi một mình hoặc hai người trên một máy |
| Kỹ năng | REFLEX, phụ LOGIC |
| Mã và hình | Viết lại từ đầu, hình vẽ bằng code. Mặt Chip và Em Đậu là hình có sẵn của Game9K (`docs/brand/chip-fox/gia-pha/`). Vi khuẩn và cơ quan dùng chung nhân vật với Chip Và Đội Bạch Cầu. Font SIL OFL 1.1 |

Nguồn khoa học của từng câu: [91b](91b-organ-tank-sources.md).

## 1. Cổng 1: Vì sao làm

Chủ dự án yêu cầu thêm game xe tăng ngày 22/12/2026, theo tin của phiên cha.

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| YouTube Playables, Action | 17,1% lượt chơi (ước tính bên thứ ba) | [Playables Radar](https://playablesradar.com/), theo skill `game9k-own-game-quality` |
| Hai người trên một máy | Poki có mục riêng, hơn 130 game. Không có số lượt chơi | [Poki](https://poki.com/en/two-player) |
| Xe tăng trong mê cung, chung bàn phím | Tank Trouble có phần 2 và nhiều bản làm lại trên các cổng game. **Không tìm được số lượt chơi** | [GamePix](https://gamepix.com/play/tank-trouble), [CrazyGames](https://crazygames.com/game/tank-trouble-2) |

Đọc qua trích đoạn kết quả tìm kiếm, chưa mở toàn văn. **Chưa có** số liệu của chính Game9K.

**Khoảng trống kho** (2.177 game): đã có 11 game có chữ "tank", trong đó có một game hai người. Không game nào vừa là xe tăng vừa nói về cơ thể.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 74 | Hành động và chơi hai người có số tốt; riêng game xe tăng chưa có số lượt |
| Khoảng trống (0,25) | 66 | Kho đã có game xe tăng; chủ đề cơ quan tự vệ thì chưa |
| Điểm, kỷ lục, Thách bạn (0,20) | 80 | Bàn cố định, ai cũng gặp cùng kịch bản nên so điểm được |
| Làm đẹp trong một đợt (0,15) | 78 | Dùng lại nhân vật đã vẽ, bàn chơi vẽ mới |

G = 0,40·74 + 0,25·66 + 0,20·80 + 0,15·78 = **73,8**. Từ 70 trở lên nên được làm. Hai trang gốc chấm nguyên bản là 55,3 (tài liệu 89). Điểm từng mục là đánh giá của người làm, không phải số đo.

**Khác Chip Và Đội Bạch Cầu:** game kia là sân mở, đi ăn những con đã được dán nhãn. Game này là mê cung có đường đi, phải lái, ngắm, bắn và chọn chỗ dựng khiên; điểm riêng là sáu cách tự vệ của sáu cơ quan.

**Không nhái:** không gạch vỡ, không đại bàng, không hình ô vuông điểm ảnh, không tên hay màn của game xe tăng nổi tiếng nào. Sáu bàn tự thiết kế theo dáng từng cơ quan; mô không bị phá.

## 2. Luật chơi

1. **Lái bốn hướng**: cần tròn trên màn hình, W A S D hoặc phím mũi tên. Xe tự vào giữa đường nên rẽ dễ.
2. **Giữ nút sao (Space) để bắn.** Con nào hết sức thì tan thành bong bóng.
3. **Dựng khiên (E):** chắn ngang ô phía trước. Vi khuẩn phải gặm hết khiên mới đi tiếp. Có 3 khiên, dùng xong mỗi 6 giây hồi một cái.
4. **Cơ quan tự vệ (Q):** bắn đủ 14 con thì dùng được một lần.
5. **Bong bóng dính** hoặc đụng vi khuẩn thì xe kẹt khoảng một giây. Xe không bao giờ hỏng.
6. **Cơ quan có 5 tim.** Một con tới nơi mất 1 tim, cả đàn mất 2. Hết tim thì lượt kết thúc.
7. **Hai hàng trên cùng là chỗ của vi khuẩn**, xe không qua vạch chấm. Nhờ vậy không ai đứng chờ sẵn ở cửa.
8. Mỗi cơ quan có ba đợt rồi một đàn lớn, xong thì sang cơ quan kế.

**Không có gì phụ thuộc may rủi**, có test.

| Cơ quan | Tự vệ thật | Trong game |
| --- | --- | --- |
| Phổi | Lông mao quét lớp nhầy | Đẩy mọi con ngược về |
| Dạ dày | Axit | Mọi con yếu đi, trừ H. pylori |
| Thận | Dòng nước tiểu | Cuốn mọi con ngược về, mạnh hơn phổi |
| Gan | Tế bào Kupffer | Bắt năm con ở gần nhất |
| Tim | Lớp lót trơn (nội tâm mạc) | Mọi con đi rất chậm trong 6 giây |
| Não | Hàng rào máu – não | Não an toàn 6 giây, khiên lành lại |

| Từ bản gốc | Trong game mới |
| --- | --- |
| Xe tăng nhìn từ trên, cơ quan ở giữa cạnh dưới | Giữ nguyên |
| Sáu hệ cơ quan | Giữ, mỗi nơi một bàn riêng thay cho một bàn chung |
| Tường có tên bộ phận, bắn vỡ được | Mô không vỡ, để không "bắn hỏng" chính cơ quan |
| Giữ khiên quanh xe, nhặt lợi khuẩn thì có khiên tự động | Khiên đặt xuống đường |
| Năm "Boss" xe tăng đi ngẫu nhiên | Vi khuẩn, virus thật đi tìm đường tới cơ quan |
| Một người, cùng đội, đấu nhau | Giữ cả ba; đối thủ là Thuyền trưởng Vi khuẩn |

**Đã bỏ:** camera và nhận cử chỉ, Tailwind CDN, đăng nhập, mọi phần crypto, chữ "tử trận", "bị phá hủy", "ung thư".

## 3. Lượt chơi và điểm

- `round_start` khi bấm Chơi, `round_end` khi hết tim, khi xong cả sáu cơ quan, hoặc khi bấm "Dừng ở đây và ghi điểm".
- **Điểm:** 10 đến 20 mỗi con, 150 cho cả đàn, nhân với chuỗi tới 5 lần; cộng 60 cho mỗi tim còn lại khi xong một cơ quan. Cao hơn là tốt hơn.
- Bắt đầu từ cơ quan sau thì ít điểm hơn. Có test.
- **Hai chế độ hai người không gửi điểm.**

Đo bằng người chơi máy (`node tools/games/organ-tank-sim.mjs`). **Chưa thử với người thật.**

| Tay nghề máy | Kết quả |
| --- | --- |
| 0 (nghĩ chậm) | 3 cơ quan, 3.910 điểm, 8 phút |
| 0,2 | 3 cơ quan, 4.195 điểm, 7 phút |
| 0,4 | 5 cơ quan, 8.075 điểm, 11 phút |
| 1 | 5 cơ quan, 8.215 điểm, 10 phút |
| Đứng yên | 0 cơ quan, 37 giây |
| Hai máy cùng đội, giỏi | cả 6 cơ quan |

Đấu nhau: máy nghĩ chậm nhất thua, từ mức 0,4 trở lên thì giữ được. "Thuyền trưởng" máy chỉ đi đường ngắn nhất nên **chưa biết người thật đấu với nhau có cân không**.

## 4. Chip trong game

Chip lái xe tăng, người thứ hai là Em Đậu. Chip là nhân vật người chơi điều khiển, giống Chip Giao Hàng, nên không phạm luật P15 (luật đó nói về Chip gợi ý). Bong bóng mẹo nằm ngoài bàn chơi, chỉ trong ba lượt đầu, theo tài liệu 43.

## 5. Chỗ game đơn giản hoá, chờ tiến sĩ xác nhận

- **Xe tăng, sao và khiên là tưởng tượng.** Màn đầu ghi "Xe tăng tưởng tượng, không có trong cơ thể thật"; sổ tay nhắc lại.
- Cơ quan không phải mê cung. Hoa văn trên mô chỉ gợi dáng: phế nang, nếp gấp, ống thận, tiểu thùy, sợi cơ, nếp não.
- **Tự vệ không cần ai bấm nút**: lông mao, axit, dòng nước tiểu làm việc suốt ngày đêm.
- Dòng nước tiểu cuốn vi khuẩn **ra ngoài**; trong game nó đẩy ngược về cửa vào.
- Axit dạ dày làm hại phần lớn vi khuẩn nuốt vào, không phải mọi con đều yếu đi như nhau.
- Lớp lót trơn làm dòng chảy êm và che phần cơ bên dưới. **Vi khuẩn "trượt chân" là cách nói của game**, chưa có nguồn cho ý đó.
- Hàng rào máu – não chặn được nhiều thứ nhưng không phải mọi thứ.
- E. coli ở dạ dày, gan và não, tụ cầu ở thận: gặp được nhưng không phổ biến như các cặp chính.
- Thuyền trưởng Vi khuẩn là nhân vật tưởng tượng.

Game **không** ghi nhãn "Đã kiểm chứng kiến thức".

## 6. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/organ-tank/`, chụp lại bằng `node tools/games/organ-tank-shots.mjs`. **Chưa so được cạnh game top** vì phiên này không mở được Poki và CrazyGames.

- **Được:** sáu bàn khác hẳn nhau về dáng và màu; mô có chiều dày; nút không bao giờ nằm trên bàn chơi, có test ở sáu cỡ màn hình.
- **Còn yếu:** (1) trên điện thoại cả bàn phải hiện đủ nên mỗi ô chỉ khoảng 33 điểm ảnh; xe và vi khuẩn đã vẽ to hơn ô (khoảng 37 điểm ảnh), vẫn nhỏ hơn game kia; (2) người chơi giỏi hay đứng gần vạch trên; (3) trên máy tính, hai bên bàn còn thoáng; (4) lái bằng cần trên màn hình cần làm quen; (5) chưa có người thật chơi thử.

## 7. Tên đề xuất

| Tiếng Việt | Tiếng Anh | Ghi chú |
| --- | --- | --- |
| **Chip Và Xe Tăng Tí Hon** (đã duyệt) | Chip and the Tiny Tank | Vui, rõ, không nặng về đánh nhau |
| Xe Tăng Bảo Vệ Nội Tạng | Organ Guard Tank | Gần ý gốc nhất, từ "nội tạng" hơi nặng với trẻ nhỏ |
| Chip Giữ Cửa Cơ Quan | Chip Guards the Gate | Nói đúng việc phải làm, kém rõ là có xe tăng |

## 8. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `art.js`: hình. `text.js`: chữ. `game.js`: màn hình, tay chạm, phím, lượt chơi.
- Bàn 11 × 13 ô như nhau ở mọi màn hình; chỉ chỗ đặt nút thay đổi.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 102 kB, 45 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU. Chưa đo trên điện thoại thật.
- Lưu trên máy ở khoá `g9k_organ_tank_v1`.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/organ-tank.test.ts`, `tests/mobile/organ-tank.test.mjs`, `tools/db-test/own_game_organ_tank.test.sql`.
- Migration `20261222201500_own_game_organ_tank`: một dòng `GameCuration`.

## 9. Việc còn lại

1. So ảnh với game top.
2. Vài người thật chơi thử, nhất là lái bằng cần và chế độ đấu nhau.
3. Tiến sĩ xem 91b.
4. Áp migration.
