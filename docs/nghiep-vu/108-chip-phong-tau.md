# 108 · Chip Phóng Tàu

Trạng thái (23/12/2026): xong trên nhánh `claude/orbit-launch`, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**. Kiến thức **chờ tiến sĩ xác nhận**.

| | |
| --- | --- |
| Mã game | `g9k-orbit-launch`, chơi ở `/play/g9k-orbit-launch`, file ở `public/g/orbit-launch/` |
| Môn, tuổi | Thiên văn và vật lý, hợp nhất từ 9 tuổi. Không có nội dung cấm lứa tuổi nào nên để tuổi ALL |
| Thể loại | Ngắm và phóng, giải đố bằng lực hấp dẫn |
| Kỹ năng | LOGIC, phụ MATH |
| Mã và hình | Viết mới, vẽ mới bằng code. Lục địa Trái Đất vạch từ ảnh Blue Marble của NASA (phạm vi công cộng). Tàu 9KShip và Chip lấy từ `docs/brand/chip-fox/`. Nhạc và tiếng làm bằng WebAudio. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1) |

Nguồn kiến thức: [108b](108b-orbit-launch-sources.md).

**Không dùng ảnh hành tinh có sẵn** trong `public/planets/solar/`: ảnh đó là CC BY 4.0, còn luật của đợt game này chỉ nhận CC BY cho giọng đọc Piper.

## 1. Cổng 1: Vì sao làm

Chủ dự án duyệt làm cả 10 game giáo dục ngày 23/12/2026. Điểm G lấy từ [nghiên cứu game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md): nhu cầu 74, khoảng trống 90, điểm số 85, làm đẹp 80, **G = 81,1**.

**Số liệu tham chiếu cần đính chính.** Khi mở trang gốc ngày 23/12/2026:

| Game | Thật ra là gì | Số đo |
| --- | --- | --- |
| [Fish Orbit](https://www.crazygames.com/game/fish-orbit) | **Game câu cá**, không phải game quỹ đạo | 68.712 lượt đánh giá, 9,2 điểm |
| [Rocket Fling](https://www.crazygames.com/game/rocket-fling) | Bắn tên lửa lên cao, nâng cấp dần | 28.327 lượt đánh giá, 8,9 điểm |
| [Rocket Prospector](https://www.crazygames.com/game/rocket-prospector) | Phóng tên lửa | 3.165 lượt đánh giá, 9,1 điểm, ra tháng 11/2026 |
| [Sticky Orbit](https://www.crazygames.com/game/sticky-orbit) | Nhảy giữa trường hấp dẫn của các hành tinh, gần thể loại này nhất | 1.109 lượt đánh giá, 8,6 điểm, ra tháng 5/2026 |

Con số 4,7 triệu lượt chơi của Fish Orbit vì vậy **không phải bằng chứng** cho thể loại này. Bằng chứng còn lại là nhóm phóng tên lửa (Rocket Fling) và một game nhỏ cùng ý. Nếu hạ điểm nhu cầu từ 74 xuống 60 thì G = 0,40·60 + 0,25·90 + 0,20·85 + 0,15·80 = **75,5**, vẫn trên mức 70. Điểm là đánh giá, không phải số đo.

## 2. Cách chơi

Kéo trên bản đồ để chọn hướng và lực, bấm **Phóng**. Tàu bay theo lực hút của các hành tinh. Tới đích với ít nhiên liệu nhất.

| Chương | Chuyến | Luật mới | Điều học được |
| --- | --- | --- | --- |
| 1 · Bẻ lái | 1–6 | Hành tinh đứng yên | Lực hút đổi hướng bay; bay chậm hoặc đi sát thì cong nhiều; vận tốc thoát |
| 2 · Mượn lực | 7–12 | Mặt Trời kéo lại, hành tinh chạy quanh Mặt Trời | Lướt sau lưng hành tinh thì nhanh thêm |
| 3 · Đốt đúng lúc | 13–18 | Bệ phóng yếu, giữ nút để đốt động cơ khi bay | Đẩy nhẹ từ xa để chỉnh hướng, đốt sát hành tinh để lấy năng lượng |
| 4 · Chuyến đi lớn | 19–24 | Chụp ảnh nhiều thế giới trong một chuyến | Ghép nhiều lần mượn lực |

- Chấm trắng cho thấy đoạn đầu của đường bay. Vòng nét đứt cho thấy hành tinh đang chạy sẽ ở đâu khi tàu tới gần.
- Bay hỏng thì góc và lực giữ nguyên, vệt bay cũ nằm lại để so. Không mất gì.
- Vệt bay đổi màu theo tốc độ: xanh là chậm, vàng rồi hồng là nhanh.
- Từ lần thứ năm, có nút **Xem đường của Chip**. Dùng thì được nhiều nhất 2 sao.
- Mở sẵn hai chuyến phía sau chuyến xa nhất đã xong, nên không kẹt ở một chuyến.
- **Chuyến bay hôm nay:** bản đồ đổi lúc nửa đêm giờ Việt Nam, ai cũng như nhau. Không chuỗi ngày, không đếm ngược.
- **Hai người, một máy:** ba bản đồ, mỗi người ba lần phóng, ai tới nơi với ít nhiên liệu hơn được một sao.

## 3. Vật lý

`core.js` tính lực hút theo định luật Newton, a = GM/d², bước 1/120 giây (leapfrog). Test kiểm năng lượng không trôi quá 0,2%, và hành tinh đứng yên không cho tàu thêm tốc độ.

| Phần | Thật | Trong game |
| --- | --- | --- |
| Khối lượng | Sao Mộc nặng 318 lần Trái Đất | Luỹ thừa 0,3 của tỉ lệ thật: kéo mạnh gấp 5,6 lần. Thứ tự nặng nhẹ giữ đúng |
| Kích thước | Bán kính thật, cùng bộ số với Hành trình | Luỹ thừa 0,4. Thứ tự to nhỏ giữ đúng |
| Khoảng cách, thời gian | Hàng trăm triệu km, nhiều năm | Không theo tỉ lệ, vài giây |
| Vị trí hành tinh | Theo lịch thiên văn | Sắp lại cho từng chuyến |
| Mặt Trời | Kéo mọi thứ | Từ chương 2. Hành tinh chạy quanh Mặt Trời đúng chiều nhưng chậm hơn tỉ lệ; nơi xuất phát đứng yên |
| Sao Diêm Vương, sao chổi, trạm | Có lực hút rất nhỏ | Không kéo |
| Không gian | Ba chiều | Phẳng |
| Tới nơi | Phải hãm lại để vào quỹ đạo | Tới gần là xong |

Người chơi đọc được các điểm này trong game: Sổ bay, thẻ "Game đã giản lược".

**Màn chơi do máy tìm** (`tools/games/orbit-launch-levels.mjs`): xê dịch hành tinh, cho tàu bay thử các hướng và mức nhiên liệu, rồi giữ bố cục đạt yêu cầu của chương. Chương 2 phải rẻ hơn hẳn so với cùng bản đồ mà hành tinh không có lực hút. Chương 3 phải không tới được nếu không đốt động cơ. Test chạy lại cả hai điều này. Mức "Chip bay hết" là kết quả tốt nhất máy tìm được, không phải tối ưu đã chứng minh, nên người chơi có thể vượt qua.

## 4. Lượt chơi và điểm

- Mở một chuyến là `round_start`, tới nơi là `round_end` có điểm. Bỏ giữa chừng thì `round_end` không điểm. Ván hai người gọi `G9K.together(true)`: không XP, không kỷ lục, vẫn tính giờ chơi.
- Điểm, **cao hơn là tốt hơn**: (600 + 40 × số chuyến) × (nhiên liệu của Chip ÷ nhiên liệu đã dùng, tối đa 1), trừ 3% mỗi lần phóng thêm (tối đa 30%), còn 60% nếu xem đường của Chip. Kỷ lục tối đa 1.560 ở chuyến 24.
- Sao: 3 khi dùng nhiều nhất hơn Chip 6 điểm phần trăm, 2 khi hơn tới 18, còn lại 1.

## 5. Sổ bay và Chip mách

- Mỗi chuyến mở một trang về một sứ mệnh hay số liệu có thật: 24 trang. Khi bị kẹt, Chip gợi mở một câu và ghi vào thẻ "Chip mách": 9 mẹo.
- Chữ ở `notes.js`, bản đã duyệt cho trang sổ chung ở `src/data/learn/g9k-orbit-launch.json` ([tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md)). Sửa chữ thì chạy `node --import tsx tools/learn/build-notes.mts`.
- Khi nào Chip nói do `chip-coach.js` quyết định: sai hai lần cùng kiểu, ba lần liền, hoặc đứng yên 45 giây. Chạm vào câu nói là mở sổ. Thẻ "Chip mách" có nút tắt gợi ý.

## 6. Lưu tiến trình

Theo [tài liệu 100](100-ban-luu-toan-cuc.md): `G9K.load`, `G9K.save`. Một đối tượng JSON dưới 3 KB: `{ v, best: { mã chuyến: { used, stars } }, record, pages, plays, day, now }`. Vào lại là đúng chuyến đang bay dở, đúng góc và lực. `progress` là tổng số sao cao nhất từng có. Vào từ lời thách hoặc thẻ thử thách ngày thì chuyến đang dở (`now`) được cất lại; "Đang chơi dở" ghi chuyến kế tiếp và số sao. "Chơi lại từ đầu" ở trang 24 chuyến bay, có hỏi lại, giữ các trang sổ và mở lại được bản trước.

## 7. Kỹ thuật

- `core.js` luật, `levels.js` và `daily.js` bản đồ, `art.js` hình, `text.js` và `notes.js` chữ, `sound.js` tiếng, `game.js` màn hình.
- Bản đồ 100 × 150. Màn hình ngang thì xoay cả bản đồ một phần tư vòng, nên lời giải giống nhau trên mọi máy.
- Bàn phím: mũi tên xoay và đổi lực, Shift đi nhanh hơn, Space phóng và giữ để đốt.
- Game nằm ở môn Vật lý của kệ Game giáo dục. Thẻ "Thiên văn" cũng mở game này thay cho Phòng thí nghiệm quỹ đạo, vì Thiên văn chưa đủ hai game để thành một môn.
- Migration `20261223153400_own_game_orbit_launch`: một dòng `GameCuration`.
- Test: `tests/player/orbit-launch.test.ts`, `tests/mobile/orbit-launch.test.mjs`, `tools/db-test/own_game_orbit_launch.test.sql`.
- Độ nặng, đo bằng `tools/perf/own-game-weight.mjs`: tải 119 kB, 31 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU. Không làm chậm thì đạt 60 ở cỡ điện thoại. **Chưa đo trên điện thoại thật.** Nền trời và bụi sao vẽ ở hai lớp riêng để đỡ vẽ lại; máy chậm thì game tự giảm độ nét.
- Số game tự làm tăng lên 35, nên đã chạy lại bộ tài liệu báo chí `public/press/`.

## 8. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/orbit-launch/`, chụp lại bằng `node tools/games/orbit-launch-shots.mjs`.

**So với game cùng loại** (23/12/2026, chỉ xem, không chép). Đã xem **ảnh bìa** của Sticky Orbit, Rocket Prospector, Rocket Fling, Infinite Launch (CrazyGames) và Blumgi Rocket (Poki). **Chưa vào chơi** các game đó trong phiên này, nên phần cảnh chơi chưa so được trực tiếp.

| | Bìa các game trên | Game này |
| --- | --- | --- |
| Hành tinh | Sticky Orbit: hành tinh tưởng tượng, nét số hoá, nền đen | Hành tinh thật, nhận ra ngay: Vết Đỏ Lớn, vành Sao Thổ, trái tim Sao Diêm Vương, lục địa Trái Đất |
| Nhân vật | Không có, trừ chiếc xe của Blumgi Rocket | Chip trong tàu 9KShip, cùng nét mực với hành tinh |
| Chất liệu | Rocket Prospector và Rocket Fling: hơn về độ thật, ảnh dựng 3D | Tranh phẳng có bóng, một phong cách từ bìa tới màn chơi |
| Chữ trên bìa | Có tên game to | Không chữ, theo luật bìa của ta |

- **Được:** một phong cách từ đầu tới cuối; lực hút nhìn thấy được (bụi sao nghiêng về hành tinh, vòng sóng); vệt bay đổi màu theo tốc độ; mỗi chương một màu trời; chơi được dọc, ngang, máy tính.
- **Còn yếu:** (1) ở điện thoại nhỏ, tàu và Mặt Trăng khá bé; (2) màn 24 lúc bốn hành tinh lại gần nhau thì chữ tên có thể chồng lên nhau trong chốc lát; (3) trên máy tính, bản đồ để trống nhiều ở hai chương đầu; (4) chưa có người thật chơi thử; (5) chưa thử trên Safari.

**Tự chấm cổng 2: 8/10.** Bìa và màn chơi đứng ngang nhóm trên về độ rõ và độ gọn. Chưa dám chấm cao hơn khi chưa so cảnh chơi và chưa có người chơi thử.

## 9. Việc còn lại

1. Chủ dự án duyệt ảnh và tên.
2. Vài người thật chơi thử, nhất là trẻ 9–11 tuổi ở chương 1 và 2.
3. Tiến sĩ xem 108b.
4. Áp migration sau khi gộp.
