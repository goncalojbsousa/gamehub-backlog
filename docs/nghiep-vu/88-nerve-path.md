# 88 · Chip Nối Đường Thần Kinh (Chip and the Nerve Path): câu đố nối đường tín hiệu

Trạng thái (22/12/2026): xong bản đầu, **chủ dự án đã duyệt ảnh, tên và dạng câu đố, không thêm idle** (phiên cha chuyển lời). Kiến thức **chờ tiến sĩ xác nhận**. Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu bước đặt ảnh cạnh game top, xem mục 6.

| | |
| --- | --- |
| Mã game | `g9k-nerve-path`, chơi ở `/play/g9k-nerve-path`, file ở `public/g/nerve-path/` |
| Thể loại | Câu đố nối đường, có mô phỏng khoa học. Danh mục `puzzle` |
| Kỹ năng | LOGIC, phụ MATH |
| Chương trình | KHTN 8 (hệ thần kinh và giác quan), Sinh học 11 (cảm ứng ở động vật) |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |
| Nguồn khoa học | [88b-nguon-he-than-kinh.md](88b-nguon-he-than-kinh.md) |

**Tên đã chốt:** **Chip Nối Đường Thần Kinh** (Chip and the Nerve Path). Đã cân nhắc: **Chip Truyền Tín Hiệu** (Chip Sends a Signal), **Chip Nối Phản Xạ** (Chip and the Reflexes).

## 1. Cổng 1: Vì sao làm game này

### Mười game nhiều người chơi nhất

Không có bảng xếp hạng chính thức nào chung cho mọi nền tảng. Số dưới đây lấy từ nhiều nơi, **khác cách đo**, nên thứ tự chỉ để tham khảo.

| # | Game | Con số | Ai công bố | Cơ chế giữ chân |
| --- | --- | --- | --- | --- |
| 1 | Block Blast | 300 triệu người/tháng, 70 triệu/ngày (01/2026) | [Hãng tự công bố](https://www.pocketgamer.biz/block-blast-reaches-70m-daily-active-users-and-300m-monthly-active-users-worldwide); bên thứ ba ước tính thấp hơn, [khoảng 209 triệu](https://www.blog.udonis.co/statistics/block-blast) | Một thao tác kéo, ván ngắn, chơi lại ngay |
| 2 | Honor of Kings | hơn 260 triệu/tháng (10/2025) | [Hãng công bố](https://www.pocketgamer.biz/honor-of-kings-surpasses-260m-global-maus) | Phối hợp, vai trò rõ |
| 3 | Minecraft | 155 triệu/tháng (10/2025) | [Microsoft, dẫn lại](https://beebom.com/minecraft-player-count/amp/) | Tự xây, thấy thành quả còn mãi |
| 4 | Roblox | 138 triệu/ngày (quý 3/2026) | [Báo cáo quý, dẫn lại](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/) | Nhiều thế giới nhỏ, vào chơi ngay |
| 5 | Free Fire | hơn 100 triệu/ngày (2026) | [Garena, dẫn lại](https://www.freefiremania.com.br/news/free-fire-surpasses-100-million-players-per-day-in-2026.html) | Ván ngắn, chạy được trên máy yếu |
| 6 | Fortnite | khoảng 110 triệu/tháng | [Ước tính bên thứ ba](https://sqmagazine.co.uk/fortnite-statistics/), Epic không công bố | Đổi mới theo mùa |
| 7 | Candy Crush Saga | nguồn lệch nhau: 88 tới 273 triệu/tháng | [Trang tổng hợp](https://demandsage.com/most-played-games-right-now) | Màn ngắn, 3 sao mỗi màn |
| 8 | PUBG Mobile | chưa tìm được số người chơi có nguồn tốt | [Hạng 3 doanh thu iOS, 02/2026](https://www.pocketgamer.biz/february-2026-mobile-game-charts-have-mobiles-fast-risers-peaked) | Căng thẳng, theo nhóm |
| 9 | Counter-Strike 2 | đỉnh 1,86 triệu người cùng lúc trên Steam | [Trang tổng hợp](https://www.demandsage.com/most-played-games-right-now) | Tay nghề, luyện tập |
| 10 | League of Legends | chưa tìm được số có nguồn tốt; cùng nhóm game lâu năm chiếm 35% giờ chơi PC | [PCGamesN](https://www.pcgamesn.com/roblox/2026-pc-growth) | Chiều sâu chiến thuật |

**Cùng thể loại và trên web:**

- **Flow Free**, game nối đường: [hơn 100 triệu lượt tải](https://en.wikipedia.org/wiki/Flow_Free). Hãng ghi [hơn 300 triệu](https://www.bigduckgames.com/about), có thể tính cả các bản khác.
- **Mini Metro**, vẽ mạng lưới: [hơn 1 triệu bản bán được](https://www.gamedeveloper.com/console/-i-mini-metro-i-surpasses-1-million-sold) từ 2018.
- **YouTube Playables:** Brain & Puzzle đứng đầu với 23,6% lượt chơi ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba, lấy từ skill cổng chọn game).
- **CrazyGames:** puzzle chơi trung bình 21 phút, clicker 15 phút ([tài liệu CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/), dẫn từ tài liệu 74).
- **Poki** nói có [hơn 100 triệu người/tháng](https://tech-insider.org/crazygames-vs-poki-vs-coolmath-games-2026/). Chưa tìm được số lượt chơi của từng game nối đường hay idle.

### Ba cơ chế đã học

1. **Một thao tác kéo, hiểu ngay** (Block Blast, nhóm nối đường). Ở đây kéo từ giác quan tới tuỷ sống rồi tới cơ.
2. **Màn ngắn, ba sao, chơi lại không mất gì** (Candy Crush và nhiều game màn ngắn).
3. **Thành quả còn mãi** (Minecraft). Mỗi đường đã nối sáng lên trên hình bạn nhỏ, trong sổ tay và mở thêm phòng soi.

Chỉ học cơ chế. Khác game nối đường thông thường: đường đi theo thứ tự có thật trong cơ thể, có chiều, và phải chia bao myelin cho đường cần nhanh. Không dùng tên, hình, nhạc hay màn chơi của game nào.

### Khoảng trống kho

Tìm trong 2.179 dòng dữ liệu game: 0 game về hệ thần kinh (5 dòng khớp chữ đều là nghĩa khác). Có 53 tên game chứa connect, pipe hoặc flow, nên **thể loại nối đường không thiếu**; chỗ trống là chủ đề và tiếng Việt.

### Chấm điểm

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 78 | Puzzle và nối đường có người chơi rất đông. Trừ điểm vì chưa có số riêng cho chủ đề thần kinh, cho Việt Nam, hay của chính Game9K |
| Khoảng trống (0,25) | 82 | Không có game thần kinh, đúng chương trình lớp 8. Trừ điểm vì đã có nhiều game nối đường |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Có 30 sao rõ ràng, nhưng nhiều người sẽ hoà nhau ở 30 |
| Làm đẹp trong một đợt (0,15) | 76 | Hình 2D vẽ bằng code, không cần tài sản ngoài |

G = 0,40·78 + 0,25·82 + 0,20·66 + 0,15·76 = **76,3**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Luật chơi

Một bạn nhỏ gặp một tình huống đời thường. Người chơi nối đường tín hiệu để cơ thể đáp lại.

1. **Kéo từ giác quan (xanh) tới trung tâm (tím) rồi tới cơ (đỏ)**, theo thứ tự ghi phía trên bàn.
2. Dây không đi qua xương. Kéo đè lên dây khác thì dây kia bị gỡ.
3. **Bọc bao myelin** lên dây đã nối. Đoạn trần mất 3 nhịp, đoạn có bao mất 1 nhịp. Số bao có hạn, nên phải chọn đường nào cần nhanh.
4. **Truyền tín hiệu:** đốm sáng chạy dọc dây, nhảy qua các đoạn có bao, dừng một chút ở synapse. Tới cơ thì bạn nhỏ rụt tay, chớp mắt, bắt bóng.

**Ba sao mỗi tình huống:** nối đúng đường; dùng số ô ít nhất; mọi tín hiệu kịp nhịp. Số ô ít nhất do bộ giải tìm ra và có test kiểm lại cả 30 bàn.

**Mười hai tình huống:** kéo rèm đón nắng; chạm cốc nóng; gõ nhẹ dưới gối; hạt bụi bay tới; lắc đầu, mắt vẫn nhìn; nghe bài hát; rụt tay rồi mới thấy nóng; đoán đồ trong túi; giẫm phải khối đồ chơi; đèn đỏ thì dừng; bạn gọi tên; bắt quả bóng. Bốn loại: phản xạ không điều kiện, việc phải học mới có, cảm giác, và hai việc cùng lúc.

**Dạy qua luật, không qua chữ:**

- Phản xạ đầu gối tốn ít nhịp synapse hơn, vì không có neuron trung gian.
- "Rụt tay rồi mới thấy nóng": một tin từ tay tách làm hai ở tuỷ sống. Giới hạn nhịp của đường tới cơ luôn thấp hơn đường lên não.
- Phản xạ rụt tay, đầu gối, co chân không đi qua não. Bắt bóng và dừng đèn đỏ thì có.

## 3. Lượt chơi và điểm

- **Một lượt là một ngày mười tình huống.** `round_start` gửi ở lần chạm bàn đầu tiên. `round_end` gửi khi bấm "Khép lại ngày", kèm tổng sao từ 0 tới 30, cao hơn là tốt hơn (DESC).
- Sửa lại đường cũ lúc nào cũng được, sao chỉ tăng. Gợi ý miễn phí, không trừ sao.
- **Công bằng:** không có thứ gì mua hay tích luỹ làm bàn chơi dễ hơn. Người mới đạt được 30 sao ngay ngày đầu, như người chơi lâu.
- **Không tính tốc độ tay** hay thời gian suy nghĩ của người chơi. "Nhịp" là của tín hiệu, không phải của người chơi.
- **Đánh đổi:** nhiều người sẽ hoà nhau ở 30 sao.

Ba ngày: ở nhà, đi học, công viên. Ngày sau mở khi xong ngày trước. Chơi lại một ngày thì bàn được lật trái sang phải. Ô chọn ngày ghi sao trên tối đa: ngày đang chơi ghi số sao hiện có (11/30), ngày khác ghi kỷ lục (30/30).

| Thứ | Khi sang ngày mới |
| --- | --- |
| Sao của ngày | Bắt đầu lại từ 0 |
| Kỷ lục từng ngày, sổ tay, phòng soi | Giữ mãi trên máy |

Game **không có tiền tệ nào**. Khác Chip Soi Giọt Nước Màu, game này không có phần idle: thử nghĩ tới việc cho mạng tự sinh "xung" để mua đồ, nhưng bàn câu đố không cần, và nó thêm việc chờ đợi mà không dạy thêm gì.

**Phòng soi** có bảy cảnh kéo và chạm, mở theo số đường khác nhau đã nối (1, 2, 3, 4, 6, 8, 10): dây trần và dây có bao; khe synapse; sáng và tối; nhìn gần, nhìn xa; ốc tai; cảm biến trong da; bản đồ não. Cảnh da vẽ hai loại tiểu thể đúng tỉ lệ, có thước milimét. Các cảnh khác ghi rõ là không theo tỉ lệ.

## 4. An toàn

- Không hình não hay mắt thật. Không máu, không bệnh, không chấn thương, không thuốc.
- Không ngẫu nhiên trong luật chơi (có test). Không mua bán, không đếm ngược, không nút nhận quà.
- Không nhấp nháy mạnh: viền sáng của nút và thẻ đổi chậm hơn một giây mỗi nhịp. Máy bật giảm chuyển động thì cảnh đứng yên, chỉ tín hiệu còn chạy.
- Âm thử tai ở mức rất nhỏ (gain 0,035), dài 0,7 giây, chỉ trong khoảng 150–8.000 Hz, tôn trọng nút tắt tiếng. Âm lượng thật còn tuỳ máy.
- Không micro, không camera, không gọi mạng. Chip không xuất hiện khi chơi.
- Phần giữ mắt và tai ghi rõ không thay lời khuyên của bác sĩ.

## 5. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `levels.js`: 30 bàn do `tools/games/nerve-path-levels.mjs` sinh và giải. `text.js`: chữ Việt và Anh. `art.js`: hình. `lab.js`: phòng soi. `game.js`: chạm, lưu, lượt chơi.
- Tải đầu 99 KB kể cả font. Đo ở điện thoại giả lập, CPU chậm 6 lần và không có GPU: 35 khung hình/giây. **Chưa đo trên điện thoại thật**, nên mốc 60 khung hình/giây chưa được xác nhận.
- Lưu trên máy ở khoá `g9k_nerve_path_v1`. Dữ liệu hỏng thì bắt đầu mới, không lỗi.
- Tên game có 12 ngôn ngữ; 10 bản dịch ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/nerve-path.test.ts`, `tests/mobile/nerve-path.test.mjs` (sáu cỡ màn hình), `tools/db-test/own_game_nerve_path.test.sql`.
- Migration `20261222160800_own_game_nerve_path`: một dòng `GameCuration`. Áp lên Supabase sau khi gộp.

## 6. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/nerve-path/`, chụp lại bằng `node tools/games/nerve-path-shots.mjs`.

| | Điện thoại 390×844 | Máy tính 1440×900 |
| --- | --- | --- |
| Phút đầu | [Việt](anh/nerve-path/phone-vi-1-first-minute.webp), [Anh](anh/nerve-path/phone-en-1-first-minute.webp) | [Việt](anh/nerve-path/desktop-vi-1-first-minute.webp), [Anh](anh/nerve-path/desktop-en-1-first-minute.webp) |
| Giữa game | [Việt](anh/nerve-path/phone-vi-5-mid-game.webp), [Anh](anh/nerve-path/phone-en-5-mid-game.webp) | [Việt](anh/nerve-path/desktop-vi-5-mid-game.webp), [Anh](anh/nerve-path/desktop-en-5-mid-game.webp) |

**Chưa đặt được ảnh cạnh ảnh game top**, nên chưa thể kết luận đẹp ngang game top. Người duyệt nên mở nhóm game nối đường trên Poki hoặc CrazyGames bên cạnh ảnh này.

Tự nhận xét từ ảnh của game này:

- **Được:** ba màu xanh, tím, đỏ cho biết ngay đâu là giác quan, trung tâm, cơ. Mỗi tình huống có cảnh riêng, thấy rõ trước và sau. Phút đầu có bàn tay chỉ đường.
- **Còn yếu:** bàn chơi phẳng, ít chuyển động khi đang suy nghĩ. Bạn nhỏ chỉ có một kiểu tóc và áo. Ở khung chơi thấp trên điện thoại (357×592), màn có ba đường thì ô chỉ rộng khoảng 34px và cảnh nhỏ lại.

## 7. Việc còn lại

1. So ảnh với game top như mục 6.
2. Tiến sĩ đọc tài liệu 88b.
3. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung. Độ khó của 30 bàn mới chỉ được máy giải.
4. Áp migration sau khi gộp.
