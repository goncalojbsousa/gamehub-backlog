# 83 · Chip Nối Mạch Carbon (Chip Builds Carbon Chains): nối chất hữu cơ và polymer

Trạng thái (22/12/2026): xong bản đầu. **Chủ dự án đã duyệt ảnh và tên** (22/12/2026, phiên cha báo lại). Có một migration, **chưa áp lên Supabase**. Kiến thức **chờ tiến sĩ xác nhận**. Cổng 2 còn thiếu bước đặt ảnh cạnh game top (mục 7).

| | |
| --- | --- |
| Mã game | `g9k-carbon-chain`, chơi ở `/play/g9k-carbon-chain`, file ở `public/g/carbon-chain/` |
| Thể loại | Xây dựng, idle, giải đố nhẹ. Xếp vào `puzzle` |
| Kiến thức | Hoá học 11 (hydrocarbon, nhóm chức) và Hoá học 12 (carbohydrate, amine, protein, polymer) |
| Kỹ năng | LOGIC (đủ bốn liên kết), phụ MEMORY (nhớ cấu tạo) |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1) đã có sẵn |

**Tên đã duyệt:** **Chip Nối Mạch Carbon** / Chip Builds Carbon Chains. Hai tên không chọn: Chip Xâu Chuỗi Phân Tử / Chip Strings Molecules; Chip Mở Xưởng Polymer / Chip's Polymer Workshop.

## 1. Cổng 1: Vì sao làm game này

### Game nhiều người chơi nhất thế giới, 2025–2026

**Giới hạn:** mạng của phiên chặn các trang này, nên số đọc từ trích đoạn kết quả tìm kiếm ngày 22/12/2026. Chỉ hàng ghi "công ty công bố" là có số chính thức. Các hàng khác là ước tính của trang tổng hợp, và các trang không khớp nhau. Vì vậy đây là danh sách mười game hay được nhắc nhất, **không phải bảng xếp hạng chắc chắn**.

| Game | Số người chơi | Nguồn | Độ tin |
| --- | --- | --- | --- |
| Roblox | 138 triệu người mỗi ngày, quý 3/2026 | [GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/) | Công ty công bố |
| Block Blast! | 70 triệu mỗi ngày, 300 triệu mỗi tháng, cuối 2025 | [PocketGamer.biz](https://www.pocketgamer.biz/block-blast-reaches-70m-daily-active-users-and-300m-monthly-active-users-worldwide) | Công ty công bố; bên thứ ba ước tính thấp hơn nhiều |
| Minecraft | 155 triệu mỗi tháng, 10/2025 | Microsoft, buổi báo cáo 29/10/2025, qua trang thống kê (b) | Công ty công bố |
| Free Fire | hơn 100 triệu mỗi ngày, quý 2/2026 | trang tổng hợp (a) dẫn báo cáo Sea | Công ty công bố, đọc qua bên thứ ba |
| Honor of Kings | hơn 260 triệu mỗi tháng | trang tổng hợp (a) | Chỉ một nguồn, thấp |
| Candy Crush Saga | 88–176 triệu mỗi tháng | trang tổng hợp (a) | Các nguồn lệch nhau |
| League of Legends | 117–150 triệu mỗi tháng | trang tổng hợp (a) | Ước tính |
| Fortnite | 75–110 triệu mỗi tháng | trang tổng hợp (a) | Ước tính |
| Mobile Legends | khoảng 110 triệu mỗi tháng, 2025 | trang tổng hợp (a) | Ước tính |
| PUBG Mobile | khoảng 32 triệu mỗi tháng (một nguồn) | trang tổng hợp (a) | Thấp |

(a) [DemandSage](https://www.demandsage.com/most-played-games-right-now/), [16best](https://gaming.16best.net/most-played-games/), [StanShop](https://www.stanshop.co/blog/most-played-games-right-now-in-2026), [BloggersIdeas](https://www.bloggersideas.com/most-played-video-games-right-now/), [Wikipedia Moonton](https://en.wikipedia.org/wiki/Moonton). Trích đoạn không cho biết con số nào nằm ở trang nào.
(b) [Icon Era](https://icon-era.com/statistics/minecraft-player-count/), [Host Havoc](https://hosthavoc.com/blog/minecraft-statistics).

**Game cùng nhóm cơ chế:**

- **Little Alchemy 2** (ghép để tìm ra vật mới): khoảng 17 triệu lượt cài ([AppGoblin](https://appgoblin.info/apps/com.recloak.littlealchemy2)); [AppBrain](https://www.appbrain.com/dev/Recloak/) xếp vào nhóm 10–100 triệu.
- **Cell to Singularity** (idle về khoa học): Google Play ghi hơn 10 triệu lượt tải, 4,5 sao, 394 nghìn đánh giá ([trang Google Play](https://play.google.com/store/apps/eventdetails/4828501134253195120)).
- **Infinite Craft** (ghép trên trình duyệt): hơn 300 triệu công thức được tạo mỗi ngày theo tác giả ([Wikipedia](https://en.wikipedia.org/wiki/Infinite_Craft)). Không có số người chơi đáng tin.
- **Poki, mục idle:** Monkey Mart và Idle Ants trong nhóm đầu ([Poki](https://poki.com/en/idle)), không có số lượt chơi.
- **YouTube Playables:** Brain & Puzzle 23,6% và Simulation 22,3% lượt chơi ([Playables Radar](https://playablesradar.com/), ước tính, số lấy lại từ skill `game9k-own-game-quality`).
- **App hoá hữu cơ** (Chempuz, Organic Pop, Learn Organic Nomenclature): có thật nhưng rất nhỏ, chỉ vài đánh giá trên App Store. Chủ đề này tự nó **chưa có hit**.

### Cơ chế học được, và cơ chế đã chọn

| Cơ chế chung | Thấy ở | Dùng trong game này |
| --- | --- | --- |
| Tự tay xây từ vài mảnh đơn giản | Minecraft, Roblox | **Chọn.** Bàn nối: nối carbon, đổi liên kết, gắn nhóm chức |
| Tìm ra và sưu tập | Little Alchemy 2, Infinite Craft | **Chọn.** Sổ hữu cơ 70 trang, giữ mãi |
| Thao tác ngắn, kết quả ngay, con số lớn dần | Block Blast, Candy Crush, game idle | **Chọn.** Mỗi lần chạm là một mắt xích gắn vào mạch |
| Đua trận với người khác | Free Fire, League of Legends | Không dùng: không hợp chủ đề |
| Sự kiện hết hạn, gói đồ ngẫu nhiên | nhiều game miễn phí | **Cấm** theo luật Game9K |

Chỉ học cơ chế. Không lấy tên, hình, nhạc, màn chơi. Khác với game ghép kiểu Little Alchemy: ở đây không có cây công thức để đoán mò. Một chất đúng là vì **đủ bốn liên kết và đúng nhóm chức**, nên người chơi suy luận được.

### Khoảng trống kho

Đếm trong `src/data/playcombo-games.json` ngày 22/12/2026: 2.177 game, 2 game có chữ liên quan tới hoá học hoặc phân tử, **0** game có chữ polymer, carbon hay hoá hữu cơ, 20 game idle.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 74 | Cơ chế xây, tìm và idle có nhiều hit lớn. Trừ điểm vì riêng hoá hữu cơ chưa có hit và chưa có số của Game9K |
| Khoảng trống (0,25) | 92 | Chưa có game nào về hoá hữu cơ hay polymer |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Như game 74: công bằng, nhưng trần 30 sao làm nhiều người hoà |
| Làm đẹp trong một đợt (0,15) | 74 | Hình 2D vẽ bằng code |

G = 0,40·74 + 0,25·92 + 0,20·66 + 0,15·74 = **76,9**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

### Phạm vi chương trình

Theo mục lục Hoá học 11 và 12, bộ Kết nối tri thức, ghép từ trích đoạn của [Lời giải hay](https://loigiaihay.com/ly-thuyet-hoa-11-c1600.html) và [VietJack](https://www.vietjack.com/hoa-hoc-12-kn/ly-thuyet-chuong-2-carbohydrate.jsp). **Cần đối chiếu với sách giấy.**

| Lớp | Bài | Trong game |
| --- | --- | --- |
| 11 | 15 Alkane, 16 Hydrocarbon không no, 17 Arene | methane, propane, ethylene, propylene, acetylene, isoprene, toluene, styrene |
| 11 | 19 Dẫn xuất halogen, 20 Alcohol | vinyl chloride, ethanol, ethylene glycol, glycerol, isoamyl alcohol |
| 11 | 23 Hợp chất carbonyl, 24 Carboxylic acid | acetaldehyde, acetone, cinnamaldehyde, acetic, lactic, malic, adipic acid |
| 12 | Ester; Carbohydrate | hai ester, glucose, fructose, saccharose, maltose, tinh bột, cellulose |
| 12 | 8 Amine, 9 Amino acid và peptide, 10 Protein | hexamethylenediamine, glycine, alanine, glycylglycine, fibroin |
| 12 | 12 Đại cương về polymer, 13 Vật liệu polymer | mười polymer, trùng hợp, trùng ngưng, chất dẻo, tơ, cao su |

Không trùng phiên A: không có phản ứng vô cơ, acid, base, muối.

## 2. Luật chơi

1. **Chạm vào mạch** để gắn thêm một mắt xích và được **điểm nối**. Đây là điểm của game, loại duy nhất để tiêu.
2. **Bàn nối:** thêm carbon, chạm liên kết để đổi đơn, đôi, ba, chạm carbon rồi gắn –OH, =O, –NH₂, –CH₃, –Cl hay –C₆H₅. Hydrogen tự điền cho đủ bốn liên kết. Đúng một chất trong sổ thì chất đó được ghi lại ngay, kể cả khi chỉ đi ngang qua.
3. **Ghép hai chất, tách nước:** acid với alcohol thành ester, hai đường thành đường đôi, hai amino acid thành dipeptide.
4. **Chuỗi polymer:** nối được nguyên liệu thì mở polymer tương ứng. Chuỗi tự chạy. Đủ 10, 25, 50, 100… chuỗi thì điểm ×2.
5. **Cách nối:** Trùng hợp, Trùng ngưng hay Thiên nhiên. Nhóm đang chọn được ×1,5.
6. **Đồ dùng:** đọc món đồ cần gì rồi chọn vật liệu. Đúng thì mọi polymer ×1,25 tới hết mẻ. Sai thì game nói tính chất của vật liệu đó và không trừ gì.
7. **Gia công:** đủ 10 chuỗi thì học được cách gia công thật, polymer đó ×3.
8. **Tái chế:** cứ đúng 45 giây có một món đồ cũ trôi qua, không ngẫu nhiên.
9. **Mẻ mới:** từ 5 loại polymer thì được kết mẻ. Nhận **hạt tái sinh**, mỗi hạt thêm 6% cho mọi mẻ sau. Sổ hữu cơ giữ nguyên.
10. **Năm nơi** mở theo tổng số hạt: Căn bếp (0), Sân nhà (3), Vườn cao su (12), Làng dệt (30), Ruộng lúa (80).

Trong luật **không có yếu tố ngẫu nhiên nào** (có test). Không bán gì, không đếm ngược, không phạt, không nút "Nhận".

| Nơi | Món đồ | Vật liệu được nhận |
| --- | --- | --- |
| Căn bếp | Túi đựng đồ | PE |
| Căn bếp | Hộp đựng cơm | PP |
| Căn bếp | Chai nước có gas | PET |
| Căn bếp | Găng rửa bát | Cao su |
| Sân nhà | Ống nước | PVC |
| Sân nhà | Áo mưa | PVC, PE |
| Sân nhà | Thùng giữ lạnh | PS |
| Sân nhà | Lốp xe đạp | Cao su |
| Vườn cao su | Dây thun | Cao su |
| Vườn cao su | Cuốn vở | Cellulose |
| Vườn cao su | Sọt đựng trái cây | PP, PE |
| Vườn cao su | Xô nước | PP, PE |
| Làng dệt | Khăn lụa | Tơ tằm |
| Làng dệt | Áo cotton | Cellulose |
| Làng dệt | Áo khoác gió | Nylon, PET |
| Làng dệt | Tất mỏng | Nylon |
| Ruộng lúa | Tô bún | Tinh bột |
| Ruộng lúa | Lưới đánh cá | Nylon, PE |
| Ruộng lúa | Bao đựng lúa | PP |
| Ruộng lúa | Màng phủ luống | PE |

## 3. Lượt chơi và sao

Giống tài liệu 74. Một lượt là một mẻ. `round_start` gửi ở lần chạm đầu, `round_end` gửi khi bấm "Kết mẻ này". **Điểm là tổng sao, 0–30, cao hơn là tốt hơn.** Điểm nối, hạt tái sinh và tốc độ không cộng vào sao.

| # | Yêu cầu | Sao |
| --- | --- | --- |
| 1 | Chạm để nối 15 mắt xích | 1 |
| 2 | Có 5 chuỗi polyethylene | 1 |
| 3 | Lên bàn nối, nối ra propylene | 2 |
| 4 | Có 3 chuỗi polypropylene | 1 |
| 5 | Làm một món đồ từ đúng vật liệu | 2 |
| 6 | Chạm vào món đồ cũ để tái chế | 1 |
| 7 | Học một cách gia công | 2 |
| 8 | Đổi cách nối mạch một lần | 1 |
| 9 | Nối 2 chất có nhóm chức hoặc –Cl | 3 |
| 10 | Có 5 loại polymer | 3 |
| 11 | Học 4 cách gia công | 3 |
| 12 | Mỗi cách nối có một polymer đủ 10 chuỗi | 3 |
| 13 | Làm đủ 4 món đồ của nơi này | 4 |
| 14 | Có 8 loại polymer | 3 |

Đo bằng người chơi máy (`node tools/games/carbon-chain-sim.mjs`), sổ trống, cần 6 giây cho mỗi thao tác trên bàn nối. **Người thật sẽ chậm hơn; chưa thử với người thật.**

| Hạt tái sinh | Nơi | Sao | Thời gian đủ sao |
| --- | --- | --- | --- |
| 0 (người mới) | Căn bếp | 30/30 | 6,7 phút |
| 3 | Sân nhà | 30/30 | 5,5 phút |
| 12 | Vườn cao su | 30/30 | 8,1 phút |
| 30 | Làng dệt | 30/30 | 8,4 phút |
| 80 | Ruộng lúa | 30/30 | 7,0 phút |
| 400 | Căn bếp | 30/30 | 6,8 phút |

**Đánh đổi:** trần 30 sao nên nhiều người sẽ hoà nhau, như game 74.

| Thứ | Loại |
| --- | --- |
| Sao, trang sổ, hạt tái sinh | **Đã kiếm**, không tiêu được |
| Điểm nối | Để tiêu, hết mẻ thì bắt đầu lại |

**Vắng mặt:** nửa tốc độ, tối đa 8 giờ, không mất gì. **Lưu** trên máy, khoá `g9k_carbon_chain_v1`, không gửi đi đâu.

## 4. Sổ hữu cơ, 70 trang

- 30 chất: tên thường dùng, tên IUPAC, công thức phân tử, công thức cấu tạo thu gọn, ứng dụng, câu an toàn.
- 10 polymer: mắt xích, cách nối, tính chất, cách gia công. 20 món đồ.
- 10 mốc lịch sử, cứ thêm 7 trang thì mở một mốc.
- **Đếm mắt xích:** kéo n để tính M = n × khối lượng một mắt xích. Đây là phần Toán, đúng dạng bài lớp 12.
- Câu kiến thức chỉ hiện ở màn đứng yên (tạm dừng, sổ, kết mẻ, quay lại).

## 5. Kiến thức

Toàn bộ câu, nguồn và mức độ chắc chắn ở **tài liệu [83b](83b-kiem-chung-carbon-chain.md)**. **Chờ tiến sĩ xác nhận toàn bộ.** Bảng dưới chỉ để tra nhanh.

| Chất | IUPAC | Công thức | Câu trong sổ | Nguồn |
| --- | --- | --- | --- | --- |
| Methane | methane | CH₄ | Phần chính của khí thiên nhiên. Hầm biogas cũng tạo ra methane. | [EIA](https://www.eia.gov/energyexplained/index.php?page=biomass_biogas) |
| Propane | propane | C₃H₈ | Có trong bình gas đun bếp, trộn với butane. | Sách giáo khoa, chưa tra riêng |
| Ethylene | ethene | C₂H₄ | Hormone ở thể khí của cây, làm chuối và nhiều loại quả chín. Cũng là nguyên liệu của PE. | [UMD Extension](https://extension.umd.edu/resource/ethylene-and-regulation-fruit-ripening), [PMC59492](https://pmc.ncbi.nlm.nih.gov/articles/PMC59492/) (**đã mở trang đọc**) |
| Propylene | propene | C₃H₆ | Nguyên liệu của PP, loại nhựa làm hộp đựng cơm. | Sách giáo khoa, chưa tra riêng |
| Acetylene | ethyne | C₂H₂ | Cháy với oxygen cho ngọn lửa rất nóng, thợ dùng để hàn cắt kim loại. | Sách giáo khoa, chưa tra riêng |
| Isoprene | 2-methylbuta-1,3-diene | C₅H₈ | Mỗi mắt xích của cao su thiên nhiên có khung giống isoprene. | [Wikipedia Natural rubber](https://en.wikipedia.org/wiki/Natural_rubber) |
| Toluene | methylbenzene | C₇H₈ | Dung môi trong nhiều loại sơn và keo. | Sách giáo khoa, chưa tra riêng |
| Styrene | ethenylbenzene | C₈H₈ | Nguyên liệu của polystyrene, nhựa làm hộp xốp. | Sách giáo khoa, chưa tra riêng |
| Vinyl chloride | chloroethene | C₂H₃Cl | Nguyên liệu của nhựa PVC. Khi đã nối thành mạch, nó là một chất khác hẳn. | [IARC](https://publications.iarc.who.int/_publications/media/download/5298/99cdb189e76ab4cc02a2995ae888f652ae82aff6.pdf) |
| Ethanol | ethanol | C₂H₆O | Chất chính của cồn sát khuẩn. Pha vào xăng thành xăng sinh học. | Sách giáo khoa, chưa tra riêng |
| Ethylene glycol | ethane-1,2-diol | C₂H₆O₂ | Một trong hai nguyên liệu của PET. Cũng dùng trong nước làm mát động cơ. | [CDC/ATSDR](https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=85&toxid=21) |
| Glycerol | propane-1,2,3-triol | C₃H₈O₃ | Có trong kem dưỡng da vì giữ được nước. Phân tử chất béo cũng có khung này. | Sách giáo khoa, chưa tra riêng |
| Isoamyl alcohol | 3-methylbutan-1-ol | C₅H₁₂O | Ghép với acetic acid thì thành chất có mùi chuối chín. | Sách giáo khoa, chưa tra riêng |
| Acetaldehyde | ethanal | C₂H₄O | Có lượng rất nhỏ trong quả chín. Nhóm –CHO làm nó thành một aldehyde. | Sách giáo khoa, chưa tra riêng |
| Acetone | propanone | C₃H₆O | Có trong nhiều loại nước tẩy sơn móng tay. | [NOAA CAMEO](https://cameochemicals.noaa.gov/chemical/8) |
| Cinnamaldehyde | (E)-3-phenylprop-2-enal | C₉H₈O | Phần lớn tinh dầu vỏ quế là chất này: nó cho mùi quế. | [PMC8433798](https://pmc.ncbi.nlm.nih.gov/articles/PMC8433798/table/molecules-26-05299-t001): 65–80%, **đã mở trang đọc**. Các nguồn khác ghi 50–90% |
| Acetic acid | ethanoic acid | C₂H₄O₂ | Vị chua của giấm ăn. Trong giấm chỉ có vài phần trăm. | [Wikipedia Vinegar](https://en.wikipedia.org/wiki/Vinegar): thường 4–8% |
| Lactic acid | 2-hydroxypropanoic acid | C₃H₆O₃ | Vị chua của sữa chua: vi khuẩn lactic tạo ra nó từ đường của sữa. | [Harvard Nutrition Source](https://nutritionsource.hsph.harvard.edu/?p=13600) |
| Malic acid | 2-hydroxybutanedioic acid | C₄H₆O₅ | Acid hữu cơ có nhiều nhất trong quả táo. | [Wikipedia Malic acid](https://en.wikipedia.org/wiki/Malic_acid) |
| Adipic acid | hexanedioic acid | C₆H₁₀O₄ | Một trong hai nguyên liệu của nylon-6,6. | [Wikipedia Nylon 66](https://en.wikipedia.org/wiki/Nylon_66) |
| Glucose | 2,3,4,5,6-pentahydroxyhexanal | C₆H₁₂O₆ | Đường trong máu và trong quả nho chín. Đa số phân tử glucose cuộn thành vòng, trên bàn nối là dạng mạch hở. | Sách giáo khoa, chưa tra riêng |
| Fructose | 1,3,4,5,6-pentahydroxyhexan-2-one | C₆H₁₂O₆ | Đường có nhiều trong mật ong và quả ngọt. | [Lời giải hay, Hoá 12](https://loigiaihay.com/ly-thuyet-gioi-thieu-ve-carbohydrate-glucose-va-fructose-hoa-12-ket-noi-tri-thuc-a164470.html) |
| Hexamethylenediamine | hexane-1,6-diamine | C₆H₁₆N₂ | Nguyên liệu thứ hai của nylon-6,6. | [Wikipedia Nylon 66](https://en.wikipedia.org/wiki/Nylon_66) |
| Glycine | aminoethanoic acid | C₂H₅NO₂ | Amino acid nhỏ nhất. Gần một nửa số amino acid trong lõi sợi tơ tằm là glycine. | Shimura 1980 và một nghiên cứu năm 1976, đọc qua trích đoạn: 43–48%. Cần mở bài gốc |
| Alanine | 2-aminopropanoic acid | C₃H₇NO₂ | Một amino acid có trong hầu hết protein, và có nhiều trong tơ tằm. | như glycine: 30–32% |
| Ethyl acetate | ethyl ethanoate | C₄H₈O₂ | Mùi thơm như trái cây. Có trong một số nước tẩy sơn móng tay. | [NJ RTK 0841](https://www.nj.gov/health/eoh/rtkweb/documents/fs/0841.pdf) |
| Isoamyl acetate | 3-methylbutyl ethanoate | C₇H₁₄O₂ | Một trong những chất tạo mùi chính của chuối chín. | [PMC6222428](https://pmc.ncbi.nlm.nih.gov/articles/PMC6222428), ACS Molecule of the Week (phiên kiểm chứng) |
| Maltose | (không ghi, chỉ ghi cách ghép) | C₁₂H₂₂O₁₁ | Đường mạch nha, dùng làm kẹo. | Sách giáo khoa, chưa tra riêng |
| Saccharose | (không ghi, chỉ ghi cách ghép) | C₁₂H₂₂O₁₁ | Đường ăn hằng ngày, lấy từ cây mía và củ cải đường. | Sách giáo khoa, chưa tra riêng |
| Glycylglycine | (không ghi, chỉ ghi cách ghép) | C₄H₈N₂O₃ | Dipeptide đơn giản nhất. Protein cũng nối các amino acid bằng liên kết peptide như thế. | Sách giáo khoa, chưa tra riêng |

| Polymer | Cách nối | Câu trong sổ | Gia công | Nguồn |
| --- | --- | --- | --- | --- |
| Polyethylene | Trùng hợp | Liên kết đôi của ethylene mở ra, rồi các phân tử nối tay nhau thành mạch rất dài. | **Thổi màng**: Nhựa nóng chảy được thổi phồng như bong bóng, nguội thành màng mỏng để làm túi. | [Lời giải hay, Hoá 12 bài 12](https://loigiaihay.com/ly-thuyet-dai-cuong-ve-polymer-hoa-12-ket-noi-tri-thuc-a164640.html). Phần gia công: chưa tra riêng |
| Polypropylene | Trùng hợp | Giống PE nhưng cứ hai carbon trên mạch chính lại có một nhánh –CH₃. | **Ép khuôn**: Nhựa nóng chảy được ép vào khuôn, nguội thì thành hộp và nắp. | Sách giáo khoa, chưa tra riêng |
| Poly(vinyl chloride) | Trùng hợp | Mỗi mắt xích có một nguyên tử chlorine. | **Đùn ống**: Nhựa nóng chảy được đẩy qua khe hình vành tròn, đi ra thành ống dài. | Sách giáo khoa, chưa tra riêng |
| Polystyrene | Trùng hợp | Mỗi mắt xích mang một vòng benzene. | **Làm xốp**: Hạt nhựa nở phồng lên. Hộp xốp có hơn chín phần mười thể tích là khí. | [Wikipedia Styrofoam](https://en.wikipedia.org/wiki/Styrofoam) 98%, một hướng dẫn đóng gói 90%. Phần gia công: chưa tra riêng |
| Poly(ethylene terephthalate) | Trùng ngưng | Nối từ ethylene glycol và terephthalic acid. Tính cả quá trình, mỗi chỗ nối ứng với một phân tử nước tách ra. Trong nhà máy, PET đi qua chất trung gian. | **Thổi chai**: Một ống nhựa ngắn được hơ nóng, kéo dài và thổi phồng trong khuôn thành chai. | [PT Online](https://ptonline.com/articles/tracing-the-history-of-polymeric-materials-part-6). Phần gia công: chưa tra riêng |
| Cao su thiên nhiên | Thiên nhiên | Có trong mủ cây cao su. Các mắt xích gập cùng một phía (cis), nên mạch cuộn lại và co giãn được. | **Lưu hoá**: Đun với sulfur, các mạch được nối với nhau bằng cầu sulfur, nên cao su bền và đàn hồi hơn. | [Wikipedia Natural rubber](https://en.wikipedia.org/wiki/Natural_rubber). Phần gia công: chưa tra riêng |
| Tinh bột | Thiên nhiên | Cây nối nhiều glucose để dành năng lượng: gạo, khoai, ngô có nhiều tinh bột. Mạch xoắn lại, có mạch còn phân nhánh. | **Hồ hoá**: Nấu với nước nóng, hạt tinh bột hút nước, nở ra và thành hồ dẻo. Nhờ vậy cơm chín mềm. | [Colorado State](https://vivo.colostate.edu/hbooks/pathphys/digestion/basics/polysac.html). Phần gia công: chưa tra riêng |
| Cellulose | Thiên nhiên | Cũng nối từ glucose như tinh bột, nhưng nối kiểu khác (β) nên mạch thẳng. Người không có enzyme để cắt kiểu nối này. | **Kéo sợi bông**: Sợi bông gần như toàn là cellulose. Nhiều sợi ngắn được chải thẳng và xoắn lại thành chỉ. | [Colorado State](https://vivo.colostate.edu/hbooks/pathphys/digestion/basics/polysac.html). Phần gia công: chưa tra riêng |
| Nylon-6,6 | Trùng ngưng | Hai nguyên liệu, mỗi loại có 6 carbon, nên tên là 6,6. Mỗi chỗ nối tách ra một phân tử nước. | **Kéo sợi**: Nhựa nóng chảy đi qua lỗ nhỏ rồi được kéo dài. Các mạch xếp thẳng hàng nên sợi rất chắc. | [Wikipedia Nylon 66](https://en.wikipedia.org/wiki/Nylon_66). Phần gia công: chưa tra riêng |
| Tơ tằm (fibroin) | Thiên nhiên | Fibroin là protein: rất nhiều amino acid nối bằng liên kết peptide. Nhiều nhất là glycine, rồi tới alanine và serine. | **Ươm tơ**: Kén được ngâm nước nóng cho mềm lớp keo sericin, rồi kéo ra thành sợi dài. | Shimura 1980, đọc qua trích đoạn, cần mở bài gốc. Phần gia công: chưa tra riêng |

| Năm | Người | Việc đã làm | Nguồn | Cần xem kỹ |
| --- | --- | --- | --- | --- |
| 1828 | Friedrich Wöhler | Tạo ra urea từ ammonium cyanate trong phòng thí nghiệm. Một chất vốn lấy từ cơ thể sống nay làm được từ chất vô cơ. | [nguồn](https://www.mun.ca/biology/scarr/4270_Wohler.html) | Nhiều nhà sử học cho rằng chuyện “đánh đổ thuyết sinh lực” bị kể quá. Game không nói tới |
| 1839 | Charles Goodyear | Tìm ra cách đun cao su với sulfur. Ông nhận bằng sáng chế năm 1844. Cao su hết chảy dính khi nóng và hết giòn khi lạnh. Thomas Hancock ở Anh cũng làm ra cách này. | [nguồn](https://en.wikipedia.org/wiki/Timeline_of_plastic_development) | 1839 là năm tìm ra, 1844 là năm có bằng sáng chế |
| 1865 | August Kekulé | Đề xuất sáu carbon của benzene nối thành một vòng. Ngày nay ta biết sáu liên kết trong vòng giống hệt nhau, nên vòng thường vẽ có hình tròn bên trong. | [nguồn](https://www.sciencehistory.org/education/scientific-biographies/august-kekule-and-archibald-scott-couper) |  |
| 1907 | Leo Baekeland | Làm ra Bakelite từ phenol và formaldehyde. Đó là nhựa đầu tiên được tổng hợp hoàn toàn. | [nguồn](https://en.wikipedia.org/wiki/Timeline_of_plastic_development) |  |
| 1922 | Hermann Staudinger | Gọi cao su, tinh bột, cellulose là những “đại phân tử”. Nhiều người khi ấy tin chúng chỉ là phân tử nhỏ tụ lại. Ông cho rằng đó là mạch rất dài, và ông đúng. | [nguồn](https://acs.org/education/whatischemistry/landmarks/staudingerpolymerscience.html) | Bài báo đầu năm 1920; chữ “đại phân tử” năm 1922 |
| 1933 | Eric Fawcett, Reginald Gibson | Thử ethylene ở áp suất rất cao và thấy một chất rắn như sáp. Chất đó là polyethylene. | [nguồn](https://birmingham.ac.uk/research/plastics/exhibition/timeline-of-plastics-development) |  |
| 1935 | Wallace Carothers | Nhóm của ông ở công ty DuPont làm ra nylon-6,6. Đó là sợi tổng hợp hoàn toàn đầu tiên dùng cho hàng tiêu dùng. | [nguồn](https://acs.org/education/whatischemistry/landmarks/carotherspolymers.html) |  |
| 1941 | John Whinfield, James Dickson | Nối ethylene glycol với terephthalic acid thành PET. Cùng một chất làm được cả sợi vải và chai nước. | [nguồn](https://birmingham.ac.uk/research/plastics/exhibition/timeline-of-plastics-development) |  |
| 1953 | Karl Ziegler | Tìm ra chất xúc tác nối ethylene ở áp suất thấp. Mạch ít nhánh hơn, nên nhựa cứng và chắc hơn. | [nguồn](https://www.mpg.de/8361429/flashback-ziegler) | Cùng làm với Erhard Holzkamp |
| 1954 | Giulio Natta | Dùng loại xúc tác đó để làm polypropylene đều mạch (isotactic). Các nhánh –CH₃ nằm đều một phía, nhờ vậy nhựa cứng và chịu nóng hơn PE. | [nguồn](https://ptonline.com/articles/tracing-the-history-of-polymeric-materials-part-6) | Hogan và Banks (Phillips) đã có polypropylene kết tinh năm 1951, nên không ghi Natta là người đầu tiên |

**Sửa so với đề bài:** đề bài gợi ý "ethyl acetate mùi chuối chín". Chất tạo mùi chuối là **isoamyl acetate**, nên game dùng chất này cho mùi chuối và chỉ ghi ethyl acetate "thơm như trái cây".

### An toàn cho trẻ em

- Không có chất nổ, chất gây nghiện, thuốc trừ sâu. Bàn nối không có nhóm nitro. Chất ngoài sổ chỉ hiện công thức phân tử và "chưa có trong sổ".
- Không có liều lượng, nhiệt độ, chất xúc tác hay các bước pha chế. Có test chặn.
- 18 chất dễ cháy, độc hoặc gây bỏng có câu "chỉ người lớn được dùng" ngay trên bàn nối và trong sổ.
- Màn tạm dừng và sổ ghi: "Các chất trong sổ chỉ để hiểu cấu tạo, không phải cách pha chế. Không ngửi, không trộn hoá chất, không làm thử ở nhà."

### Chỗ đơn giản hoá, chờ tiến sĩ xác nhận

- Góc liên kết vẽ phẳng, không đúng 109,5° hay 120°. Kích thước nguyên tử không theo tỉ lệ. Mạch vẽ ngắn hơn thật rất nhiều.
- Bàn nối không phân biệt đồng phân hình học (cis, trans) và quang học. Vì vậy glucose, galactose, mannose trông giống nhau; game ghi rõ điều này.
- Glucose và fructose vẽ mạch hở; ngoài đời đa số phân tử cuộn vòng.
- **PET** ghi nối từ ethylene glycol và terephthalic acid; công nghiệp đi qua chất trung gian.
- **Cao su:** cây không dùng isoprene tự do mà dùng một chất họ hàng (isopentenyl diphosphate). Sổ chỉ nói mắt xích "có khung giống isoprene". Trong game, nối isoprene để mở chuỗi cao su là luật chơi.
- **Tơ tằm** vẽ lặp glycine và alanine; fibroin thật còn serine, tyrosine và nhiều amino acid khác.
- "Thiên nhiên" là cách phân loại theo nguồn gốc, đặt cạnh hai kiểu phản ứng cho dễ chơi.
- Các hệ số ×1,25, ×1,5, ×2, ×3, 5 và 10 chuỗi là luật chơi.
- Tái chế: ngoài đời không phải nhựa nào cũng tái chế được, và cao su lưu hoá không nấu chảy lại được. Game chỉ có một loại "hạt tái sinh" chung.

## 6. Kỹ thuật

- `core.js` luật (chạy được trong Node), `text.js` chữ, `art.js` hình, `scene.js` khung vẽ, `game.js` nút và lưu.
- Dưới 330 KB kể cả font, không gọi mạng ngoài. Máy yếu thì tự giảm độ phân giải. Dừng khi chuyển tab.
- Số lớn viết bằng chữ trong tiếng Việt ("1,34 tỷ", "2,46 nghìn tỷ"), bằng K, M, B, T trong tiếng Anh. Hàm dùng chung cho game tự làm: `public/g/number-text.js`, cùng kiểu với game của tài liệu 81.
- Phân tử được nhận ra bằng một khoá chuẩn, nên nối từ đầu nào cũng đúng.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản dịch chưa có người bản ngữ đọc lại.
- Migration `20261222170300_own_game_carbon_chain`: một dòng `GameCuration`. Phiên cha áp lên Supabase sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/carbon-chain/`, chụp lại bằng `node tools/games/carbon-chain-shots.mjs` (thêm `LOCALE=en-US` cho tiếng Anh).

**Chưa đạt trọn cổng 2:** mạng của phiên chặn poki.com và crazygames.com, nên **chưa đặt được ảnh cạnh ảnh**. Người duyệt nên mở [Idle Ants](https://poki.com/en/g/idle-ants) và [Monkey Mart](https://poki.com/en/g/monkey-mart) bên cạnh ảnh của game này.

Tự nhận xét:

- **Được:** nguyên tử bóng, có màu theo quy ước mô hình, nhận ra được ở cỡ nhỏ. Bàn nối phản hồi ngay ở mỗi lần chạm. Năm nơi có năm nền. Đồ làm xong hiện trên cảnh. Phút đầu có căn bếp đủ đồ và các phân tử nguyên liệu bay quanh mạch.
- **Còn yếu:** hình 2D phẳng, không có nhân vật chuyển động như game idle 3D. Trên điện thoại, khi đủ mười chuỗi thì các dây hạt khá dày. Nhiều tên chất dài và khó đọc với người chưa học lớp 11.

## 8. Việc còn lại

1. So ảnh với game top như mục 7. Ảnh và tên đã được duyệt.
2. Tiến sĩ hoá học đọc tài liệu 83b.
3. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
4. Áp migration sau khi gộp.
