# 85 · Chip Chăm Ruộng Lúa (Rice Field): idle nuôi một khóm lúa qua 120 ngày

Trạng thái (22/12/2026): **chủ dự án đã duyệt ảnh và tên "Chip Chăm Ruộng Lúa"** (22/12/2026, phiên cha chuyển lời). Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu bước đặt ảnh cạnh ảnh game top (mục 7). Phiên kiểm chứng đã soát 23 mục (21 đúng, 2 đã sửa); kiến thức vẫn **chờ tiến sĩ xác nhận** (tài liệu 85b).

| | |
| --- | --- |
| Mã game | `g9k-rice-field`, chơi ở `/play/g9k-rice-field`, file ở `public/g/rice-field/` |
| Thể loại | Idle, chăm cây, mô phỏng. Xếp vào `puzzle` như Chip Soi Giọt Nước Màu, vì kho chưa có danh mục idle |
| Kỹ năng | LOGIC, phụ MATH |
| Chủ đề | Sinh học 11, phần thực vật, ở cấp cả cây và cả ruộng. Loài: lúa *Oryza sativa* |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |
| Tên đã duyệt | **Chip Chăm Ruộng Lúa** / Chip and the Rice Field. Đã cân nhắc: Chip Và Hạt Thóc Giống / Chip and the Rice Seed; Chip Giữ Đồng Lúa Xanh / Chip Keeps the Paddy Green |

## 1. Cổng 1: Vì sao làm game này

### Mười game nhiều người chơi nhất thế giới

**Đọc bảng này cẩn thận.** Phiên chỉ đọc được phần tóm tắt của công cụ tìm kiếm, vì mạng chặn trang gốc. Các trang tổng hợp nói khác nhau và ít trang dẫn báo cáo của hãng. Vì vậy thứ hạng từ số 2 trở đi chỉ là ước chừng.

| # | Game | Người chơi mỗi tháng | Nguồn tổng hợp | Điều giữ chân người chơi |
| --- | --- | --- | --- | --- |
| 1 | Roblox | khoảng 380 triệu | [16Best](https://gaming.16best.net/most-played-games/), [Stanshop](https://www.stanshop.co/blog/most-played-games-right-now-in-2026) | Xây dựng, nhiều trò ngắn, game vườn |
| 2 | Honor of Kings | hơn 260 triệu | [các trang tổng hợp 2026](https://www.demandsage.com/most-played-games-right-now/) | Ván ngắn, vai trò rõ |
| 3 | Minecraft | 140–212 triệu | [16Best](https://gaming.16best.net/most-played-games/), [CPS Test](https://cpstest.click/en/articles/most-active-players-games-2026-232) | Xây dựng, trồng trọt, tự đặt mục tiêu |
| 4 | Candy Crush Saga | 88–270 triệu | [Bloggers Ideas](https://www.bloggersideas.com/most-played-video-games-right-now/) | Màn ngắn, mục tiêu rõ, sao theo màn |
| 5 | PUBG Mobile | khoảng 130 triệu, có nguồn thấp hơn nhiều | như trên | Ván ngắn, chơi cùng bạn |
| 6 | Free Fire | khoảng 130 triệu | như trên | Ván ngắn, chạy trên máy yếu |
| 7 | League of Legends | 117–150 triệu | [Atriarch](https://www.atriarch.com/what-is-the-most-played-game-in-the-world-right-now/) | Thạo dần, đọc tình huống |
| 8 | Mobile Legends | khoảng 110 triệu (2025) | [Wikipedia: Moonton](https://en.wikipedia.org/wiki/Moonton) | Ván ngắn |
| 9 | Fortnite | 75–110 triệu | [Twinstrata](https://www.twinstrata.com/most-played-games-right-now/) | Mùa mới, bản đồ đổi |
| 10 | Among Us | khoảng 20 triệu (2024, đã cũ) | như trên | Việc nhỏ, dễ hiểu ngay |

Danh sách này trộn từ nhiều trang, không phải một bảng xếp hạng chính thức. Chưa tìm được số dùng được cho Subway Surfers.

### Game trồng cây và idle

- **Grow a Garden** (trong Roblox) có 21,3–21,6 triệu người chơi **cùng lúc** vào tháng 6/2025 ([PocketGamer.biz](https://www.pocketgamer.biz/robloxs-grow-a-garden-hits-industry-record-213m-concurrent-users-surpassing-pubg-fortnite-and-more), [Tubefilter](https://www.tubefilter.com/2025/08/25/roblox-grow-garden-steal-brainrot-admin-war-record/)). Đây là bằng chứng mạnh nhất: chăm cây lớn dần là việc rất nhiều người muốn chơi.
- **Poki:** năm game idle chơi nhiều nhất theo chính trang của Poki là My Perfect Hotel, Monkey Mart, Idle Ants, Blumgi Merge, Beach Boxing Simulator ([Poki idle](https://poki.com/en/idle)). Monkey Mart có trồng trọt. Đứng đầu mục nông trại trên điện thoại là Harvest Simulator ([Poki farm](https://poki.com/en/farm)). Trang không ghi ngày.
- **CrazyGames:** đầu mục nông trại là Mergest Kingdom, Farm Merge Valley, Country Life Meadows (theo kết quả tìm kiếm). Thể loại clicker: chơi trung bình 15 phút, D1 6,6% ([CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/), đã ghi trong tài liệu 74).
- **YouTube Playables:** Simulation chiếm 22,3% lượt chơi, đứng thứ hai ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba, số đã có trong skill cổng 1). Đợt này không tìm được số mới hơn.
- **Ruộng lúa rất quen với người Việt:** khoảng 7,13 triệu ha gieo trồng trong năm 2025 theo ước tính của cơ quan thống kê ([NSO](https://www.nso.gov.vn/en/)).
- **Chưa có** số liệu của chính Game9K về game idle hay game trồng cây.

### Cơ chế chung và ba cơ chế đã chọn

Các game trên có chung: vòng lặp ngắn, một mục tiêu rõ mỗi lúc, thấy vật mình chăm lớn lên, sưu tập, và lượt sau mạnh hơn lượt trước. Game này chọn ba:

1. **Thấy cây lớn lên** (nhóm game vườn): cả khóm lúa đổi hình theo sáu giai đoạn có thật.
2. **Một mục tiêu nhỏ mỗi lúc, có sao** (nhóm game theo màn).
3. **Vụ sau mạnh hơn nhờ hạt giống giữ lại** (nhóm idle).

**Không lấy** từ các game đó: tên, hình, nhạc, giao diện, cửa hàng, cây hiếm rơi ngẫu nhiên, đồng hồ chờ, sự kiện có hạn giờ, trộm cây của người khác.

**Khoảng trống kho** (đếm 22/12/2026): 19 trong 2.177 game có chữ idle, clicker hoặc incremental; 12 game có chữ farm, phần lớn là tìm đồ vật hoặc cho trẻ nhỏ. Không game nào nói về cách cây lúa lớn.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 82 | Grow a Garden đạt kỷ lục, nông trại và idle đứng cao trên Poki. Trừ điểm vì nguồn là bên thứ ba và chưa có số của Game9K |
| Khoảng trống (0,25) | 86 | Chưa có game về cây lúa. Trừ điểm vì nhà mình vừa có một game idle |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Sao công bằng giữa người mới và người cũ, nhưng trần 30 làm nhiều người hoà |
| Làm đẹp trong một đợt (0,15) | 72 | Hình 2D vẽ bằng code |

G = 0,40·82 + 0,25·86 + 0,20·66 + 0,15·72 = **78,3**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Luật chơi

Người chơi chăm một khóm lúa. Lá làm ra **đường**; đường là thứ duy nhất để tiêu.

1. **Chạm vào cây lúa** để có đường ngay.
2. **Rễ → Thân → Lá là một chuỗi.** Khâu yếu nhất quyết định tốc độ. Nuôi khâu khác thì thẻ ghi "Chưa tăng: chờ lá". Đây là điểm riêng của game, mượn ý của định luật tối thiểu (Liebig).
3. **Nhánh và Bông** nhân tốc độ của cả khóm lên.
4. **Mực nước** vơi dần vì cây thoát hơi nước. Giữ trong vùng xanh thì ×1,5. Vùng xanh đổi theo giai đoạn.
5. **Đọc lá:** khi thiếu đạm, lân hoặc kali, cả khóm đổi màu hay thấp đi. Chọn đúng chất thì cây hồi và được đường bằng 12 giây. Chọn sai không mất gì. Bón đạm khi đã đủ thì cây ngả trong 15 giây.
6. **Hormone:** sáu hormone, bật một lần mỗi vụ.
7. **Dụng cụ:** bảng so màu lá, ống đo mực nước, bèo hoa dâu.
8. **Gặt:** cây tới ngày 120 thì gặt được. Mỗi hạt giống giữ lại cho mọi vụ sau thêm 8% đường.
9. **Bốn vùng** mở theo số hạt giống: Cửu Long (0), Sông Hồng (4), Bậc thang (12), Ven biển (24). Mỗi vùng giúp một bộ phận ×1,25; đó là luật của game, không phải số liệu nông nghiệp.

Không có gì ngẫu nhiên trong luật; test chặn `Math.random` trong `core.js`.

| Giai đoạn | Ngày | Vùng xanh của mực nước |
| --- | --- | --- |
| Nảy mầm | 0–5 | −2 tới 1 cm |
| Cây mạ | 5–20 | 1 tới 4 cm |
| Đẻ nhánh | 20–55 | −15 tới 5 cm (tưới ngập khô xen kẽ) |
| Làm đòng | 55–82 | 2 tới 5 cm |
| Trổ bông | 82–90 | 2 tới 5 cm |
| Chín | 90–120 | −15 tới 0 cm |

## 3. Lượt chơi, yêu cầu và sao

- **Một lượt là một vụ lúa.** `round_start` gửi ở lần chạm hoặc lần nuôi đầu tiên, `round_end` gửi khi bấm "Gặt vụ này".
- **Điểm là tổng sao trong vụ**, số nguyên 0–30, cao hơn là tốt hơn (DESC). Đường và hạt giống không cộng vào điểm.
- Luôn có một yêu cầu đang làm. Sao tự bay vào ô sao, không có nút "Nhận". Không đếm ngược, không phạt.

| # | Yêu cầu | Sao |
| --- | --- | --- |
| 1 | Chạm vào cây lúa 15 lần | 1 |
| 2 | Nuôi lá tới bậc 4 | 1 |
| 3 | Thêm hoặc bớt nước | 1 |
| 4 | Rễ, thân, lá đều tới bậc 6 | 2 |
| 5 | Soi cây bằng kính | 1 |
| 6 | Đọc đúng một dấu hiệu trên lá | 2 |
| 7 | Bật một hormone | 2 |
| 8 | Có 6 bậc nhánh | 3 |
| 9 | Giữ nước trong vùng xanh 90 giây, cộng dồn | 3 |
| 10 | Yêu cầu riêng của vùng | 4 |
| 11 | Đọc đúng cả ba dấu hiệu | 3 |
| 12 | Tới lúc trổ bông | 4 |
| 13 | Tới lúc chín | 3 |

Yêu cầu của vùng: Cửu Long lá bậc 50; Sông Hồng 9 bậc nhánh; Bậc thang giữ nước đủ 150 giây; Ven biển 3 hormone.

| Thứ | Loại | Ghi chú |
| --- | --- | --- |
| Sao, điều đã thấy, mốc lịch sử | Đã kiếm | Không tiêu được, không mua được |
| Hạt giống | Đã kiếm | Giúp lớn nhanh hơn, không cộng điểm |
| Đường | Để tiêu | Hết vụ thì về 0 |

**Quay lại sau khi vắng:** cây vẫn lớn với nửa tốc độ, tính tối đa 8 giờ. Cây không bao giờ chết, không có thông báo.

## 4. Nhịp chơi

Đo bằng người chơi máy (`node tools/games/rice-field-sim.mjs`). **Người thật sẽ chậm hơn; chưa thử với người thật.**

| Lúc | Vụ đầu |
| --- | --- |
| 0:06 | Xong hai yêu cầu đầu |
| 0:17 | Cây mạ |
| 0:53 | Đẻ nhánh |
| 2:08 | Làm đòng |
| 4:36 | Trổ bông |
| 9:26 | Chín, đủ 30 sao |

Chờ lâu nhất giữa hai lần nuôi là 21 giây. Vụ 2 mất 7:59, vụ 7 còn 3:25. Test chạy cả bốn vùng và vùng nào cũng đạt đủ 30 sao, nên người mới ngang điểm người cũ ngay từ vụ đầu.

## 5. Phần học

- **Kính soi** có bốn cảnh: lông hút, khí khổng, bó mạch, hoa lúa. Mỗi cảnh có một thao tác thấy kết quả ngay, ví dụ "Thử thiếu nước" thì khí khổng đóng lại. Lông hút và khí khổng vẽ **đúng tỉ lệ**, có thước. Hai cảnh kia ghi rõ không theo tỉ lệ.
- **Sổ quan sát:** 24 điều, tự ghi khi người chơi gặp.
- **Lịch sử:** tám mốc, cứ thấy 3 điều thì mở một mốc.
- **Thí nghiệm:** kéo nhiệt độ để so lúa C3 với ngô C4; kéo độ dài ngày để xem khi nào lá tạo florigen. Ghi rõ là hình minh hoạ, không phải số đo.
- Kiến thức chỉ hiện ở màn đứng yên. Trên cây, chấm xanh là nước đi lên, chấm vàng là đường đi xuống.
- Chip không xuất hiện khi đang chơi (tài liệu 43).
- **An toàn:** mỗi khi chọn đạm, lân, kali, game nhắc "Ngoài đời, phân bón chỉ người lớn được dùng". Game không nói liều lượng hay cách pha, không nhắc thuốc trừ sâu.

Từng câu, nguồn và chỗ đơn giản hoá: `85b-nguon-khoa-hoc-cay-lua.md`.

## 6. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `art.js`: cảnh ruộng và cây lúa trên canvas. `lens.js`: bốn cảnh soi. `text.js`: mọi câu chữ. `game.js`: nút, lưu, lượt chơi.
- Tải 119 KB nén, kể cả font. Không gọi mạng ngoài. Lưu ở `localStorage`, khoá `g9k_rice_field_v1`.
- Đo như tài liệu 80 (CPU chậm 6 lần, **không GPU**): 17 khung hình/giây, so với 21 của Chip Soi Giọt Nước Màu đo cùng lúc. Vẽ một khung mất khoảng 1,4 ms JavaScript trên máy thử. **Chưa đo trên điện thoại thật**, nên chưa khẳng định được 60 khung hình/giây.
- Máy chậm thì tự giảm độ phân giải. Máy bật giảm chuyển động thì cảnh đứng yên.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Migration `20261222185000_own_game_rice_field`: một dòng `GameCuration`. Phiên cha áp sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/rice-field/`, chụp lại bằng `node tools/games/rice-field-shots.mjs`.

**Chưa đặt được ảnh cạnh ảnh.** Mạng của phiên chặn `poki.com` và `crazygames.com`, nên **chưa kết luận được cổng 2 đã đạt**. Người duyệt nên mở [Monkey Mart](https://poki.com/en/g/monkey-mart) và mục [nông trại của Poki](https://poki.com/en/farm) bên cạnh ảnh của game này.

Tự nhận xét từ ảnh:

- **Được:** cây lúa to, rõ, đổi hình hẳn qua sáu giai đoạn. Mặt cắt cho thấy cả rễ, nước và đất. Bốn vùng có bốn nền khác nhau. Dấu hiệu thiếu khoáng nhìn thấy trên cả ruộng.
- **Đã sửa sau khi duyệt:** phút đầu có thêm bờ ruộng, mạ dày hơn, mầm to hơn, ếch và chuồn chuồn. Chiều cao cây tính theo mép dưới ô số đường nên ngọn lúa không còn chạm vào ô.
- **Còn yếu:** hình 2D, không có nhân vật để yêu mến như game top. Khung chơi nhỏ trên điện thoại chỉ hiện được một hai dòng thẻ nuôi.

## 8. Việc còn lại

1. So ảnh với game top như mục 7.
2. Tiến sĩ sinh học đọc tài liệu 85b.
3. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
4. Áp migration sau khi gộp.
