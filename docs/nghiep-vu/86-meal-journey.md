# 86 · Chip Du Lịch Trong Bụng (Meal Journey; tên làm việc cũ: Chip Theo Chân Bữa Cơm): theo thức ăn qua hệ tiêu hoá

Trạng thái (22/12/2026): xong bản đầu, tên đã duyệt, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu một bước: đặt ảnh cạnh game top, xem mục 7.

| | |
| --- | --- |
| Mã game | `g9k-meal-journey`, chơi ở `/play/g9k-meal-journey`, file ở `public/g/meal-journey/` |
| Thể loại | Idle kết hợp quản lý dây chuyền. Xếp vào `puzzle` vì kho chưa có danh mục idle |
| Kỹ năng | LOGIC, phụ REFLEX |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |
| Nguồn khoa học | [86b](86b-nguon-meal-journey.md) |

**Tên** (chủ dự án duyệt 22/12/2026): **"Chip Du Lịch Trong Bụng"**, tiếng Anh "Chip's Tummy Trip". Mã game và đường dẫn giữ nguyên. Tên làm việc trước đó: "Chip Theo Chân Bữa Cơm". Tên không chọn: "Chip Và Hạt Cơm Tí Hon".

## 1. Cổng 1: Vì sao làm game này

### Top 10 game nhiều người chơi nhất thế giới, 2025–2026

Mạng của phiên không mở được trang nguồn, nên các số dưới đây đọc từ **bản tóm tắt kết quả tìm kiếm** ngày 22/12/2026. Trừ dòng Roblox, đây là ước tính của bên thứ ba và các nguồn lệch nhau nhiều. Thứ tự chỉ để tham khảo.

| # | Game | Người chơi hằng tháng | Nguồn | Độ tin |
| --- | --- | --- | --- | --- |
| 1 | Roblox | khoảng 380 triệu; 138 triệu mỗi ngày trong quý 3/2026 | Nhóm trang tổng hợp; số theo ngày từ báo cáo quý, qua [GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/) | Số theo ngày: tốt. Số theo tháng: ước tính |
| 2 | Block Blast | 300 triệu theo hãng; 209–213 triệu theo AppMagic | [PocketGamer.biz](https://www.pocketgamer.biz/block-blast-reaches-70m-daily-active-users-and-300m-monthly-active-users-worldwide), [Udonis](https://www.blog.udonis.co/statistics/block-blast) | Lệch nhau |
| 3 | Honor of Kings | trên 260 triệu | Một trang trong nhóm tổng hợp, chưa đối chiếu được | Yếu |
| 4 | Minecraft | 140–212 triệu | Nhóm trang tổng hợp | Lệch nhau |
| 5 | Candy Crush Saga | 88–270 triệu | Nhóm trang tổng hợp | Lệch nhau |
| 6 | Free Fire | khoảng 130 triệu | Nhóm trang tổng hợp | Ước tính |
| 7 | League of Legends | 115–150 triệu | Nhóm trang tổng hợp | Lệch nhau |
| 8 | Fortnite | 75–110 triệu | Nhóm trang tổng hợp | Lệch nhau |
| 9 | PUBG Mobile | 32–130 triệu | Nhóm trang tổng hợp | Lệch nhau |
| 10 | Genshin Impact | chưa tìm được số | | Không có |

**Nhóm trang tổng hợp** gồm [DemandSage](https://www.demandsage.com/most-played-games-right-now/), [16best](https://gaming.16best.net/most-played-games/), [Atriarch](https://www.atriarch.com/what-is-the-most-played-game-in-the-world-right-now/), [Bloggers Ideas](https://www.bloggersideas.com/most-played-video-games-right-now/), [StanShop](https://www.stanshop.co/blog/most-played-games-right-now-in-2026), [CPS Test](https://cpstest.click/en/articles/most-active-players-games-2026-232) và [Pogo](https://www.pogo.com/most-popular-online-games). Công cụ tìm kiếm trả về số chung cho cả nhóm, không cho biết chắc số nào nằm ở trang nào.

Game có người dùng hằng tháng cao nhất mà gần với game web là Block Blast: học trong vài giây, chơi được ngay.

**Idle, quản lý và mô phỏng trên web**

- **Poki** ghi năm game idle chơi nhiều nhất: My Perfect Hotel, Monkey Mart, Idle Ants, Blumgi Merge, Beach Boxing Simulator ([trang idle](https://poki.com/en/idle)). Hai game đầu là game quản lý. Poki không công bố số lượt.
- **CrazyGames:** Idle Game Dev Simulator được 9,4 điểm từ 19.465 phiếu ([trang game](https://www.crazygames.com/game/idle-game-dev-simulator)). Đứng đầu trang quản lý là Forest Nothing, Farm Merge Valley, Cars & Trucks For Sale ([trang quản lý](https://www.crazygames.com/t/management)).
- **YouTube Playables:** mô phỏng chiếm 22,3% lượt chơi, đứng thứ hai ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba, số ghi sẵn trong skill `game9k-own-game-quality`, chưa tra lại). Hypermarket 3D: Store Cashier, một game quản lý cửa hàng, vào nhóm 10 game mới chơi nhiều nhất mùa hè 2026 ([Mediacube](https://mediacube.io/en/blog/youtube-playables-game-mechanics)).
- **Cell to Singularity**, game idle khoa học: khoảng 35–36 triệu lượt cài (nguồn ở tài liệu 74). Đây là bằng chứng mạnh nhất rằng idle về khoa học có người chơi.

### Cơ chế đã học, không lấy tên, hình hay màn chơi

| Cơ chế | Thấy ở | Trong game này |
| --- | --- | --- |
| Dây chuyền nhiều trạm, chỗ nào nghẽn thì nâng chỗ đó | Game quản lý và idle đứng đầu Poki, CrazyGames | Thức ăn đi qua miệng, dạ dày, ruột non, ruột già. Trợ thủ còn ngủ thì thức ăn trôi qua mà không được hấp thụ |
| Hiểu luật trong vài giây, mỗi lần chạm có kết quả ngay | Block Blast, Candy Crush | Chạm món ăn là thấy nó vào miệng; chạm đúng lọ enzyme là thấy chất bị cắt |
| Mở dần nội dung mới, tự chọn việc làm tiếp | Roblox, Minecraft | Mười trợ thủ, năm bữa ăn, sổ quan sát |

Cố ý **không** học: hộp quà ngẫu nhiên, vé mùa, sự kiện hết hạn, chuỗi ngày, cửa hàng.

### Khoảng trống của kho

Đếm ngày 22/12/2026 trong 2.177 game: 19 game có chữ idle, clicker hoặc incremental; 24 game có chữ tycoon hoặc management; **không game nào** có chữ human body, anatomy, biology hay enzyme. Một game có chữ về dạ dày hoặc ruột, là game bác sĩ.

**Đã có studio nào làm chưa?** Tìm một lượt không thấy game idle nào trên web về hệ tiêu hoá.

### Điểm G

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 74 | Quản lý và mô phỏng đứng đầu các cổng web, idle khoa học có hit lớn. Trừ điểm vì chưa có số nào riêng cho chủ đề tiêu hoá và chưa có số của Game9K |
| Khoảng trống (0,25) | 84 | Chưa có game nào về cơ thể người. Trừ điểm vì bảy phiên khác cũng đang làm game khoa học |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Như tài liệu 74: công bằng, nhưng trần 30 sao làm nhiều người hoà nhau |
| Làm đẹp trong một đợt (0,15) | 72 | Hình 2D vẽ bằng code |

0,40·74 + 0,25·84 + 0,20·66 + 0,15·72 = **G = 74,6**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Luật chơi

1. **Chạm vào một món** để gắp một miếng. Mỗi miếng thành bốn phần thuộc năm nhóm: tinh bột, protein, chất béo, chất xơ, vitamin và nước.
2. **Thức ăn tự đi:** miệng, thực quản, dạ dày, đầu ruột non, ruột non, ruột già. Cả đường khoảng nửa phút.
3. **Nhỏ enzyme đúng chỗ, đúng chất.** Lọ sáng lên khi có chất nó cắt được. Nhỏ kịp thì phần việc đó được gấp đôi và làm tới bốn phần một lúc. Nhỏ sai không mất gì, game nói lý do bằng một câu.
4. **Trợ thủ tự làm** khi miếng thức ăn đi quá nửa chặng. Vì vậy để máy tự chạy cũng được, còn chơi tay thì lợi hơn.
5. **Lông ruột hấp thụ** phần đã cắt xong. Mỗi phần thành dưỡng chất, dùng để nâng trợ thủ.
6. **Đủ năm nhóm chất** trong 30 phần gần nhất thì được ×1,5. Bông hoa năm cánh ở góc cho biết nhóm nào còn thiếu.
7. **Đũa tự gắp** lấy món đang thiếu chất.
8. **Dọn bữa** khi có 6 trợ thủ thức: nhận công thức, mỗi công thức thêm 10% dưỡng chất, giữ mãi. Trợ thủ bắt đầu lại.
9. **Năm bữa** mở theo tổng công thức: Cơm nhà (0), Phở gà (3), Bánh mì trứng (7), Xôi đậu xanh (13), Mâm Tết (21).

| Chất | Đường đi trong game |
| --- | --- |
| Tinh bột | amylase (miệng hoặc đầu ruột non) → enzyme thành ruột → glucose vào máu |
| Protein | pepsin (dạ dày) → trypsin (đầu ruột non) → enzyme thành ruột → amino acid vào máu. Trypsin cắt được cả protein chưa gặp pepsin |
| Chất béo | mật → lipase → acid béo vào bạch huyết |
| Chất xơ | vi khuẩn lên men ở ruột già |
| Vitamin, nước | hấp thụ thẳng |

Luật không có yếu tố ngẫu nhiên nào. Có test giữ điều này.

**Khác Chip Soi Giọt Nước Màu:** ở đó người chơi giữ cân bằng một quần thể. Ở đây có một dòng chảy, và người chơi chọn đúng việc, đúng lúc, đúng chỗ.

**Theo chân một miếng:** mỗi lúc có một phần thức ăn mang viền tím. Một dòng chữ ngắn kể nó đang ở đâu và vừa thành gì. Đây là cách kể chuyện "đi theo một hành trình" mà chủ dự án thích.

## 3. Lượt chơi, yêu cầu và sao

- **Một lượt là một bữa.** `round_start` gửi ở lần chạm đầu tiên, `round_end` gửi khi bấm "Dọn bữa này".
- **Điểm là tổng sao**, số nguyên 0–30, cao hơn là tốt hơn. Dưỡng chất, công thức và tốc độ không cộng vào điểm.
- Luôn có đúng một yêu cầu. Không đếm ngược, không phạt, không nút "Nhận".

| # | Yêu cầu | Sao |
| --- | --- | --- |
| 1 | Gắp 5 miếng | 1 |
| 2 | Đưa 10 phần vào cơ thể | 1 |
| 3 | Amylase bậc 5 | 1 |
| 4 | Pepsin cắt 8 phần protein | 2 |
| 5 | Nhỏ enzyme đúng chỗ 8 lần | 2 |
| 6 | Lắp đũa tự gắp | 1 |
| 7 | Hấp thụ 8 phần chất béo | 3 |
| 8 | Xem ống tiêu hoá duỗi thẳng | 1 |
| 9 | Vi khuẩn lên men 10 phần chất xơ | 3 |
| 10 | Giữ đủ năm nhóm chất 45 giây, tính cộng dồn | 3 |
| 11 | Đánh thức đủ mười trợ thủ | 4 |
| 12 | Yêu cầu riêng của bữa | 4 |
| 13 | Tám trợ thủ lên bậc 25 | 4 |

**Nhịp chơi**, đo bằng người chơi máy (`node tools/games/meal-journey-sim.mjs`). Người thật sẽ khác; chưa thử với người thật.

| Bữa | Công thức đã có | Thời gian để đủ 30 sao |
| --- | --- | --- |
| 1, Cơm nhà | 0 | 11,1 phút |
| 2, Phở gà | 3 | 9,5 phút |
| 4 | 10 | 6,7 phút |
| 7, Mâm Tết | 21 | 4,5 phút |

Bảng tuần lấy điểm cao nhất, nên người mới có thể ngang người cũ ngay trong bữa đầu. Chờ lâu nhất giữa hai lần mua ở bữa đầu: 52 giây.

**Kiếm được, không tiêu được:** sao, công thức, sổ quan sát. **Để tiêu:** dưỡng chất, loại tiền duy nhất. Không bán gì.

**Vắng mặt:** bữa ăn vẫn được tiêu hoá với nửa tốc độ, tối đa 8 giờ. Không mất gì, không thông báo.

## 4. Phần học

- **Sổ quan sát:** mười trợ thủ, mỗi trợ thủ ba điều, mở bằng cách đánh thức, để làm việc 60 lần, đưa lên bậc 25. Năm mốc lịch sử khoa học.
- **Nếu duỗi thẳng ra:** thực quản, ruột non, ruột già vẽ **đúng tỉ lệ chiều dài** cạnh một bạn cao 1,4 m, kèm thời gian thức ăn thật sự ở mỗi đoạn.
- **Ba thí nghiệm**, mỗi cái một câu, một thao tác, thấy kết quả ngay: pepsin và pH; mật chia giọt mỡ; nếp ruột.
- **Chạm vào một cơ quan** trên hình thì có một câu nói nó làm gì.
- Chip chỉ ở màn kết bữa, không che bàn chơi.

### Phạm vi so với sách

KHTN 8 (chương trình 2018) có bài về dinh dưỡng và tiêu hoá ở người trong cả ba bộ: bài 32 bộ Kết nối tri thức, bài 32 bộ Chân trời sáng tạo, bài 29 bộ Cánh diều ([VnDoc](https://vndoc.com/ly-thuyet-khoa-hoc-tu-nhien-8-ket-noi-tri-thuc-bai-32-319709), [VnDoc CTST](https://vndoc.com/khoa-hoc-tu-nhien-8-bai-32-he-tieu-hoa-o-nguoi-315350)). Tôi đọc qua trang tóm tắt, **chưa mở được sách**. Các ý trong bài khớp với game: tiêu hoá cơ học và hoá học, amylase, pepsin, dịch mật nhũ tương hoá, lông ruột, máu và bạch huyết. Trypsin, enzyme thành ruột, acid béo chuỗi ngắn và secretin là phần **mở rộng**, gần với Sinh học 11.

## 5. Đơn giản hoá và phần Chờ tiến sĩ xác nhận

Màn chơi ghi "Hình vẽ và luật chơi đã đơn giản hoá, chờ tiến sĩ xác nhận" ở thẻ tạm dừng, sổ quan sát và cột trái trên máy tính. Cuối sổ quan sát có bốn câu nói rõ game bỏ qua điều gì.

- Tuyến tuỵ còn enzyme cắt protein khác (chymotrypsin, carboxypeptidase). Game chỉ vẽ trypsin.
- Mật giúp lipase nhanh hơn nhiều, không phải cổng bắt buộc như trong game.
- Ruột non cũng nhận peptide rất ngắn rồi cắt nốt bên trong tế bào.
- Bốn phần của mỗi món cho biết chất chính, không phải khẩu phần thật. Tinh bột còn sót xuống ruột già thì vi khuẩn lên men.
- Thời gian trong game khoảng nửa phút; mức ×1,5 khi đủ năm nhóm là luật chơi.
- Thí nghiệm pH: hai mốc 2 và 6 có nguồn, đường nối giữa hai mốc là của game. Thí nghiệm nếp ruột chỉ minh hoạ.
- Vi khuẩn vẽ to hơn thật rất nhiều. Ruột non vẽ ít khúc hơn thật.

**Chờ tiến sĩ:** toàn bộ câu trong [86b](86b-nguon-meal-journey.md) và bảng đường đi ở mục 2.

**An toàn:** không nói về cân nặng, ăn kiêng, đếm calo, bệnh hay thuốc; hình là sơ đồ, không có hình nội tạng thật. Có test chặn những chữ này.

## 6. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `scene.js`: cơ thể trên canvas. `art.js`: món ăn, trợ thủ, phân tử. `lab.js`: thí nghiệm và hình duỗi thẳng. `text.js`: chữ. `game.js`: nút, lưu, lượt chơi.
- Dưới 300 KB kể cả font. Không gọi mạng ngoài. Tự giảm độ phân giải khi máy chậm, dừng hẳn khi chuyển tab.
- Lưu ở `localStorage`, khoá `g9k_meal_journey_v1`.
- Phím: 1–4 gắp món, Q W E R T nhỏ enzyme, Esc tạm dừng.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Migration `20261222180600_own_game_meal_journey`: một dòng `GameCuration`, áp sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/meal-journey/`, chụp lại bằng `node tools/games/meal-journey-shots.mjs` (thêm `LOCALE=en-US` cho tiếng Anh).

**Chưa đạt trọn cổng 2:** mạng của phiên không mở được `poki.com` và `crazygames.com`, nên chưa đặt ảnh cạnh ảnh. Người duyệt nên mở [Monkey Mart](https://poki.com/en/g/monkey-mart) và My Perfect Hotel (trên [trang idle](https://poki.com/en/idle)) bên cạnh ảnh của game này.

Tự nhận xét từ ảnh:

- **Được:** nhìn một lần là hiểu thức ăn đi đâu. 20 món ăn Việt Nam và các phân tử có dáng riêng, không chỉ khác màu. Cơ quan ngủ màu xám, thức dậy thì có màu, nên thấy rõ mình đang tiến bộ.
- **Đã sửa sau bản đầu:** các phần thức ăn tự tách nhau ra và nhỏ lại khi đông, đầu ruột non vẽ rộng hơn; hình cơ thể trên điện thoại to hơn.
- **Còn yếu:** hình 2D phẳng, không có nhân vật chạy tới chạy lui như game quản lý 3D. Trên khung thấp (320×568, 357×592) hình cơ thể vẫn nhỏ hơn trên khung cao, và dòng kể chuyện che một dải mỏng ở đáy hình trong vài giây.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh, so với game top như mục 7.
2. Tiến sĩ sinh học đọc 86b.
3. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
4. Áp migration sau khi gộp.
