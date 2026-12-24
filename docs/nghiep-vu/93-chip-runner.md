# 93 · Chip Khám Phá Cơ Thể: đi cảnh, vừa chạy vừa bắn kháng thể

Trạng thái (23/12/2026): viết xong, chủ dự án **đã chọn tên "Chip Khám Phá Cơ Thể"** (23/12/2026, theo tin của phiên điều phối) và **đã duyệt ảnh**. Migration **chưa áp lên Supabase**. Kiến thức **chưa có tiến sĩ ký**. So với game top ở mục 7.

| | |
| --- | --- |
| Yêu cầu | Chủ dự án muốn một game đi cảnh thể loại run-and-gun cho Chip, theo tin của phiên điều phối |
| Mã game | `g9k-chip-runner`, chơi ở `/play/g9k-chip-runner`, file ở `public/g/chip-runner/` |
| Nguồn ý tưởng | `bao-ve-co-the-no-camera.html` trong repo `bao-ve-co-the` (`55320ca`) của chính chủ dự án. Chỉ đọc đúng file này; không mở `contract/` hay `.env` |
| Thể loại | Đi cảnh cuộn ngang. Một người, hoặc hai người cùng đội trên một máy |
| Kỹ năng | REFLEX, phụ LOGIC |
| Mã và hình | Viết mới, hình vẽ bằng code, tiếng và nhạc nền tạo ngay trong trình duyệt. Không thư viện. Chip và Em Đậu vẽ lại theo `docs/brand/chip-fox/`. Sáu vi khuẩn, virus đã có và bạch cầu dùng chung nhân vật với Chip Và Đội Bạch Cầu. Font SIL OFL 1.1 |

Nguồn khoa học từng câu: [93b](93b-chip-runner-sources.md).

## 1. Cổng 1: Vì sao làm game này

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| Action trên YouTube Playables | 17,1% lượt chơi (ước tính bên thứ ba) | [Playables Radar](https://playablesradar.com/), theo skill `game9k-own-game-quality` |
| Người dùng YouTube chơi game hành động | 35%, so với 24% người lớn ở Mỹ (khảo sát) | [YouGov](https://business.yougov.com/content/49745-youtubes-playables-a-strategic-move-to-engage-casual-gamers) |
| Cổng game web Y8, 3/2026 | Shooting 9,5% lượt chơi, đứng thứ tư. Nhóm đầu là Skill 13,5% và Racing 13,3% | [Y8 Newsroom](https://ar.y8.com/newsroom/one_in_four_plays_y8_two_categories) |
| Cuphead, một game run-and-gun | 5 triệu bản tính tới 9/2019 | [Windows Central](https://www.windowscentral.com/cuphead-reaches-5-million-sold-20-percent-one-week-celebrate) |
| Chơi hai người trên một máy | Poki có mục riêng, hơn 130 game, không có số lượt | [Poki](https://poki.com/en/two-player), theo tài liệu 89 |

**Số phiếu bầu trên hai cổng**, đọc thẳng từ trang từng game ngày 23/12/2026 (sau khi chủ dự án cho mở Poki và CrazyGames):

| Game | Kiểu | Cổng | Số phiếu | Điểm |
| --- | --- | --- | --- | --- |
| [Level Devil](https://poki.com/en/g/level-devil) | Đi cảnh, né bẫy | Poki | 4.430.620 | 4,4/5 |
| [Red Ball 4](https://poki.com/en/g/red-ball-4) | Đi cảnh cổ điển | Poki | 1.291.093 | 4,5/5 |
| [Dreadhead Parkour](https://poki.com/en/g/dreadhead-parkour) | Chạy, nhảy cuộn ngang | Poki | 985.438 | 4,5/5 |
| [Johnny Trigger](https://poki.com/en/g/johnny-trigger-action-shooter) | Vừa chạy vừa bắn, nhìn ngang | Poki | 311.830 | 4,6/5 |
| [Dadish](https://poki.com/en/g/dadish) | Đi cảnh, nhân vật dễ thương | Poki | 152.209 | 4,5/5 |
| [Adventure Jumper](https://www.crazygames.com/game/adventure-jumper) | Đi cảnh, ra 11/2025 | CrazyGames | 23.018 | 8,7/10 |
| Để so: [Subway Surfers](https://poki.com/en/g/subway-surfers) | Chạy vô tận, đứng đầu Poki | Poki | 21.765.685 | 4,4/5 |

Trang Level Devil của Poki ghi đây là một trong những platform game được ưa chuộng nhất ở đó. Số phiếu **không phải số lượt chơi**, và tích luỹ từ lúc ra mắt nên game cũ có lợi. Bảng chọn các game nổi bật nên cho thấy trần của thể loại, không phải mức trung bình.

**Chưa tìm được:** số lượt chơi theo thể loại của Poki, CrazyGames hay riêng platformer trên YouTube Playables, và số liệu của chính Game9K. Số ở bảng đầu đọc qua trích đoạn tìm kiếm, chưa mở toàn văn. Cuphead là game trả tiền trên máy tính và console, nên chỉ cho thấy thể loại có người mê, không cho thấy lượt chơi web.

**Khoảng trống kho** (đếm trên 2.177 game): 89 game loại platform, 150 loại shooter. Không game nào có mô tả "run and gun". Chỉ một platformer nhắc tới virus trong mô tả (Virology). Trong game tự làm chưa có game đi cảnh nào.

| Mục | Trọng số | Điểm | Lý do |
| --- | --- | --- | --- |
| Nhu cầu | 0,40 | 78 | Đi cảnh có vài game từ 1 đến 4 triệu phiếu trên Poki; vừa chạy vừa bắn thì ít hơn (0,3 triệu). Chủ đề miễn dịch chưa có hit |
| Khoảng trống | 0,25 | 76 | Chưa có game đi cảnh nhà làm; trừ điểm vì đây là game thứ tư về hệ miễn dịch |
| Điểm, kỷ lục, Thách bạn | 0,20 | 84 | Kịch bản cố định, ai cũng gặp như nhau nên điểm so được |
| Làm đẹp trong một đợt | 0,15 | 80 | Có sẵn nhân vật; cảnh cuộn và Chip toàn thân phải vẽ mới |

G = 0,40·78 + 0,25·76 + 0,20·84 + 0,15·80 = **79,0** (bản đầu, chưa có số phiếu: 77,4). Đạt (từ 70). Điểm từng mục là đánh giá của người làm, không phải số đo. Trang gốc nguyên bản từng chấm 61,9 ở tài liệu 89.

## 2. Khác ba game cùng chủ đề

| | Đội Bạch Cầu | Xe Tăng Tí Hon | Tuần Tra Tế Bào | Game này |
| --- | --- | --- | --- | --- |
| Góc nhìn | Từ trên, sân mở | Từ trên, mê cung | Một màn đánh boss | Từ bên, cảnh cuộn ngang |
| Việc chính | Ăn con đã dán nhãn | Lái, chặn đường | Chọn đúng bạch cầu | Chạy, nhảy đôi, né, bắn |
| Học điều gì | Đại thực bào, thực bào | Cách cơ quan tự vệ | Tế bào T, NK | Ba loại kháng thể, sáu cảnh bên trong cơ quan |
| Vi khuẩn, virus mới | | | | Salmonella, Proteus, Klebsiella, Dengue, não mô cầu, viêm não Nhật Bản |

**Không nhái:** không tên, nhân vật, nhạc, màn chơi hay kiểu hình của game thương hiệu nào. Không người lính, không vũ khí thật, không chữ cái bay để đổi đạn. Thứ đổi được ở đây là loại kháng thể, do tương bào đưa.

## 3. Luật chơi

1. **Chạy** (A D hoặc ← →), **nhảy** (W, ↑, Space; bấm thêm trên không để nhảy đôi), S để nhảy xuống khỏi bệ.
2. **Bắn kháng thể** (giữ J hoặc K). Kháng thể nghiêng về con gần nhất phía trước. Trên điện thoại mặc định tự bắn khi có con ở gần, chạm nhanh nút Bắn để tắt hay bật.
3. **Khiên** (giữ E): bong bóng chạm khiên bật ngược lại. Giữ lâu thì khiên mệt, phải nghỉ.
4. **Tương bào** đưa kháng thể mới: IgM năm tia toả ra (45 lần), IgA hai tia (60 lần).
5. **Bạch cầu trung tính** chạy theo 12 giây và tung lưới giữ vi khuẩn. **Đại thực bào** chạy theo và ăn những con lại gần.
6. Có 6 tim. Trúng bong bóng, đụng vi khuẩn hoặc rơi thì mất một tim. Glucose thêm một tim. Sang cơ quan mới thêm hai tim.
7. Cuối mỗi cơ quan là **cả một đàn**, đổi chiêu hai lần. Đàn rung lên trước khi ra chiêu để kịp né.

| Cơ quan | Cảnh và trò riêng | Gặp | Đàn cuối |
| --- | --- | --- | --- |
| Phổi | Lông mao đẩy đi nhanh, phế nang nảy | Phế cầu, virus cúm | Phế cầu |
| Dạ dày và ruột | Hồ axit, nhung mao, bệ trôi | Salmonella, H. pylori | H. pylori |
| Thận | Dòng chảy đẩy đi | E. coli, Proteus | Proteus, thả sỏi |
| Gan | Hồ dịch mật, tiểu thùy sáu cạnh | Virus viêm gan B, Klebsiella | Klebsiella, khép vỏ dày |
| Tim và mạch | Hồng cầu nhấp nhô theo nhịp | Tụ cầu vàng (tách ba), Dengue | Tụ cầu vàng |
| Não | Bệ sáng theo tín hiệu rồi tắt | Não mô cầu, virus viêm não Nhật Bản | Não mô cầu |

**Không có gì phụ thuộc may rủi**, có test. Không đồng hồ, đứng nghỉ lúc nào cũng được.

| Từ bản gốc | Trong game mới |
| --- | --- |
| Sáu hệ cơ quan, bệ có tên bộ phận | Giữ sáu nơi, mỗi nơi một cảnh dài khoảng 100 ô |
| Nhảy, bắn, khiên | Giữ, thêm nhảy đôi và bật ngược bong bóng |
| Tường BASE HP 20 | Bỏ, vì đi cảnh không đứng giữ một chỗ |
| Một Boss 10 HP, đi lên đi xuống | Sáu đàn, mỗi đàn ba giai đoạn, mười chiêu dùng chung |
| Virus và hạt hồi máu trôi ngẫu nhiên | Đặt sẵn, cố định |
| Một người, cùng đội, đấu nhau | Một người và cùng đội. **Bỏ đấu nhau** |

**Đã bỏ:** camera, cử chỉ, micro, Tailwind CDN, cầu nối cổng cũ, chữ về máu.

## 4. Lượt chơi và điểm

- `round_start` khi bấm Chơi. `round_end` một lần: khi hết tim, xong cả sáu cơ quan, hoặc bấm "Dừng ở đây và ghi điểm".
- **Điểm:** 5 đến 40 mỗi con, nhân theo chuỗi tới 5 lần (trúng đòn thì chuỗi về 0); hạt năng lượng 5; xong một cơ quan 400 đến 900, cộng 50 mỗi tim còn lại. Cao hơn là tốt hơn.
- Bắt đầu từ cơ quan sau thì ít điểm hơn. Có test.
- **Chế độ hai người không gửi điểm**, giống ba game trước.

Đo bằng người chơi máy (`node tools/games/chip-runner-sim.mjs`). **Chưa thử với người thật.**

| Tay nghề máy | Kết quả |
| --- | --- |
| 0 | 2 cơ quan, 3.500 điểm, 2 phút |
| 0,25 | 3 cơ quan, 5.375 điểm |
| 0,5 | cả 6 cơ quan, 11.750 điểm, 5 phút |
| 0,6 | 5 cơ quan, 10.455 điểm |
| 1 | cả 6 cơ quan, 11.975 điểm |
| Đứng yên | 0 điểm |

Máy ngắm chuẩn và không ngắm cảnh, nên người thật sẽ mất nhiều thời gian hơn. Bảng chỉ cho thấy game thắng được và không tự thắng.

## 5. Chip trong game

Chip là nhân vật người chơi điều khiển, như Chip Giao Hàng. Bong bóng mẹo chỉ có trong ba lượt đầu, mỗi mẹo một lần, ở dưới thanh điểm (P15, tài liệu 43). Người thứ hai là Em Đậu.

## 6. Tên đề xuất

| Tiếng Việt | Tiếng Anh | Ghi chú |
| --- | --- | --- |
| **Chip Khám Phá Cơ Thể** (chủ dự án chọn 23/12/2026) | Chip Explores the Body | Rõ là đi khám phá, rõ là ở đâu |
| Chip Xông Pha Tí Hon | Tiny Chip Dash | Vui, mạnh; chưa nói tới cơ thể |
| Chip Và Kháng Thể Chữ Y | Chip and the Y Antibodies | Nói đúng điều học được; hơi khó với trẻ nhỏ |

Chủ dự án đổi tên một lần trong ngày 23/12; mã game và đường dẫn `chip-runner` giữ nguyên. Chưa tra cứu nhãn hiệu cho tên mới.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/chip-runner/`, chụp lại bằng `node tools/games/chip-runner-shots.mjs`, đủ 390×844, 844×390 và 1440×900. Nên xem: `1-start-vi`, `3-play-lungs`, `3-play-liver`, `4-boss-kidneys`, `4-boss-heart`, `5b-two-together`, `6-notebook`.

**So với game top (23/12/2026).** Cảnh chơi xem qua video ngắn trên trang Poki của ba game (Dadish, Dreadhead Parkour, Johnny Trigger); chưa tự tay chơi được vì game còn gọi thêm host chưa mở. Ảnh của game khác không đưa vào repo.

- **Cảnh chơi, mình ngang hoặc hơn:** nét hơn và nhiều lớp nền hơn Dadish (đồ hoạ điểm ảnh) và Dreadhead Parkour (nền phẳng); nhân vật có nhiều biểu cảm hơn; sáu cảnh khác hẳn màu.
- **Cảnh chơi, họ hơn:** Dadish xếp chướng ngại dày và khéo hơn, màn có cả đường đi lên xuống; Dreadhead Parkour có dáng chạy sải chân dài, cảm giác nhanh hơn. Đây là hai chỗ nên làm tiếp nếu số liệu sau ra mắt tốt.
- Đặt cạnh bìa Dadish, Dreadhead Parkour, Johnny Trigger, Adventure Jumper: bìa của mình ngang về độ nét và màu, có nhân vật rõ, và (bản đầu) nhiều chi tiết hơn.
- Họ hơn ở chỗ chỉ có một nhân vật lớn trên nền gần như trơn, dáng chạy hoặc nhảy rất mạnh, nên nhận ra nhanh hơn khi thẻ nhỏ. Đã sửa bìa theo hướng đó: Chip to hơn, bỏ bớt nhân vật phụ, nền dịu lại.

- **Được:** Chip toàn thân có đủ dáng chạy, nhảy, lộn vòng, trúng đòn, vui; sáu cảnh khác hẳn nhau, có chiều sâu; đàn cuối to, nhận ra ngay loài hay loại nào; điều khiển cầm dọc nằm dưới khung hình nên tay không che cảnh.
- **Chưa đạt hoặc còn yếu:** (1) chưa có người thật chơi thử, nên độ khó và cảm giác nhảy chưa được kiểm chứng; (2) cầm ngang, nút chạm nằm đè lên phần đất phía dưới; (3) cầm dọc chỉ thấy trước khoảng 6 ô; (4) các đàn dùng chung mười chiêu nên người giỏi có thể thấy giống nhau; (5) nhạc nền ngắn, lặp lại; (6) hai người chỉ có trên máy tính và máy tính bảng, điện thoại không đủ chỗ cho hai bộ nút.

## 8. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `art.js`: hình. `text.js`: chữ. `sound.js`: tiếng, nhạc. `game.js`: màn hình, tay chạm, phím, lượt chơi.
- Đất và cảnh xa vẽ sẵn thành từng mảng nên mỗi khung hình chỉ dán lại. Máy chậm thì tự giảm độ nét. Tự dừng khi chuyển tab.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 131 kB, 38 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU, 2% khung chậm hơn 50 ms (Xe Tăng Tí Hon đo cùng lúc: 51). **Chưa đo trên điện thoại thật**, nên chưa khẳng định được 60 khung hình.
- Lưu trên máy ở khoá `g9k_chip_runner_v1`. Không gửi gì ra ngoài.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/chip-runner.test.ts`, `tests/mobile/chip-runner.test.mjs`, `tools/db-test/own_game_chip_runner.test.sql`.
- Migration `20261223100000_own_game_chip_runner`: một dòng `GameCuration`.
- Hạn mức JS trang `/press` nâng 170 → 171 kB vì chữ dùng chung có thêm tên game.

## 9. Việc còn lại

1. Vài người thật chơi thử trên điện thoại và máy tính, rồi chỉnh độ khó.
2. Tiến sĩ xem 93b.
3. Tự tay chơi thử hai game top để so cảm giác điều khiển.
4. Áp migration sau khi gộp.

## Bổ sung 24/12/2026: Chip của bạn

Chip trong game mặc đúng đồ người chơi đang mặc ở Garage (mũ, kính, khăn, áo khoác, ba lô), hỏi một lần lúc mở game qua `G9K.chip()`. Chỉ đổi hình vẽ; luật chơi, điểm và bản lưu giữ nguyên. Xem [tài liệu 138](138-so-lieu-phu-va-chip-trong-game.md) phần B.
