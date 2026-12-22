# 82 · Chip Thăm Tế Bào Lá (Chip Visits a Leaf Cell): idle bên trong một tế bào lá

Trạng thái (22/12/2026): xong bản đầu, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu bước đặt ảnh cạnh game top (mục 7).

**Ranh giới với các phiên khác:** game này chỉ nói về bên trong một tế bào. DNA, phiên mã, dịch mã và Mendel thuộc tài liệu 84; cả cây và cả ruộng thuộc tài liệu 85. Ở đây nhân và ribosome chỉ được nhắc như bộ phận của tế bào.

| | |
| --- | --- |
| Mã game | `g9k-leaf-cell`, chơi ở `/play/g9k-leaf-cell`, file ở `public/g/leaf-cell/` |
| Thể loại | Idle, mô phỏng dây chuyền. Xếp vào `puzzle` vì kho chưa có danh mục idle |
| Kỹ năng | LOGIC (tìm và nới chỗ nghẽn), phụ MATH |
| Kiến thức | Sinh học 10, chương trình 2018 |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |

Nguồn khoa học của từng câu: [82b](82b-nguon-te-bao-la.md).

## 1. Cổng 1: Vì sao làm game này

### Mười game nhiều người chơi nhất

Tra ngày 22/12/2026 bằng **trích đoạn kết quả tìm kiếm, chưa mở toàn văn**. Các chỉ số không cùng loại: DAU là người chơi mỗi ngày, MAU là người chơi mỗi tháng. Vì vậy thứ tự chỉ để tham khảo.

| # | Game | Số người chơi | Loại số | Nguồn |
| --- | --- | --- | --- | --- |
| 1 | Honor of Kings | 139 triệu DAU, hơn 260 triệu MAU (10/2025) | Công ty | [CGTN](https://news.cgtn.com/news/2025-10-27/Honor-of-Kings-sets-new-record-with-139-million-daily-active-users-1HO6FItdj6o/p.html) |
| 2 | Roblox | 138 triệu DAU (quý 3/2026) | Công ty | [GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/) |
| 3 | Free Fire | hơn 100 triệu DAU (quý 2/2026) | Công ty | [Sea Limited](https://www.businesswire.com/news/home/20260810021050/en/Sea-Limited-Reports-Second-Quarter-2026-Results) |
| 4 | PUBG Mobile bản Trung Quốc | hơn 90 triệu DAU, mức đỉnh (quý 1/2026) | Công ty, qua báo | [WN Hub](https://wnhub.io/news/finance/item-50829) |
| 5 | Block Blast | 70 triệu DAU, 300 triệu MAU (1/2026) | Công ty. Bên thứ ba đo thấp hơn nhiều: 35,5 và 208,7 triệu | [Business Wire](https://www.businesswire.com/news/home/20260108572322/en), [Udonis](https://www.blog.udonis.co/statistics/block-blast) |
| 6 | Minecraft | 155 triệu MAU (10/2025) | Công ty | [Microsoft](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q1) |
| 7 | Subway Surfers | 100–150 triệu MAU (1/2026) | Công ty | [Business Wire](https://www.businesswire.com/news/home/20260115285583/en/) |
| 8 | Candy Crush Saga | khoảng 120 triệu MAU | Ước tính, các nơi ghi từ 81,5 tới 176 triệu | [PocketGamer.biz](https://www.pocketgamer.biz/candy-crush-saga-crosses-15bn-in-lifetime-in-app-revenue/) |
| 9 | Fortnite | khoảng 110 triệu MAU | Ước tính | [Icon Era](https://icon-era.com/statistics/epic-games/) |
| 10 | League of Legends | khoảng 130 triệu MAU | Ước tính yếu; số chính thức cuối là 100 triệu (2016) | [DemandSage](https://www.demandsage.com/league-of-legends-players-count/) |

### Idle, merge và mô phỏng

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| Poki, 5 game idle chơi nhiều nhất | My Perfect Hotel, Monkey Mart, Idle Ants, Blumgi Merge, Beach Boxing Simulator. Không có số lượt chơi | [Poki](https://poki.com/en/idle) |
| Monkey Mart | 3.786.845 lượt bình chọn | [Poki](https://poki.com/en/g/monkey-mart) |
| CrazyGames, thể loại clicker | 15 phút mỗi người, D1 6,6% (cả cổng 6,7%); hypercasual chỉ 8,6 phút | [CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/) |
| CrazyGames, Mad Evolution: Idle Merge | 8,7 điểm, khoảng 14.400 lượt bình chọn | [CrazyGames](https://www.crazygames.com/game/mad-evolution-idle-merge) |
| YouTube Playables | Simulation chiếm 17% số game, và có trung vị lượt chơi cao nhất trong các thể loại lớn | [Playables Radar](https://playablesradar.com/stats), bên thứ ba |
| Idle Miner Tycoon, idle dây chuyền | hơn 150 triệu lượt tải (2022) | [Kolibri](https://www.kolibrigames.com/press/kolibri-games-hit-title-idle-miner-tycoon-surpasses-150-million-downloads) |
| Cell to Singularity, idle về tiến hoá | khoảng 35–36 triệu lượt cài | [AppBrain](https://www.appbrain.com/app/cell-to-singularity-evolution/com.computerlunch.evolution), [AppGoblin](https://appgoblin.info/apps/com.computerlunch.evolution), ước tính |

**Chưa có** số liệu của chính Game9K về game idle, và chưa có số riêng cho người chơi Việt Nam.

### Cơ chế chung và ba điều đã chọn

Phần này là nhận định của người làm; chưa thấy nghiên cứu nào chứng minh nguyên nhân giữ chân của mười game trên.

| Cơ chế | Thấy ở | Trong game này |
| --- | --- | --- |
| **Vòng ngắn, mục tiêu kế tiếp rõ** | Block Blast, Candy Crush, Subway Surfers | Luôn có đúng một yêu cầu; một lượt khoảng 10 phút |
| **Xây thứ của mình, thấy nó lớn lên** | Minecraft, Roblox | Tế bào đầy dần bào quan; mỗi lần chia thì chiếc lá có thêm tế bào |
| **Dây chuyền có chỗ nghẽn** | Game idle kiểu nhà máy | Đường → ATP → protein → gửi đi; nới đúng chỗ nghẽn mới nhanh lên |

Không lấy: đấu hạng, mùa giải, mạng chơi hồi theo giờ, vật phẩm bán.

**Khoảng trống kho:** ở tài liệu 74 mục 1 đã đếm 19 trong 2.177 game có chữ idle, clicker hoặc incremental. Trong game tự làm chỉ có Chip Soi Giọt Nước Màu, game đó nói về quần thể sinh vật, không vào bên trong tế bào. Chưa tìm thấy bản web không mua bán nào về bên trong tế bào.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 76 | Mô phỏng và idle có số tốt; chủ đề sinh học có hit lớn. Trừ điểm vì D1 của clicker chỉ trung bình và chưa có số của Game9K |
| Khoảng trống (0,25) | 82 | Chưa có game về tế bào, nhưng đã có một game idle sinh học của nhà |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Như pond-drop: công bằng, nhưng trần 30 sao làm nhiều người hoà nhau |
| Làm đẹp trong một đợt (0,15) | 76 | Hình 2D vẽ bằng code, ít nhân vật |

G = 0,40·76 + 0,25·82 + 0,20·66 + 0,15·76 = **75,5**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Luật chơi

Người chơi chăm một tế bào của lá non cây *Arabidopsis thaliana*.

1. **Chạm vào tế bào** để đưa nước, CO₂ và khoáng vào: có thêm protein ngay.
2. **Dây chuyền bốn bước:** Lục lạp làm đường, Ty thể đổi đường thành ATP, Ribosome dùng ATP nối axit amin, Bộ máy Golgi gửi đi. Cả dây chuyền nhanh bằng bước hẹp nhất. Bước đó có chữ **"Nghẽn"** và viền cam.
3. **Bốn bộ phận giúp sức:** Màng sinh chất, Lưới nội chất hạt, Nhân, Không bào (thêm chỗ nên dựng rẻ hơn).
4. **Ngày và đêm:** 24 giờ trong tế bào bằng 80 giây chơi. Ban đêm lục lạp ngủ, tế bào sống nhờ tinh bột đã cất. Hết tinh bột thì chạy chậm lại còn một phần tư, không bao giờ chết.
5. **Phân tử chờ ngoài màng** đúng mỗi 40 giây, thứ tự cố định CO₂, nước, nitrate. Mỗi loại dạy một kiểu qua màng: khuếch tán, thẩm thấu, vận chuyển chủ động. Phân tử không tự biến mất.
6. **Enzyme:** đủ số lượng thì nâng cấp được một lần. Bước dây chuyền ×3, bộ phận giúp sức ×1,6.
7. **Chu kì tế bào:** G1 (đủ protein) → S (nhân đôi DNA, 25 giây) → G2 (đủ protein) → sẵn sàng chia.
8. **Nguyên phân làm bằng tay:** chạm nhân 3 lần (kì đầu), chạm từng nhiễm sắc thể trong 10 chiếc để xếp hàng (kì giữa), chạm để tách (kì sau), chạm 5 lần để xây vách từ giữa ra (kì cuối). Không đếm giờ, không thua được, có nút "Để tế bào tự chia".
9. **Tế bào mới trong lá** giữ mãi, mỗi tế bào giúp mọi việc nhanh thêm 6%, và mở nơi sống mới.

**Luật game không dùng số ngẫu nhiên ở đâu cả.** Có test giữ điều này.

| Nơi sống | Cần | Điều kiện | Yêu cầu riêng |
| --- | --- | --- | --- |
| Bậu cửa sổ | 0 | 12 giờ sáng | 25 lục lạp, 25 ty thể, 25 cụm ribosome |
| Ngày dài | 3 tế bào mới | 16 giờ sáng | 40 lục lạp |
| Ngày ngắn | 12 | 8 giờ sáng | 35 lục lạp, 35 ty thể |
| Nắng gắt | 30 | Lục lạp nép vào vách bên | 40 chồng Golgi |
| Dưới tán cây | 80 | Lục lạp trải ra đón sáng | 60 lục lạp |

**Khác pond-drop:** không lưới thức ăn, không đột biến, không may rủi; thay vào đó là chỗ nghẽn, ngày đêm và tự tay chia tế bào.

## 3. Lượt chơi và sao

- **Một lượt là một tế bào.** `round_start` ở lần chạm hoặc lần mua đầu tiên, `round_end` khi chia xong.
- **Điểm là tổng sao**, số nguyên từ 0 tới 30, cao hơn là tốt hơn. Protein và số tế bào không cộng vào điểm.
- Sao tự cộng, không có nút nhận. Không đếm ngược, không phạt.

| # | Yêu cầu | Sao |
| --- | --- | --- |
| 1 | Chạm 15 lần | 1 |
| 2 | 8 cụm ribosome | 1 |
| 3 | 8 ty thể | 1 |
| 4 | 10 lục lạp | 2 |
| 5 | Đưa 2 phân tử qua màng | 1 |
| 6 | Sống 20 giây ban đêm nhờ tinh bột | 2 |
| 7 | Một enzyme | 2 |
| 8 | 10 chồng Golgi, 2 tấm lưới nội chất | 3 |
| 9 | Dây chuyền thông suốt 60 giây, tính cộng dồn | 3 |
| 10 | 4 enzyme | 3 |
| 11 | Yêu cầu của nơi sống | 4 |
| 12 | Cả 8 bộ phận từ 5 trở lên | 4 |
| 13 | Qua G1, S, G2 | 3 |

Đo bằng người chơi máy (`node tools/games/leaf-cell-sim.mjs`). **Người thật sẽ chậm hơn; chưa thử với người thật.**

| Tế bào mới đang có | Nơi sống | Sao | Thời gian đủ sao |
| --- | --- | --- | --- |
| 0 (người mới) | Bậu cửa sổ | 30/30 | 10,8 phút |
| 3 | Ngày dài | 30/30 | 11,8 phút |
| 12 | Ngày ngắn | 30/30 | 9,7 phút |
| 30 | Nắng gắt | 30/30 | 4,1 phút |
| 80 | Dưới tán cây | 30/30 | 2,7 phút |
| 400 | Bậu cửa sổ | 30/30 | 2,3 phút |

Người mới đạt được đúng 30 sao như người chơi lâu, ngay ở tế bào đầu. Đánh đổi: nhiều người sẽ hoà nhau ở hạng 1. Chờ lâu nhất giữa hai lần mua khoảng 28 giây.

**Đã kiếm** (giữ mãi, không tiêu được): sao nhiều nhất, tế bào mới, sổ quan sát, mốc lịch sử. **Để tiêu:** protein, hết tế bào thì bắt đầu lại. Không có tiền thứ hai, không bán gì.

## 4. Sổ quan sát, đúng tỉ lệ, tạm dừng

- **Sổ quan sát:** 8 bộ phận, mỗi bộ phận 4 điều, tổng 32. Cứ 4 điều mở một trong 8 mốc lịch sử khoa học.
- **Đúng tỉ lệ:** ba khung nhìn có thước 5 µm, 500 nm, 20 nm. Bào quan vẽ theo cỡ thật ở 82b. **Cỡ nhân chưa có số đo trực tiếp**, màn hình ghi là ước lượng.
- **Kiến thức chỉ ở trang đứng yên** hoặc dòng ngắn tự tắt khi một việc vừa xảy ra. Chip không xuất hiện khi đang chơi.
- **Vắng mặt:** nửa tốc độ, tối đa 8 giờ. Chỉnh lùi đồng hồ máy thì không được cộng.
- **Lưu:** `localStorage`, khoá `g9k_leaf_cell_v1`. Không gửi đi đâu.

## 5. Chỗ game đơn giản hoá, chờ tiến sĩ xác nhận

- **Đường tính thành glucose, mỗi glucose 30 ATP, mỗi axit amin 4 ATP.** Lục lạp thật xuất đường ba carbon và cất tinh bột; ATP còn dùng cho rất nhiều việc khác.
- **Khoảng 7 axit amin mỗi glucose** là phép chia 30/4 của game, không phải số đo.
- **Mọi protein đều đi qua Golgi.** Ngoài đời nhiều protein ở lại bào tương, vào nhân, lục lạp hay ty thể.
- **Ribosome, ty thể, lục lạp nhân tốc độ ở mốc 10, 25, 40…** là luật chơi.
- **"Nâng cấp" nhân, không bào, màng** là cách nói của game; tế bào chỉ có một nhân.
- **Hết tinh bột thì chạy một phần tư** là số của game.
- **Pha S dài 25 giây, G1 và G2 theo lượng protein:** thời lượng thật tính bằng giờ.
- **Kì giữa trong game chờ người chơi xếp hàng.** Kì trước giữa (prometaphase) gộp vào kì đầu. Kì cuối gộp cả phân chia tế bào chất.
- **Tế bào con bắt đầu lại với ít bào quan.** Ngoài đời mỗi bên nhận khoảng một nửa; màn "Tế bào thứ N" nói rõ điều này.
- **Số tế bào mới trong lá** tính theo công thức của game.
- **Hình:** bào quan có mặt cười, lục lạp "ngủ" ban đêm, đường và ATP bay ngang qua không bào, cảnh chơi không theo tỉ lệ.

Game không ghi nhãn "Đã kiểm chứng kiến thức". Phiên kiểm chứng đã soát 16 mục: 12 đúng, 4 cần sửa (đã sửa hết), không mục nào sai. Đây là soát bằng AI, chưa thay được chữ ký của tiến sĩ. Chi tiết ở 82b, mục 7.

## 6. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `cell.js`: tế bào và khung đúng tỉ lệ trên canvas. `mitosis.js`: màn chia. `art.js`: hình. `text.js`: chữ. `game.js`: nút, lưu, lượt chơi.
- Hình bào quan vẽ một lần rồi giữ lại, nên mỗi khung hình chỉ dán ảnh. Máy yếu thì tự giảm độ phân giải.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản dịch ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/leaf-cell.test.ts`, `tests/mobile/leaf-cell.test.mjs`, `tools/db-test/own_game_leaf_cell.test.sql`.
- Migration `20270122140100_own_game_leaf_cell`: một dòng `GameCuration`. Áp sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/leaf-cell/`, chụp lại bằng `node tools/games/leaf-cell-shots.mjs`.

**Chưa đặt được ảnh cạnh ảnh.** Mạng của phiên chặn `poki.com` và `crazygames.com`, nên **chưa kết luận được game đẹp bằng game top**. Người duyệt nên mở [Idle Ants](https://poki.com/en/g/idle-ants) và [Monkey Mart](https://poki.com/en/g/monkey-mart) bên cạnh ảnh của game này.

Tự nhận xét:

- **Được:** tám bộ phận có màu và dáng riêng, nhận ra được ở cỡ nhỏ. Ngày và đêm khác hẳn nhau. Chỗ nghẽn thấy ngay. Màn chia tế bào là điểm riêng.
- **Còn yếu:** hình 2D, không có chiều sâu như game idle 3D. Trên điện thoại, ribosome và Golgi khá nhỏ. Từ khoảng 16 lục lạp trở lên thì hình không đông thêm, chỉ con số tăng.

## 8. Tên đề xuất

| Tiếng Việt | Tiếng Anh | Ghi chú |
| --- | --- | --- |
| **Chip Thăm Tế Bào Lá** (đang dùng) | Chip Visits a Leaf Cell | Nói đúng nơi chơi, cùng kiểu với tên các game Chip |
| Chip Xây Tế Bào | Chip Builds a Cell | Ngắn, nhấn vào việc xây |
| Chip Vào Trong Chiếc Lá | Chip Inside the Leaf | Gợi tò mò, kém rõ về tế bào |

## 9. Việc còn lại

1. Chủ dự án duyệt ảnh và tên, so với game top như mục 7.
2. Tiến sĩ sinh học đọc mục 5 và 82b.
3. Đối chiếu sách giáo khoa in: số ATP và tên bài.
4. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
5. Áp migration sau khi gộp.
