# 87 · Chip Hoà Cùng Nhịp Đập (Chip in Tune with the Heartbeat): quản lý tim, phổi và dòng hồng cầu

Trạng thái (22/12/2026): **chủ dự án đã duyệt ảnh và chọn tên**, theo tin của phiên cha. Chưa gộp. Có một migration, **chưa áp lên Supabase**. Phiên kiểm chứng đã soát 20 câu: 18 đúng, 2 cần sửa, 0 sai; **đã sửa, còn chờ tiến sĩ**. Cổng 2 còn thiếu bước đặt ảnh cạnh game top (mục 7).

| | |
| --- | --- |
| Mã game | `g9k-heart-beat`, chơi ở `/play/g9k-heart-beat`, file ở `public/g/heart-beat/` |
| Thể loại | Quản lý mạng lưới, idle, khoa học. Xếp vào `puzzle` vì kho chưa có danh mục idle |
| Kỹ năng | LOGIC (tìm chỗ nghẽn), phụ MATH |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng. Chip trên ảnh bìa là hình có sẵn của Game9K |

**Tên được duyệt (22/12/2026):** **Chip Hoà Cùng Nhịp Đập**, tiếng Anh "Chip in Tune with the Heartbeat". Mã `g9k-heart-beat` và đường dẫn giữ nguyên. Tên cũ khi làm: Chip Giữ Nhịp Tim. Đã đề xuất và không dùng: Chip Và Dòng Hồng Cầu, Chip Theo Bé Hồng.

**Phạm vi lớp học:** KHTN 8, bộ Kết nối tri thức, [Bài 33 Máu và hệ tuần hoàn của cơ thể người](https://vietjack.com/khoa-hoc-tu-nhien-8-kn/bai-33-mau-va-he-tuan-hoan-cua-co-the-nguoi.jsp) và [Bài 34 Hệ hô hấp ở người](https://hoatieu.vn/giao-an-khoa-hoc-tu-nhien-8-bai-34-he-ho-hap-o-nguoi-tich-hop-252907). Bộ Chân trời sáng tạo có cùng chủ đề ở [phần Sinh học lớp 8](https://loigiaihay.com/phan-sinh-hoc-sgk-khtn-8-chan-troi-sang-tao-e37574.html). Myoglobin, erythropoietin và tự điều chỉnh mạch não là phần mở rộng, gần Sinh học 11. Chưa cầm sách giấy để đối chiếu mục lục.

## 1. Cổng 1: Vì sao làm game này

### Top 10 game nhiều người chơi nhất

Không có bảng xếp hạng chính thức nào, và các trang tổng hợp mâu thuẫn nhau. Phiên chỉ đọc được trích đoạn từ kết quả tìm kiếm ngày 22/12/2026, vì mạng chặn trang gốc. **Chỉ số của Roblox có nguồn từ báo cáo quý; các số khác là ước tính bên thứ ba.** Bảng là danh sách mười game lớn, thứ tự không phải xếp hạng chắc chắn.

| Game | Con số | Nguồn | Mức tin |
| --- | --- | --- | --- |
| Roblox | 138 triệu người chơi mỗi ngày, quý 3/2026 | [GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/) | Cao |
| Honor of Kings | hơn 260 triệu/tháng | [Allthings.how](https://allthings.how/most-played-games-tier-list/) | Thấp |
| Minecraft | 140–212 triệu/tháng | [Bloggersideas](https://www.bloggersideas.com/most-played-video-games-right-now/), [CPS Test](https://cpstest.click/en/articles/most-active-players-games-2026-232) | Thấp, các nguồn lệch nhau |
| Candy Crush Saga | 88–273 triệu/tháng | [Demandsage](https://www.demandsage.com/?p=53929), [Bloggersideas](https://www.bloggersideas.com/most-played-video-games-right-now/) | Thấp, lệch nhau ba lần |
| League of Legends | khoảng 117 triệu/tháng | [ShaneTheGamer](https://www.shanethegamer.com/research/most-played-video-games-statistics/) | Thấp |
| Fortnite | 75–110 triệu/tháng | [Stanshop](https://www.stanshop.co/blog/most-played-games-right-now-in-2026) | Thấp |
| Free Fire | 37 triệu tới hơn 100 triệu/tháng | [Demandsage](https://demandsage.com/most-played-games-right-now) | Thấp |
| PUBG Mobile | khoảng 32 triệu/tháng | [Demandsage](https://demandsage.com/most-played-games-right-now) | Thấp |
| Monkey Mart | trong 5 game idle đứng đầu trang idle của Poki | [Poki](https://poki.com/en/idle) | Vừa, không có số lượt |
| Idle Ants | như trên | [Poki](https://poki.com/en/idle) | Vừa, không có số lượt |

Tám dòng đầu là game lớn nhất nói chung. Hai dòng cuối là game web gần thể loại này nhất.

### Người chơi có muốn chủ đề này không?

- **Bio Inc.** (mô phỏng cơ thể người): nhà làm game nói [hơn 15 triệu người chơi](https://store.steampowered.com/app/612470); [AppGoblin](https://appgoblin.info/apps/air.com.dryginstudios.bioinc) ước tính 13,5 triệu lượt cài. Game đó nói về bệnh tật; game này thì không.
- **Cell to Singularity**: khoảng 35–36 triệu lượt cài theo ước tính bên thứ ba (tài liệu 74, mục 1).
- **YouTube Playables:** Simulation chiếm 22,3% lượt chơi, đứng thứ hai (ước tính [Playables Radar](https://playablesradar.com/), theo skill `game9k-own-game-quality`).
- **CrazyGames, clicker:** chơi trung bình 15 phút (tài liệu 74).
- **Chưa có** số liệu của chính Game9K về game cơ thể người.

**Khoảng trống kho** (đếm trên 2.177 game ngày 22/12/2026): 21 game có chữ idle, clicker, incremental hoặc tycoon. **Không game nào** có chữ về tim, phổi, tế bào máu, cơ quan hay cơ thể người.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 74 | Mô phỏng cơ thể và idle khoa học có hit lớn. Trừ điểm vì hit gần nhất nói về bệnh tật và chưa có số của Game9K |
| Khoảng trống (0,25) | 94 | Kho chưa có game nào về cơ thể người |
| Điểm, kỷ lục, Thách bạn (0,20) | 68 | Sao công bằng, mục tiêu rõ, nhưng trần 30 làm nhiều người hoà nhau |
| Làm đẹp trong một đợt (0,15) | 74 | Hình 2D vẽ bằng code, các nhân vật dùng chung một kiểu |

G = 0,40·74 + 0,25·94 + 0,20·68 + 0,15·74 = **77,8**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

### Ba cơ chế học được

| Học từ | Cơ chế | Trong game này |
| --- | --- | --- |
| Monkey Mart, game quản lý trên Poki và Roblox | Dây chuyền có chỗ nghẽn, nới chỗ nghẽn thì cả hệ chạy nhanh hơn | Phổi nạp, hồng cầu chở, tim đẩy. Phần yếu nhất quyết định |
| Minecraft, Roblox | Thế giới lớn dần trước mắt | Từ một não tới sáu cơ quan, ống mạch mọc thêm nhánh |
| Fortnite, Candy Crush | Cùng một luật nhưng tình huống đổi; mục tiêu ngắn nối nhau | Nghỉ, đi nhanh, đá bóng đổi nhu cầu; mỗi lúc một yêu cầu có sao |

**Cách kể chuyện:** cơ quan và tế bào là nhân vật dễ thương, và người chơi đi cùng một hồng cầu qua cả hành trình. Không lấy tên, hình hay lời của kênh hay game nào.

## 2. Luật chơi

1. **Chạm vào tim** để giúp tim đập, được năng lượng ngay. Chạm đúng lúc tim đập thì gấp đôi.
2. **Hai thanh Nhịp tim và Nhịp thở.** Vùng xanh đổi theo hoạt động. Chậm quá hay nhanh quá thì chở được ít hơn.
3. **Ba hoạt động:** Nghỉ, Đi nhanh, Đá bóng. Khi vận động, tim đẩy nhiều máu hơn và cơ bắp cần gấp 10; ruột và thận nhận ít hơn.
4. **Dây chuyền O₂.** Phổi, Hồng cầu, Tim chở được bao nhiêu suất thì hiện thành số cạnh số suất cần. Phần nhỏ nhất quyết định.
5. **Mở mạng mao mạch** cho sáu cơ quan: Não, Ruột, Cơ bắp, Da, Thận, Cơ tim. Đủ O₂ khắp nơi thì năng lượng ×1,25. Đạt 10, 25, 50, 100… mạng thì cơ quan đó làm ra gấp đôi.
6. **Mệt và nghỉ:** đá bóng khoảng 75 giây thì cơ bắp thấm mệt, làm ra ít đi; nghỉ khoảng 25 giây thì hồi sức. Không ai bị thương, không mất gì.
7. **Hồng cầu già** đi qua, đúng 45 giây sau lần đón trước, và chờ tới khi được chạm. Đại thực bào đón nó, sắt được dùng lại.
8. **Đặc điểm:** mỗi phần đủ 10 thì mở được một đặc điểm có thật (cơ quan ×3; phổi, hồng cầu, tim ×1,5).
9. **Hành não** tự đưa hai nhịp về vùng xanh, ba bậc.
10. **Đi cùng Bé Hồng:** chọn ngăn tiếp theo cho một hồng cầu, đi đủ vòng lớn và vòng nhỏ. Chọn sai thì van đóng, thử lại, không mất gì.

Không có gì trong luật phụ thuộc may rủi (có test).

**Khác với Chip Soi Giọt Nước Màu:** không đột biến, không lưới thức ăn. Điểm riêng là nhịp tim, nhịp thở phải khớp với hoạt động, và chỗ nghẽn đổi theo hoạt động. **Khác với phiên B:** game chỉ nói tới cơ quan và máu, không vào bên trong ty thể.

## 3. Lượt chơi, yêu cầu và sao

- **Một lượt là một ngày của cơ thể.** `round_start` ở lần chạm đầu, `round_end` khi bấm "Khép lại ngày này".
- **Điểm là tổng sao**, 0–30, cao hơn là tốt hơn (DESC). Năng lượng, sức bền và tốc độ không cộng điểm.
- Luôn có đúng một yêu cầu. Sao tự cộng, không nút nhận. "Đi tới" chỉ chỗ cần bấm.

| # | Yêu cầu | Sao | Dạy điều gì |
| --- | --- | --- | --- |
| 1 | Chạm vào tim 15 lần | 1 | Tim đẩy máu |
| 2 | 5 mạng cho Não | 1 | Mao mạch |
| 3 | Đưa hai nhịp vào vùng xanh | 1 | Nhịp lúc nghỉ |
| 4 | 3 mạng cho Ruột, mọi nơi đủ O₂ | 2 | Chỗ nghẽn |
| 5 | Đưa 2 hồng cầu già về lách | 1 | Đời sống hồng cầu |
| 6 | Đi một vòng cùng Bé Hồng | 3 | Bốn ngăn tim, hai vòng tuần hoàn |
| 7 | Đi nhanh 20 giây đúng nhịp | 2 | Vận động làm nhịp tăng |
| 8 | Một đặc điểm | 2 | Cấu tạo hợp chức năng |
| 9 | Mọi cơ quan đủ O₂ trong 90 giây | 3 | Cân bằng |
| 10 | Đá bóng 30 giây, 5 mạng Cơ bắp đủ O₂ | 3 | Máu dồn về cơ |
| 11 | 5 đặc điểm | 3 | |
| 12 | Yêu cầu riêng của ngày | 4 | |
| 13 | Mạng cho cả sáu cơ quan | 4 | |

**Kiếm được:** sao, sức bền, sổ tay (31 điều), 3 mốc lịch sử. **Để tiêu:** chỉ có năng lượng. Tiêu không làm giảm thứ đã kiếm (có test).

**Ngày mới:** giữ sức bền, sổ tay, sao nhiều nhất. Mỗi sức bền làm năng lượng tăng 6%. Bốn loại ngày mở theo sức bền: đi học (0), đạp xe (4), sum họp (12), trên núi (30). Màn kết ghi rõ giữ gì, bắt đầu lại gì.

**Công bằng không?** Đo bằng người chơi máy (`node tools/games/heart-beat-sim.mjs`). Người thật sẽ chậm hơn; **chưa thử với người thật**.

| Sức bền | Ngày | Sao | Thời gian đủ sao |
| --- | --- | --- | --- |
| 0 (người mới) | đi học | 30/30 | 9,8 phút |
| 4 | đạp xe | 30/30 | 5,7 phút |
| 12 | sum họp | 30/30 | 5,4 phút |
| 30 | trên núi | 30/30 | 3,5 phút |
| 300 | đi học | 30/30 | 1,7 phút |

Bảng tuần lấy điểm cao nhất, nên người mới ngang người cũ ngay trong ngày đầu. Đánh đổi: nhiều người hoà nhau ở 30.

**Khi vắng:** cơ thể nghỉ, tính nửa tốc độ, tối đa 8 giờ, không mất gì, không thông báo. Lưu ở `localStorage`, khoá `g9k_heart_beat_v1`, không gửi đi đâu.

## 4. Luật an toàn đã giữ

- Không máu me: máu là dòng chảy sơ đồ, mọi cơ quan là nhân vật hoạt hình.
- Không bệnh tật, không phẫu thuật, không thử thách nín thở, không lời khuyên y tế. Khói thuốc chỉ có một câu: hại phổi.
- Không quảng cáo, không mạng ngoài, không mua bán, không may rủi, không đếm ngược, không chấm đỏ.
- Chip không có trên bàn chơi (tài liệu 43); Chip ở tên game và ảnh bìa.
- Câu kiến thức chỉ ở sổ tay, thẻ tạm dừng, thẻ quay lại và màn kết. Lúc chơi chỉ có dòng báo ngắn về việc vừa xảy ra.

## 5. Kiến thức và nguồn

**Chờ tiến sĩ xác nhận toàn bộ mục này.** Cách đọc nguồn: phiên này **chỉ đọc trích đoạn từ kết quả tìm kiếm**, chưa đọc toàn văn (mạng chặn openstax.org, cdc.gov; PMC đòi kiểm tra trình duyệt). Cột cuối là chỗ cần xem kỹ.

### Lượng máu tới từng nơi (ml/phút)

| Nơi | Nghỉ | Vận động nhẹ | Hết sức |
| --- | --- | --- | --- |
| Cơ bắp | 1200 | 4500 | 12500 |
| Cơ tim | 250 | 350 | 750 |
| Não | 750 | 750 | 750 |
| Da | 500 | 1500 | 1900 |
| Thận | 1100 | 900 | 600 |
| Tiêu hoá ("Ruột") | 1400 | 1100 | 600 |
| Nơi khác | 600 | 400 | 400 |
| Tổng | 5800 | 9500 | 17500 |

Nguồn: OpenStax Anatomy & Physiology, mục 20.4, bản [Oregon State](https://open.oregonstate.education/anatomy2e/chapter/homeostatic-regulation-vascular-system/) và [LMU](https://lmu.pressbooks.pub/humanphysiology/chapter/10-4-homeostatic-regulation-of-the-vascular-system). Phiên này thấy hàng cơ bắp, cơ tim, não; phiên kiểm chứng thấy thêm hàng da, thận, tiêu hoá và tổng, đều trong trích đoạn. **Hàng "nơi khác" chưa ai thấy tận mắt**, nhưng ba cột cộng đúng tổng. Bảng là của **người trẻ khoẻ mạnh, không phải trẻ 13 tuổi**.

### Nhịp tim và nhịp thở (nhân vật 13 tuổi)

| Hoạt động | Nhịp tim | Nguồn | Nhịp thở | Nguồn |
| --- | --- | --- | --- | --- |
| Nghỉ | 60–100 | [MedlinePlus](https://medlineplus.gov/ency/article/003399.htm), từ 10 tuổi trở lên | 12–20 | Quanh mức 15 của [ERS](https://pmc.ncbi.nlm.nih.gov/articles/PMC4818249); hai đầu là số của game |
| Đi nhanh | 132–157 | 64–76% của 220 − 13, [CDC](https://www.cdc.gov/physicalactivity/basics/measuring/heartrate.htm) | 24–36 | **Số của game**, nằm giữa hai mức kia |
| Đá bóng | 159–193 | 77–93% của 220 − 13, CDC | 40–60 | ERS, số của người lớn |

Công thức 220 − tuổi là ước lượng cho người lớn, dùng cho 13 tuổi là đơn giản hoá; với trẻ em số này thường cao hơn thực tế. Hội tim Mỹ dùng mức khác (50–70% và 70–85%). Vì vậy game ghi: "số ước lượng để chơi, không dùng để tự đo sức khoẻ".

### Câu trong sổ tay

| Phần | Câu chính | Đặc điểm | Nguồn | Cần xem kỹ |
| --- | --- | --- | --- | --- |
| Phổi | Khoảng 480 triệu phế nang; đường dẫn khí | Thành phế nang mỏng | [Ochs 2004](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101476) | Khoảng đo 274–790 triệu, sáu người; BioNumbers ghi là cả hai phổi. Đường dẫn khí: sách giáo khoa |
| Hồng cầu | 120 ngày; hơn 2 triệu mỗi giây; 300 triệu hemoglobin; 4 O₂ | Hình đĩa lõm hai mặt | [OpenStax 18.3](https://openstax.org/books/anatomy-and-physiology/pages/18-3-erythrocytes) | |
| Tim | Bốn ngăn; tập sức bền làm tim đẩy nhiều máu hơn mỗi nhịp | Van tim một chiều | [Đáp ứng của tim mạch với tập luyện](https://pubmed.ncbi.nlm.nih.gov/26756625/) | Bốn ngăn, van: sách giáo khoa |
| Não | 2% cân nặng, 20% O₂ | Tự điều chỉnh mạch máu | [Raichle 2002](https://pmc.ncbi.nlm.nih.gov/articles/PMC124895), [PMC8576366](https://pmc.ncbi.nlm.nih.gov/articles/PMC8576366) | Không viết "luôn không đổi", vì các bài tổng quan bác bỏ cách hiểu đó |
| Ruột | 1,4 lít khi nghỉ, 0,6 lít khi hết sức; máu đi qua gan | Lông ruột | Bảng trên; sách giáo khoa | "Ruột" trong game gộp cả cơ quan tiêu hoá |
| Cơ bắp | Máu tăng khoảng 10 lần; tập thì thêm mao mạch | Myoglobin | Bảng trên; [Springer 2020](https://link.springer.com/10.1007/s00421-020-04336-2); [LibreTexts](https://chem.libretexts.org/Courses/Saint_Marys_College_Notre_Dame_IN/CHEM_342%3A_Bio-inorganic_Chemistry/Readings/Metals_in_Biological_Systems_(Saint_Mary%27s_College)/Oxygen_transport_and_Storage/Red_Blood_(Mammals)/Myoglobin) | Vai trò của myoglobin còn được bàn |
| Da | Mạch giãn để toả nhiệt | Mạch dưới da giãn ra | [Human Biology](https://pressbooks.pub/humanbiology/chapter/cardiovascular-lymphatic-systems/) | |
| Thận | Khoảng 1/5 lượng máu, để lọc; erythropoietin | Cầu thận | [PMC9338895](https://pmc.ncbi.nlm.nih.gov/articles/PMC9338895), [Cambridge](https://www.cambridge.org/core/books/fundamentals-of-anaesthesia/renal-physiology/65F71E332EFE3FF9AB6E2C592BC1600C) | Số nephron thay đổi nhiều giữa người với người |
| Cơ tim | Có động mạch riêng; tăng khoảng 3 lần | Động mạch vành | Bảng trên; [USask](https://openpress.usask.ca/communicationsystems/chapter/chapter-11-circulation/) | |
| Bạch cầu | Đại thực bào dọn hồng cầu già, giữ sắt | | [LibreTexts 16.03](https://med.libretexts.org/Bookshelves/Anatomy_and_Physiology/Human_Anatomy_(OERI)/16%3A_Cardiovascular_System_-_Blood/16.03%3A_Erythrocytes) | Có nên gọi đại thực bào là bạch cầu |
| Tiểu cầu | Mảnh tế bào, giúp đông máu | | Sách giáo khoa | |
| Huyết tương | Phần lớn là nước, mang phần lớn CO₂ | | [Transport of Gases](https://uen.pressbooks.pub/anatomyphysiology/chapter/transport-of-gases/) | |
| Hành não | Điều hoà nhịp thở, nhịp tim | | [Trung khu tim mạch](https://en.wikipedia.org/wiki/Cardiovascular_centre) | Nguồn là Wikipedia; trung khu hô hấp gồm cả cầu não |

**Câu khác:** máu luôn đỏ ([Cleveland Clinic](https://health.clevelandclinic.org/what-color-is-blood)); một vòng khoảng một phút khi nghỉ ([Encyclopedia.com](https://encyclopedia.com/medicine/encyclopedias-almanacs-transcripts-and-maps/blood-circulation)).

**Lịch sử:** Ibn al-Nafis khoảng 1242 (có nguồn ghi 1232) và William Harvey 1628 ([PMC6077055](https://pmc.ncbi.nlm.nih.gov/articles/PMC6077055), [Hektoen](https://hekint.org/2017/12/20/ibn-al-nafis-pulmonary-circulation/)); Marcello Malpighi 1661, thư *De Pulmonibus*, thấy ở phổi ếch (J. Appl. Physiol. 00216.2013, phiên kiểm chứng đọc trích đoạn).

### Kết quả phiên kiểm chứng (22/12/2026)

Đọc toàn văn: câu nhịp thở (PMC4818249) và câu thận (PMC9338895). Đọc tóm tắt: số phế nang. Phần lớn còn lại là trích đoạn hoặc **kiến thức nền chưa tra nguồn**: 2% và 20% của não, đường đi của máu, hành não, tự điều chỉnh mạch não, myoglobin, máu qua gan, mạch dưới da, số hemoglobin, số nephron. Tiến sĩ nên xem kỹ nhóm này trước.

Đã sửa: nhịp tim ghi là số ước lượng để chơi; al-Nafis ghi "khoảng năm 1242"; thêm hai câu về cách chia O₂ và O₂ còn lại trong máu về tim; bảng ghi rõ là của người lớn khoẻ mạnh.

### Đơn giản hoá, chờ tiến sĩ xác nhận

- Người chơi chỉnh nhịp thay hành não. Ngoài đời việc này tự động; game nói rõ ở thẻ tạm dừng.
- "Suất O₂" tính theo tỉ lệ lượng máu, không phải lượng O₂ thật. Thận chỉ lấy 10–15% O₂ trong máu đi qua ([PMC9338895](https://pmc.ncbi.nlm.nih.gov/articles/PMC9338895)). Thẻ "Bạn có biết" nói rõ.
- Hồng cầu rời cơ quan vẽ như hết O₂. Ngoài đời, lúc nghỉ máu về tim còn giữ phần lớn O₂; game có nói.
- Khi thiếu, mọi cơ quan thiếu đều nhau. Ngoài đời cơ thể ưu tiên não và tim.
- Mở mạng mao mạch cho mọi cơ quan là luật chơi; nguồn chỉ nói rõ về cơ bắp.
- Mệt sau 75 giây, hồi sau 25 giây, ×1,25, ×3 là số của game.
- Sức bền không giảm. Ngoài đời ngừng tập thì giảm dần.
- Ngày trên núi: thêm hồng cầu cần nhiều tuần, thẻ ghi rõ như vậy.
- Mạch nghèo O₂ vẽ màu tím cho dễ phân biệt; hồng cầu vẫn đỏ sẫm, và game nói máu luôn đỏ.
- Tim là hình trái tim quen thuộc, không phải hình tim thật. "Phải" và "trái" vẽ như nhìn từ phía trước, đúng cách sách giáo khoa vẽ.

## 6. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `scene.js`: bản đồ trên canvas. `art.js`: nhân vật. `text.js`: chữ. `music.js`: nhạc nền nhẹ tạo bằng mã, giai điệu tự viết, nhanh hơn chút khi vận động; tắt bằng nút loa hoặc nút "Tắt nhạc" ở thẻ tạm dừng. `game.js`: nút, lưu, lượt chơi.
- Tải lần đầu đo được 93 KB nén. Không gọi mạng ngoài.
- **Khung hình:** ở máy thử không có GPU và CPU chậm 6 lần, game đạt 16 khung hình/giây, Chip Soi Giọt Nước Màu đạt 15–20. Khoảng 6% thời gian là mã, phần còn lại là vẽ bằng phần mềm. **Chưa đo 60 khung hình/giây trên điện thoại thật.** Máy chậm thì game tự giảm độ phân giải và số tế bào.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/heart-beat.test.ts`, `tests/mobile/heart-beat.test.mjs` (sáu cỡ màn hình), `tools/db-test/own_game_heart_beat.test.sql`.
- Migration `20261222160700_own_game_heart_beat`: một dòng `GameCuration`. Áp sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/heart-beat/`, chụp lại bằng `node tools/games/heart-beat-shots.mjs`.

**Chưa đạt trọn cổng 2: chưa đặt được ảnh cạnh ảnh.** Mạng của phiên chặn `poki.com` và `crazygames.com`. Người duyệt nên mở [Monkey Mart](https://poki.com/en/g/monkey-mart) và [Idle Ants](https://poki.com/en/g/idle-ants) cạnh ảnh của game này.

Tự nhận xét từ ảnh:

- **Được:** nhìn là thấy hai vòng tuần hoàn; đỏ và tím đổi đúng chỗ; nhân vật cùng một kiểu; màn hình đầu đã có dòng hồng cầu chạy.
- **Còn yếu:** trong khung trang chơi trên điện thoại (357×592) bản đồ khá nhỏ, bấm toàn màn hình thì đẹp hơn. Hình 2D phẳng, không có chiều sâu như game quản lý 3D. Trên điện thoại, phổi và tim nằm sát nhau nên vòng nhỏ hơi chật. Khi đá bóng, hồng cầu chồng lên nhau.

## 8. Việc còn lại

1. So ảnh với game top như mục 7.
2. Tiến sĩ đọc mục 5, ưu tiên nhóm câu chưa có nguồn đọc được.
3. Thử với người thật trong 5 phút đầu, trên điện thoại tầm trung.
4. Áp migration sau khi gộp.
