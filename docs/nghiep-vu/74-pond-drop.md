# 74 · Giọt Nước Ao (Pond Drop): idle nuôi vi sinh vật

Trạng thái (22/12/2026): xong bản đầu, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu một bước: đặt ảnh cạnh game top, xem mục 7.

| | |
| --- | --- |
| Mã game | `g9k-pond-drop`, chơi ở `/play/g9k-pond-drop`, file ở `public/g/pond-drop/` |
| Thể loại | Idle, thư giãn, mô phỏng hệ sinh thái. Xếp vào `puzzle` vì kho chưa có danh mục idle |
| Kỹ năng | LOGIC, phụ MATH |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |

## 1. Cổng 1: Vì sao làm game này

Chủ dự án thấy một game nuôi vi sinh vật trên RUN.world và muốn Game9K có game cùng thể loại. Game này thiết kế từ đầu, chỉ học cơ chế chung của thể loại.

**Người chơi có muốn không?**

- **Strain (RUN.world):** 40.003 lượt chơi từ 12/06 tới 22/12/2026, 163 bình luận, nhưng chỉ 94 lượt thích. RUN không công bố số người chơi riêng biệt (phiên cha đọc từ API công khai ngày 22/12/2026).
- **Cell to Singularity**, game idle về tiến hoá: khoảng 35–36 triệu lượt cài theo ước tính của [AppBrain](https://www.appbrain.com/app/cell-to-singularity-evolution/com.computerlunch.evolution) và [AppGoblin](https://appgoblin.info/apps/com.computerlunch.evolution). Đây là bằng chứng mạnh nhất rằng chủ đề này có người chơi.
- **CrazyGames, thể loại clicker:** chơi trung bình 15 phút, D1 6,6%. Puzzle là 21 phút và 6,2% ([tài liệu CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/), ghi lại trong `research_notes/Gây quỹ và phát hành game studio/portals_major.md`).
- **YouTube Playables:** Simulation chiếm 22,3% lượt chơi, đứng thứ hai ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba).
- **Chưa có** số liệu của chính Game9K về game idle, và chưa có số riêng cho người chơi Việt Nam.

**Khoảng trống kho:** đếm ngày 22/12/2026, 19 trong 2.177 game tuyển chọn có chữ idle, clicker hoặc incremental trong dữ liệu. Không tên game nào có chữ về vi sinh vật. Trong các game tự làm chưa có game idle.

**Đã có studio nào làm chưa?** Cell to Singularity là game trên điện thoại và Steam, có mua bán. Tôi chưa tìm thấy bản nhúng web không mua bán về chủ đề này.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 78 | Chủ đề có hit lớn, thể loại giữ chân ngang puzzle. Trừ điểm vì Strain ít lượt thích và chưa có số của Game9K |
| Khoảng trống (0,25) | 88 | Chưa có game vi sinh, ít game idle, ít game khoa học |
| Điểm, kỷ lục, Thách bạn (0,20) | 62 | Idle vốn không có lượt rõ ràng. Phải chia thành từng giọt mới có điểm |
| Làm đẹp trong một đợt (0,15) | 72 | Hình 2D vẽ bằng code, không cần tài sản ngoài |

G = 0,40·78 + 0,25·88 + 0,20·62 + 0,15·72 = **76,4**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Luật chơi

Người chơi nuôi một giọt nước ao dưới kính hiển vi. Mười loài tự tạo ra **sinh khối**; sinh khối dùng để nuôi thêm đàn.

1. **Chạm vào giọt nước** để nhỏ dưỡng chất: được sinh khối ngay, tế bào gần đó nhân đôi.
2. **Nuôi thêm đàn.** Mỗi đàn đắt hơn đàn trước 14%. Đạt 10, 25, 50, 100, 150, 200, 300, 400 đàn thì sinh khối của loài nhân đôi.
3. **Giữ lưới thức ăn cân bằng.** Mỗi đàn thợ săn cần 2 đàn mồi. Hai loài cùng ăn một mồi thì phải chia nhau.
   - Thiếu mồi: thợ săn làm ít đi theo tỉ lệ. Không loài nào chết.
   - Đủ mồi: loài bị ăn được thêm tới 50%, vì dưỡng chất quay lại nước.
4. **Chọn môi trường:** Nắng, Lá mục hoặc Nhiều oxy. Nhóm hợp môi trường được ×1,5 ngay.
5. **Đột biến** đến khi thanh thế hệ đầy; càng nhiều đàn thì càng nhanh. Xác suất luôn hiện trên màn hình: **lợi 20%, trung tính 50%, hại 30%** (tăng lên cho dễ chơi, xem mục 5).
   - Lợi: lan ra cả nhóm đang hợp môi trường, ×1,15 cho tới hết giọt.
   - Trung tính: chỉ một tế bào đổi màu.
   - Hại: tế bào đó biến mất, người chơi không mất gì.
6. **Tiến hoá đặc điểm:** nuôi đủ 10 đàn thì mua được đặc điểm riêng của loài, ×3.
7. **Lá rơi** đúng mỗi 45 giây, không ngẫu nhiên. Chạm vào lá được sinh khối bằng 12 giây.
8. **Giọt mới:** có từ 5 loài và ít nhất 1 bào nang thì được kết giọt. Mỗi bào nang cho mọi giọt sau thêm 6%, giữ mãi. Đàn, đặc điểm và thích nghi bắt đầu lại.
9. **Năm nơi sống** mở theo tổng số bào nang: Ao sen (0), Ruộng lúa (3), Vũng mưa (12), Rêu ẩm (30), Hồ lớn (80). Mỗi nơi giúp vài loài khác nhau.

**Khác với Strain:** không phòng thí nghiệm, không lai giống sưu tầm, không tiền cao cấp. Điểm riêng của game là lưới thức ăn phải giữ cân bằng, và người chơi chọn môi trường chứ không chọn đột biến.

## 3. Lượt chơi và điểm

- **Một lượt là một giọt nước.** `round_start` gửi ở lần chạm hoặc lần mua đầu tiên. `round_end` gửi khi người chơi bấm "Kết giọt này".
- **Điểm** = 100 cho mỗi bậc mười của tổng sinh khối + 60 cho mỗi loài đang sống + 40 cho mỗi loài thợ săn đủ mồi + 10 cho mỗi đột biến có lợi. Điểm là số nguyên, cao hơn là tốt hơn. Giọt đầu khoảng 1.300 điểm, giọt sau tới khoảng 2.100.
- Đóng trang giữa chừng thì không gửi điểm, giọt vẫn được lưu. Lần sau chạm vào là một `round_start` mới.
- **Hạn chế:** bào nang giữ mãi nên người chơi lâu có điểm cao hơn. Thách bạn vì vậy chưa thật công bằng giữa người mới và người cũ.

## 4. Nhịp chơi

Đo bằng người chơi máy (`node tools/games/pond-drop-sim.mjs`), mua món hoàn vốn nhanh nhất và chạm 4 lần mỗi giây trong phút đầu, sau đó 1 lần mỗi giây. **Người thật sẽ chậm hơn; chưa thử với người thật.**

| Lúc | Điều xảy ra ở giọt đầu |
| --- | --- |
| 0:00 | Có sẵn một đàn vi khuẩn. Một dòng gợi ý: "Chạm vào giọt nước để nhỏ dưỡng chất" |
| dưới 0:10 | Nuôi đàn thứ hai |
| khoảng 0:30 | Tảo lục, rồi gợi ý chọn môi trường |
| khoảng 1:25 | Trùng giày, thợ săn đầu tiên; một dòng nói về mồi |
| trong 5 phút | 6 loài |
| khoảng 9 phút | Kết giọt đầu |

Chờ lâu nhất giữa hai lần mua ở giọt đầu khoảng 70 giây. Các giọt sau dài 5–8 phút.

**Tạm dừng:** chuyển tab hoặc bấm nút tạm dừng thì game dừng hẳn. Thẻ tạm dừng có một câu "Bạn có biết", sổ quan sát và nút chơi tiếp.

**Quay lại:** giọt nước vẫn sống với **nửa tốc độ, tính tối đa 8 giờ**. Vắng từ 2 phút trở lên thì có một thẻ báo số sinh khối nhận được. Không loài nào chết, không mất gì, không thông báo thúc giục. Khi vắng không có đột biến và lá rơi. Đồng hồ máy bị chỉnh lùi thì không được cộng.

**Lưu:** `localStorage`, khoá `g9k_pond_drop_v1`, 5 giây một lần và mỗi khi mua. Không gửi đi đâu. Dữ liệu hỏng thì bắt đầu mới, không lỗi.

## 5. Kiến thức sinh học dùng trong game

Câu "Bạn có biết" chỉ hiện ở thẻ tạm dừng, thẻ quay lại, màn kết và sổ quan sát. Lúc chơi không có.

Cột "Nguồn" ghi **đã tra** khi có tìm nguồn trong đợt này (đọc bản tóm tắt kết quả tìm kiếm, chưa đọc toàn văn bài báo), và **sách giáo khoa** khi là kiến thức phổ thông chưa tra lại. **Cần tiến sĩ sinh học xác nhận toàn bộ bảng.**

| Loài | Câu về loài | Đặc điểm | Câu về đặc điểm | Nguồn |
| --- | --- | --- | --- | --- |
| Vi khuẩn | *E. coli* nhân đôi khoảng 20 phút trong phòng thí nghiệm, ngoài tự nhiên chậm hơn | Màng sinh học | Dính nhau trong chất nhầy; mảng bám răng | Đã tra: [PMC6015860](https://pmc.ncbi.nlm.nih.gov/articles/PMC6015860/table/RSPB20180789TB1). Màng sinh học: sách giáo khoa |
| Tảo lục | *Chlamydomonas* bơi bằng hai roi như bơi ếch | Sống thành cụm | 2/5 quần thể thành dạng nhiều tế bào sau khoảng 750 thế hệ có trùng giày săn | Đã tra: Herron 2019, [Scientific Reports](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6382799/). Hai roi: sách giáo khoa |
| Trùng giày | Một tế bào, hàng nghìn lông bơi, không bào co bóp | Rãnh miệng | Lông bơi cuốn thức ăn vào | Sách giáo khoa |
| Vi khuẩn lam | Oxy bắt đầu tích tụ khoảng 2,4 tỷ năm trước | Tế bào dị hình | *Anabaena* cố định nitơ; bèo hoa dâu ở ruộng lúa | Đã tra: [Heterocyst](https://en.wikipedia.org/wiki/Heterocyst), [Azolla](https://MicrobeWiki.Kenyon.edu/index.php/Anabaena_azollae). Mốc oxy: sách giáo khoa |
| Thể thực khuẩn | Virus của vi khuẩn, không phải tế bào | Sợi đuôi nhận chủ | T4 nhận ra bề mặt vi khuẩn chủ | Sách giáo khoa |
| Trùng roi xanh | Quang hợp, và sống được bằng chất hữu cơ khi tối | Điểm mắt | Che sáng cho phần cảm nhận ở gốc roi | Đã tra: [PubMed 31630463](https://pubmed.ncbi.nlm.nih.gov/31630463/), [Eyespot](https://en.wikipedia.org/wiki/Eyespot_apparatus). Sống khi tối: sách giáo khoa |
| Amip | *Amoeba proteus* ăn vi khuẩn, trùng roi nhỏ, trùng cỏ | Chân giả | Đổi hình để bò và bắt mồi | Đã tra: [Scientific American](https://www.scientificamerican.com/blog/ocelloid/gluttonous-ciliate-postscript-even-large-predators-fall-prey-to-amoebae/) |
| Luân trùng | Động vật nhiều tế bào, phần lớn dưới nửa milimét | Vành lông | Trông như bánh xe quay nhưng không quay | Sách giáo khoa |
| Didinium | Săn trùng giày; thí nghiệm Gause 1934 | Sợi bắt mồi | Giữ và làm tê liệt mồi; kết bào nang khi hết mồi | Đã tra: [Gause 1934](https://search.r-project.org/CRAN/refmans/gauseR/html/gause_1934_science_f01.html), [Didinium](https://en.wikipedia.com/wiki/Didinium). Cơ chế sợi: các nguồn dùng thuật ngữ khác nhau |
| Gấu nước | Tám chân; *Milnesium* săn luân trùng | Ngủ khô | Co lại, mất gần hết nước | Đã tra: [PMC9168880](https://pmc.ncbi.nlm.nih.gov/articles/PMC9168880), [Rebecchi 2020](https://iris.unimore.it/bitstream/11380/1204602/2/Rebecchi2020_Article_Extreme-toleranceMechanismsInM.pdf) |

Năm câu chung:

| Câu | Nguồn |
| --- | --- |
| Đột biến ngẫu nhiên; *E. coli* khoảng 1 đột biến mỗi 1.000 lần sao chép bộ gen | Đã tra: Lee và cộng sự 2012, [BioNumbers 111339](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=111339) |
| Chọn lọc tự nhiên không tạo ra đột biến | Sách giáo khoa |
| Vòng vi sinh vật trả dưỡng chất lại cho nước | Đã tra: Azam 1983, [bài gốc](https://people.uncw.edu/borretts/courses/BIO602/Azam%20et%20al%201983%20Microbial%20Loop.pdf) |
| Khoảng một phần mười năng lượng lên bậc kế tiếp | Sách giáo khoa |
| Luân trùng sống lại sau khoảng 24.000 năm | Đã tra: [NSF](https://www.nsf.gov/news/arctic-rotifers-still-alive-after-24000-years) |

### Chỗ game đơn giản hoá, để người thẩm định biết trước

- **Tỉ lệ 2 mồi cho 1 thợ săn** là luật chơi. Ngoài đời tỉ lệ khác và thay đổi theo loài.
- **Mỗi thợ săn chỉ có một loại mồi.** Ngoài đời trùng giày, amip, luân trùng ăn nhiều thứ.
- **Xác suất 20/50/30** là luật chơi, sai xa thực tế. Ngoài đời phần lớn đột biến là trung tính hoặc có hại, đột biến có lợi rất hiếm.
  - Game nói thẳng điều này ở thẻ tạm dừng và sổ quan sát. Dòng xác suất trên màn chơi mở đầu bằng "Trong game".
  - Vì sao không hạ tỉ lệ rồi tăng số đột biến: một giọt có khoảng 20–30 đột biến. Để 1% mà vẫn được 5–6 đột biến có lợi thì cần khoảng 500 đột biến mỗi giọt, tức gần một cái mỗi giây. Người chơi sẽ không còn thấy từng đột biến lan ra hay biến mất, là điều game muốn cho thấy.
- **Đột biến có lợi lan ra cả nhóm loài.** Ngoài đời nó chỉ lan trong một quần thể cùng loài.
- **Thể thực khuẩn nằm chung nhóm với thợ săn** về luật. Chữ trong game dùng "lây vào" và "vật chủ".
- **Vi khuẩn và thợ săn hợp môi trường nào** (lá mục, nhiều oxy) là chia nhóm cho dễ chơi.
- **Không phải loài nào cũng kết bào nang.** Màn giọt mới chỉ nói "nhiều vi sinh vật".
- **Khuôn mặt và kích thước** là cách điệu. Sổ quan sát có một dòng nói rõ. Thể thực khuẩn không có mặt vì không phải tế bào.

## 6. Kỹ thuật

- `core.js`: luật, không vẽ, chạy được trong Node. `life.js`: giọt nước trên canvas. `art.js`: mười hình. `text.js`: tên và câu kiến thức. `game.js`: nút, lưu, lượt chơi.
- Toàn bộ dưới 250 KB kể cả font, không gọi mạng ngoài.
- Máy yếu: tự giảm độ phân giải trước, rồi giảm số con vật.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản dịch ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Migration `20261222140000_own_game_pond_drop`: một dòng `GameCuration`. Áp lên Supabase sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/screenshots/pond-drop/`, chụp lại bằng `node tools/games/pond-drop-shots.mjs`.

**Chưa đặt được ảnh cạnh ảnh.** Mạng của phiên chặn `poki.com` và `crazygames.com` (403). Vì vậy chưa thể kết luận game đẹp bằng game top. Người duyệt nên mở [Idle Ants](https://poki.com/en/g/idle-ants) và [Monkey Mart](https://poki.com/en/g/monkey-mart), hai game trong nhóm chơi nhiều nhất ở [trang idle của Poki](https://poki.com/en/idle), bên cạnh ảnh của game này.

Tự nhận xét từ ảnh của game này:

- **Được:** mười loài có màu và dáng riêng, nhận ra được ở cỡ nhỏ. Bộ phận thật (roi, lông bơi, nhân, điểm mắt) vẫn thấy rõ. Năm nơi sống có năm nền khác nhau.
- **Còn yếu:** đầu ván giọt nước khá trống vì mới có vài vi khuẩn. Hình 2D phẳng, không có chiều sâu như game idle 3D. Khi đủ mười loài trên điện thoại thì các con vật chồng lên nhau.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh, và so với game top như mục 7.
2. Tiến sĩ sinh học đọc mục 5.
3. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
4. Áp migration sau khi gộp.
