# 123 · Chip Lai Giống Lúa (Rice Breeder)

Trạng thái (24/12/2026): **chủ dự án đã duyệt ảnh và tên "Chip Lai Giống Lúa"** (24/12/2026). Migration **chưa áp lên Supabase**. Kiến thức **chờ tiến sĩ xác nhận** ([123b](123b-nguon-chip-lai-giong-lua.md)). Mục 1 tới 6 là bản chấm cổng 1, mục 7 trở đi là game.

## Quyết định của chủ dự án (24/12/2026)

**Hướng C: làm game riêng, dù G = 68,2 dưới ngưỡng 70.** Phiên điều phối chuyển lời. Lý do chủ dự án nêu: game nông trại rất được ưa chuộng (vài game trên CrazyGames hơn 20 triệu lượt chơi) và kho chưa có game lai giống cây.

- Đây là **ngoại lệ dưới ngưỡng**. Điểm G giữ nguyên, không sửa lại cho đạt.
- **Chấm lại theo cổng 5 sau 21 ngày lên kệ.** Dưới phân vị 40 sau 21 ngày và một lần sửa thì gỡ, hoặc gộp thành chế độ của Chip Chăm Ruộng Lúa (hướng A).

---

**Kết luận của bản chấm: G = 68,2, chưa đạt ngưỡng 70.** Ý tưởng tốt và kiến thức có nguồn thật. Điểm bị kéo xuống vì kho đã có hai game tự làm rất gần: một game trồng lúa và một game lai giống. Đề xuất: làm thành **một chế độ mới trong "Chip Chăm Ruộng Lúa"**, không làm game riêng (mục 5). Chủ dự án quyết.

## 1. Ý tưởng

Người chơi cùng Chip chọn và lai các giống lúa có đặc tính thật để qua các mùa ở đồng bằng sông Cửu Long: ngập, mặn, hạn. Điểm là sản lượng. Có kỷ lục và đề của ngày.

## 2. Vì sao làm game này

### Bằng chứng ủng hộ

- **Nông trại rất đông người chơi trên web.** Số lượt chơi do chính CrazyGames công bố trong dữ liệu [trang Farming](https://www.crazygames.com/t/farming), đọc trực tiếp ngày 24/12/2026:

  | Game | Lượt chơi | Phiếu thích / tổng phiếu |
  | --- | --- | --- |
  | Farm Merge Valley (2023) | 28,7 triệu | 127.945 / 151.529 |
  | Mergest Kingdom (2021) | 24,4 triệu | 137.497 / 160.660 |
  | Growden.io (2025, game vườn) | 21,9 triệu | 346.169 / 380.460 |
  | Farm Ring Idle (2025) | 5,7 triệu | 58.420 / 64.501 |
  | Country Life Meadows (2024) | 3,1 triệu | 15.486 / 18.226 |

- **Poki có riêng [mục Farm](https://poki.com/en/farm)**, trong đó có Monkey Mart, Harvest Simulator, Little Farm World. Trang không ghi lượt chơi.
- **Grow a Garden** (trong Roblox) đạt 21,3 triệu người chơi cùng lúc ngày 21/6/2025 ([PocketGamer.biz](http://www.pocketgamer.biz/robloxs-grow-a-garden-hits-industry-record-213m-concurrent-users-surpassing-pubg-fortnite-and-more/)). Cùng bài ghi trung bình 14 ngày là 2,7 triệu, nên con số kỷ lục chỉ là đỉnh ngắn.
- **YouTube Playables:** game Simulation có trung vị 259.000 lượt chơi, Brain & Puzzle 68.000 ([Playables Radar](https://playablesradar.com/), bên thứ ba, 24/12/2026).
- **Chủ đề gần người Việt.** Mặn và hạn ở miền Tây là chuyện có thật, và Việt Nam có giống lúa mang đúng các gen này (mục 4).
- **Kho nhà phát hành không có game cùng ý.** Trong 2.177 game của `playcombo-games.json`, 16 game có từ khoá nông trại hoặc vườn trong tên, phần lớn là tìm đồ vật, ghép 3, game trẻ nhỏ. Không game nào về lai giống cây; các game có chữ "evolution" là chạy và bắn súng.

### Bằng chứng chống lại

- **Kho game tự làm đã có hai game trùng phần lớn ý tưởng:**

  | | [Chip Chăm Ruộng Lúa](85-rice-field.md) | [Chip Trồng Vườn Đậu](84-pea-garden.md) | Ý tưởng này |
  | --- | --- | --- | --- |
  | Cây lúa, ruộng Việt Nam | Có, gồm vùng Cửu Long và Ven biển | Không | Có |
  | Lai giống, chọn cây con | Không | Có, đủ năm vụ | Có |
  | Chọn giống theo mùa ngập, mặn, hạn | Không | Không | **Có, phần mới duy nhất** |
  | Điểm mở, đề của ngày | Không (trần 30 sao) | Không (trần 30 sao) | **Có** |

- **Hai game đó chưa chứng minh được sức hút.** Bảng `PlayEvent`, tới 24/12/2026: Chăm Ruộng Lúa có 1 lượt mở, 47 giây; Vườn Đậu có 0 lượt mở. Cả hai mới lên kệ sáng 23/12, nên **mẫu quá nhỏ để kết luận là dở**. Cùng khoảng đó, Chip Hoà Cùng Nhịp Đập có 17 lượt mở từ 12 người. Lượt mở có thể gồm cả người thử nội bộ.
- **Game nông trại đông người chơi nhờ ghép vật, idle và chơi cùng bạn**, không nhờ tính toán giống theo mùa. Số ở trên chứng minh chủ đề, không chứng minh cơ chế này.
- **Không tìm thấy số người chơi của game lai giống cây nào.** Poki và CrazyGames không có trang thẻ "breeding" hay "genetics" (404). Các trò tìm được chủ yếu cho lớp học: [trò vườn của Đại học bang Arizona](https://askabiologist.asu.edu/games-sims/genetics-game/how-to-play.html), cờ bàn Genotype.
- **Chưa đo được nhu cầu tìm kiếm** ở `/search`: `TrackEvent` không có sự kiện tìm kiếm.

## 3. Điểm G

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 70 | Chủ đề nông trại rất mạnh, có số đọc tận nơi. Trừ nhiều vì cơ chế lai và chọn giống theo mùa chưa có số nào, và chưa có tín hiệu từ Game9K |
| Khoảng trống kho (0,25) | 55 | Nhà phát hành không có, nhưng cây lúa và lai giống đều đã có game tự làm. Chỉ phần chọn giống theo mùa là mới |
| Điểm, kỷ lục, Thách bạn (0,20) | 78 | Sản lượng là điểm tự nhiên, không trần. Đề của ngày cho mọi người cùng chuỗi mùa nên so được. Trừ vì có thể có một lời giải tốt nhất, nhiều người sẽ hoà |
| Làm đẹp trong một đợt (0,15) | 72 | Dùng lại được hình cây lúa vẽ bằng code. Phải làm thêm cảnh nước lên, mặn, hạn và cảnh lai |

G = 0,40·70 + 0,25·55 + 0,20·78 + 0,15·72 = 28 + 13,75 + 15,6 + 10,8 = **68,15**.

Điểm từng mục là đánh giá của người chấm, không phải số đo. **Kết quả sát ngưỡng:** nếu khoảng trống được chấm từ 63 trở lên thì G đạt 70. Người chấm giữ 55 vì hai trong ba phần của ý tưởng đã có sẵn trong kho.

## 4. Kiến thức: câu nào đúng, câu nào phải sửa

**Mức kiểm:** mạng của phiên chặn Nature, Springer, IRRI, VAAS và Viện Di truyền Nông nghiệp. Sau khi có quyết định làm, phiên đọc thêm được 5 bài trên PMC; bảng nguồn đầy đủ và mới nhất là **123b**. Trong bảng dưới, trừ dòng ghi "đã đọc", các câu dưới đây **chỉ dựa trên trích đoạn kết quả tìm kiếm** của đúng trang đó, chưa đọc toàn văn. Nếu làm, phải đọc bài gốc và đưa tiến sĩ xác nhận trước khi viết vào game. Không dùng Wikipedia. Không dùng `plant-genomics-mcp`, vì phiên không vào được kho mã đó.

| Câu | Kết quả | Nguồn |
| --- | --- | --- |
| Gen *SUB1A* giúp lúa chịu ngập | Đúng. Dạng chịu ngập là *Sub1A-1* | [Xu và cộng sự, Nature 2006](https://www.nature.com/articles/nature04920) |
| Sống sót khi ngập khoảng hai tuần | Đúng với **ngập chìm hoàn toàn**. Trích đoạn bài Nature 2006 không có con số này, nên phải dẫn nguồn khác | [Scientific Reports 2018](https://www.nature.com/articles/s41598-018-27648-y), [Rice Today, IRRI](https://ricetoday.irri.org/scuba-rice/) |
| Có Sub1 là qua được mọi mùa lũ | **Sai.** Khi nước đọng lưng chừng, dòng ưu tú mang Sub1 cho ít hơn 49% so với dòng không mang | [Kato 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6944782/) (**đã đọc**, bản đầu của tài liệu này dẫn nhầm thêm một bài khác) |
| Mang Sub1 thì mất năng suất khi không ngập | **Không thấy.** Nghiên cứu báo cáo không giảm năng suất chung trong điều kiện thuận lợi | [Scientific Reports 2018](https://www.nature.com/articles/s41598-018-27648-y) |
| *Saltol* giúp chịu mặn ở giai đoạn mạ | Đúng. *Saltol* là một **vùng gen (QTL)** trên nhiễm sắc thể 1, không phải một gen | [Krishnamurthy 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7300257/) (**đã đọc phần chính**) |
| Có *Saltol* là qua được mùa mặn | **Không chắc.** Khả năng chịu mặn lúc mạ và lúc trổ liên quan rất yếu, do các vùng gen khác nhau | [Singh và cộng sự 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8519845/) |
| Có "gen chịu hạn" tương tự | Có vùng gen *qDTY12.1* giúp giữ năng suất khi hạn lúc cây làm bông. **Chưa tìm thấy** giống Việt Nam mang vùng gen này | [BMC Genetics 2013](https://link.springer.com/article/10.1186/1471-2156-14-12) |

### Giống có thật ở Việt Nam

- **OM351** (AS996 mang Sub1, chịu ngập) và **OM352-Saltol** (chịu mặn): đã khảo nghiệm ở Bạc Liêu ([Tạp chí VAAS](https://tapchi.vaas.vn/vi/tap-chi/danh-gia-dac-tinh-nong-sinh-hoc-va-nang-suat-cua-mot-so-dong-giong-lua-chiu-ngap-man-tai)).
- **OM6976-Saltol** (OM22): Viện Di truyền Nông nghiệp chọn tạo, công nhận sản xuất thử cho miền Nam ([thành tựu của Viện](https://agi.gov.vn/vi/mot-so-thanh-tuu-noi-bat/73/ket-qua-nghien-cuu-va-trien-khai)).
- **SHPT3** (từ Khang dân 18 và PSB-Rc68, mang Sub1): đang trồng ngoài sản xuất ([Báo Hải Dương](https://baohaiduong.vn/en/print/369675.html)). Các nguồn ghi năm công nhận khác nhau (2019 và 2021), phải tra quyết định gốc. Đây không phải giống của miền Tây.
- **OM18:** chịu mặn 3–4‰ theo Viện Lúa ĐBSCL ([SGGP](https://www.sggp.org.vn/dbscl-chuyen-giao-2-giong-lua-moi-chiu-duoc-do-man-cao-post473366.html)). Nguồn không nói nhờ gen nào, nên không được gắn với *Saltol*.

### Hai điều luật chơi phải theo

1. **Mặn ở miền Tây đến vào mùa khô**, có thể trúng lúc lúa Đông Xuân trổ: đầu năm 2016, Sóc Trăng có hơn 100.000 ha đang trổ khi mặn lên ([DTiNews](https://dtinews.dantri.com.vn/print/20160128170257567.htm)). Vì vậy game không được để *Saltol* cứu mọi vụ. Chọn ngày gieo sớm để né mặn cũng phải là một nước đi tốt.
2. **Ba cách tạo giống phải tách rõ**, không khen chê cách nào:
   - Lai truyền thống: lai hai giống rồi chọn cây con theo hình dạng, sức sống.
   - Chọn giống nhờ chỉ thị phân tử: vẫn là lai, nhưng xem DNA để biết cây con nào mang đoạn cần tìm. Các giống Sub1 và Saltol ở trên đi theo cách này, kèm lai trở lại nhiều đời.
   - Chuyển gen: đưa gen vào bằng kỹ thuật phòng thí nghiệm. Bài Nature 2006 dùng cách này để **chứng minh** vai trò của *Sub1A*, và dùng lai kèm chỉ thị để tạo giống.

## 5. Đề xuất

**A. Thêm chế độ "Chọn giống qua mùa" vào Chip Chăm Ruộng Lúa (khuyên chọn).** Dùng lại cây lúa, vùng Cửu Long và Ven biển, sổ quan sát. Mỗi ván khoảng 3 phút, sáu mùa báo trước: chọn giống và ngày gieo, xem kết quả, giữa các mùa lai để gộp đặc tính. Điểm là tổng sản lượng. Đề của ngày dùng chung một chuỗi mùa. Cách này lấy được phần mới mà không thêm game thứ ba cùng nhóm, đồng thời bù điểm yếu "trần 30 sao" của game cũ. Khi làm phải tách bảng điểm của chế độ mới khỏi bảng sao, vì hai loại điểm khác nhau.

**B. Chờ số liệu rồi chấm lại.** Hai game lúa và đậu đủ 21 ngày vào khoảng 13/01/2027. Chấm lại game riêng nếu một trong hai đạt từ phân vị 40 của kho (cổng 5).

**C. Vẫn làm game riêng.** Chủ dự án có quyền chọn dù G dưới 70. Khi đó cần đọc đủ bài gốc ở mục 4 trước khi viết luật.

Dù chọn hướng nào:

- Chỉ dùng giống và gen có thật. Nếu số sản lượng là số của luật chơi thì ghi rõ trong sổ, không trình bày như số khảo nghiệm.
- Mùa xấu chỉ làm giảm sản lượng. Không cảnh người gặp nạn, không doạ.
- Kết quả lai theo quy luật, không độ hiếm, không quà ngẫu nhiên, không mua bán. Dự báo mùa hiện trước khi chọn.
- Dữ liệu cố định trong game, không gọi mạng ngoài. Tên "Chip" giữ nguyên ở mọi ngôn ngữ.

## 6. Đã làm và chưa làm

- Supabase: chỉ chạy SELECT (`PlayEvent`, `TrackEvent`, `GameCuration`), không ghi gì, không migration.
- Chưa đặt ảnh cạnh game top (cổng 2), vì chưa có game.
- Chưa đọc toàn văn phần lớn bài khoa học (mục 4).

## 7. Game

| | |
| --- | --- |
| Mã game | `g9k-rice-breeder`, chơi ở `/play/g9k-rice-breeder`, file ở `public/g/rice-breeder/` |
| Thể loại | Chiến thuật theo mùa. Xếp vào `puzzle`, kỹ năng LOGIC, phụ MATH |
| Tên | **Chip Lai Giống Lúa** / Chip's Rice Breeders, đủ 12 ngôn ngữ. 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại |
| Chữ trong game | Tiếng Việt và tiếng Anh, như các game tự làm gần đây. Người dùng 10 ngôn ngữ khác thấy tiếng Anh |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1) |

### Khác hai game đã có

| | 85 Ruộng Lúa | 84 Vườn Đậu | Game này |
| --- | --- | --- | --- |
| Việc người chơi làm | Chăm một khóm: tưới, bón, nâng rễ thân lá | Đoán tỉ lệ, tìm giống thuần | **Chọn giống cho ba ruộng theo dự báo, lai trước cho mùa sau** |
| Không có | | | Không tưới, không bón, không chạm liên tục, không chờ |
| Điểm | Tới 30 sao | Tới 30 sao | **Tổng số giạ, không trần sao**, đề của ngày |

### Luật

1. Ba ruộng: vùng trũng, xa kênh, ven biển. Mỗi ruộng báo thời tiết mùa này và mùa sau.
2. **Chọn giống** cho từng ruộng. Số trên bao là "nền"; dấu trên bao khớp dấu trên ruộng thì giống đó chịu được. Hoặc cho ruộng nghỉ, thả cá, chắc chắn được 22 giạ.
3. **Gieo sớm** né được mặn lúc trổ, nhưng bớt 12% giạ.
4. **Lai** hai lượt mỗi mùa: chọn bố mẹ, được tám cây con. Nhìn bằng mắt chỉ đoán được nền; **xem DNA** (mỗi mùa thêm một bộ) mới thấy dấu và 12 nhiễm sắc thể tô màu theo giống gốc.
5. Dòng mới có một bao, đủ một ruộng. Sau một mùa thì đủ cho cả ba.

| Mùa | Điều giúp được | Điều không giúp |
| --- | --- | --- |
| Ngập chìm 8 tới 13 ngày | Sub1 | Gieo sớm |
| Ngập chìm 17 ngày | Sub1 chỉ đỡ một phần | |
| Nước đọng nhiều tuần | Giống không mang Sub1, hoặc ruộng nghỉ | **Sub1 kém hơn** |
| Mặn lúc cây mạ | Saltol | |
| Mặn lúc lúa trổ | Gieo sớm | **Saltol không giúp** |
| Hạn lúc làm bông | Đoạn DNA của Way Rarem, đỡ một phần | |

**Không may rủi:** ở mỗi chỗ bố mẹ khác nhau, đúng bốn cây con theo mỗi bên. Tám mùa luôn có cùng một bộ thời tiết, chỉ đổi thứ tự. Lai lại cùng một cặp ở cùng thời điểm luôn ra cùng tám cây. Test chặn `Math.random` trong `core.js`; `game.js` chỉ dùng nó để chọn đề mới.

**Ba cách chơi:** Tám mùa, Đề hôm nay (mọi người cùng đề, lần đầu được ghi lại), Mùa nối mùa (đi tới khi kho thóc cạn).

**Một bảng, một loại điểm:** chỉ **Tám mùa** gửi điểm lên bảng kỷ lục. Đây là chế độ nút "Bắt đầu" mở, nên Thách bạn cũng dùng nó, và ván nào cũng có cùng bộ thời tiết. Hai chế độ kia chỉ ghi kỷ lục riêng trong bản lưu của người chơi; đề hôm nay so với bạn bằng nút chép kết quả.

### Cân bằng

Máy chơi thử, `node tools/games/rice-breeder-sim.mjs`. **Chưa thử với người thật.**

| Cách chơi | Tám mùa (giữa) | Mùa nối mùa (giữa) |
| --- | --- | --- |
| Luôn gieo giống nền cao nhất | 801 | 798, 8 mùa |
| Chọn giống theo mùa, không lai | 1.021 | 1.727, 14 mùa |
| Lai, chọn bằng mắt | 1.153 | 3.009, 20 mùa |
| Lai, xem DNA | 1.234, cao nhất 1.355 | 3.907, 24 mùa |

Ở Mùa nối mùa, điểm một ván phụ thuộc thứ tự thời tiết nhiều hơn, thêm một lý do không đưa lên bảng.

### Học tập

17 trang "Điều đã gặp", 5 trang "Chip mách". Trang mở khi người chơi gặp đúng chuyện đó trên ruộng. Lai AS996 với IR64-Sub1 rồi lai trở lại thì mở trang OM351, đúng con đường có thật. Ba cách tạo giống được tách rõ, không khen chê.

## 8. Kỹ thuật

- `core.js` luật, `art.js` hình, `text.js` chữ, `notes.js` sổ, `game.js` màn hình. Tải 128 KB, không gọi mạng ngoài.
- `G9K.load`/`save`: bản lưu là hạt giống và các bước đã đi, mở lại đúng tám cây con đang xem.
- Tốc độ, đo như tài liệu 80 (CPU chậm 6 lần, không GPU): **51 khung hình/giây** lúc chọn giống. Lúc mùa đang chạy (4 giây mỗi mùa) đo riêng được **15**; ở CPU thường là 56. Chưa đo trên điện thoại thật.
- Migration `20270131090000_own_game_rice_breeder`: một dòng `GameCuration`, có test. Phiên điều phối áp sau khi chủ dự án duyệt.
- Test: `tests/player/rice-breeder.test.ts`, `tests/mobile/rice-breeder.test.mjs` (sáu cỡ màn hình).

## 9. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/rice-breeder/`, chụp lại bằng `node tools/games/rice-breeder-shots.mjs`. Đã mở [mục Farm của Poki](https://poki.com/en/farm) ngày 24/12/2026 để so **ảnh bìa**. Chưa so được lúc đang chơi vì khung game của họ không tải trong phiên.

- **Được:** cảnh ba khối ruộng nhìn là hiểu mỗi ruộng gặp gì. Bìa có Chip to, rõ, đọc được khi nhỏ.
- **Kém hơn game top:** Poki nhiều bìa vẽ khối 3D bóng bẩy; hình ở đây phẳng. Khi mùa chạy, người chơi chỉ xem trong bốn giây. Phần lai nhiều chữ và số hơn một game nông trại thường, có thể khó với trẻ nhỏ.

## 10. Việc còn lại

1. Tiến sĩ đọc 123b, trước hết là bốn trang ở mục 4 của tài liệu đó.
2. Thử với người thật trong phút đầu, trên điện thoại tầm trung.
3. Áp migration sau khi gộp. Sau 21 ngày chấm lại theo cổng 5.
