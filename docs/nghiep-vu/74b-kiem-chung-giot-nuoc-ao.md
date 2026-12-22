# 74b · Kiểm chứng kiến thức sinh học trong Giọt Nước Ao

Ngày 22/12/2026. Chỉ kiểm chứng, không sửa game. Bản game được đọc: [PR #284](https://github.com/xuankhanh1612/gamehub-backlog/pull/284), commit `faf0a40`. Số dòng bên dưới theo commit này. `text.js`, `core.js`, `game.js`, `life.js` nằm ở `public/g/pond-drop/`; `own-games.ts` nằm ở `src/data/`; "doc 74" là `74-pond-drop.md`.

## Kết quả

| Kết luận | Số câu |
| --- | --- |
| Đúng | 69 |
| Đúng nhưng nên nói rõ hơn | 12 |
| Sai | 7 |
| Chưa đủ nguồn | 5 |
| **Tổng** | **93** |

**Giới hạn cần biết:**

- **Đã mở toàn văn 33 bài** trên PubMed Central và đọc các đoạn liên quan; trích nguyên văn ở mục 17, kích thước ở mục 18, phần mới của PR #284 ở mục 19, phần lai giống ở mục 20, bàn thí nghiệm ở mục 21. Các bài này phủ phần lớn câu Sai, mốc Leeuwenhoek, bào nang *Paramecium*, phage, *Beggiatoa* và kích thước.
- **Các nguồn còn lại chỉ đọc qua tóm tắt và trích đoạn** do công cụ tìm kiếm trả về.
- **Không mở được:** trang của Royal Society và PubMed chặn truy cập tự động (bài Lane 2015 đọc bản toàn văn trên PubMed Central). ggause.com không kết nối được, nên **chưa đọc được sách của Gause**.
- Bảng này giúp tiến sĩ xem nhanh hơn, không thay cho việc thẩm định.

Hình vẽ trong `art.js` chỉ được đọc qua mã, chưa đối chiếu với ảnh hiển vi. Bản tiếng Anh chỉ được ghi chú ở chỗ thấy khác bản tiếng Việt.

**Luật chủ dự án dùng để chấm:** chỉ dùng tế bào và loài có thật; không có LUCA; virus và prion không gọi là loài hay sinh vật; sinh vật lớn không gọi là vi sinh vật.

## 1. Cách gọi chung: "loài", "sinh vật", "vi sinh vật"

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| own-games.ts:226, game.js:226, 315, 357, 379, text.js:80, 84 | "Mười loài vi sinh vật", "X/10 loài", "loài đang sống", "5 loài cùng sống": đếm cả thể thực khuẩn | **Sai** | "9 nhóm sinh vật và 1 virus". Số đếm: "X/10 nhóm". Yêu cầu: "Có 5 nhóm trong giọt nước". Thẻ chưa gặp của virus: "Chưa gặp virus này". Lưu ý: game đang dùng "nhóm" cho nhóm hợp môi trường, nên đổi chữ đó thành "mọi bên hợp nước" để khỏi lẫn | [CDC, virus không phải tế bào](https://wwwnc.cdc.gov/eid/article/10/1/03-0279), [NCBI, phage T4](https://www.ncbi.nlm.nih.gov/datasets/taxonomy/2681598/) |
| text.js:9, 13, 17, 21, 29, 37, 45 | Gọi Vi khuẩn, Luân trùng, Gấu nước, Tảo lục… mỗi thứ là một "loài" | **Sai** | Dùng chữ "nhóm". Hoặc gắn từng thẻ với một loài có thật, xem mục "Cần tiến sĩ quyết", điểm 1. Vi khuẩn là cả một miền, luân trùng và gấu nước là hai ngành với hơn 1.000 loài mỗi ngành | [Catalogue of Life](https://catalogueoflife.org/annual-checklist/2018/info/totals), [WoRMS Tardigrada](https://www.marinespecies.org/tardigrada/), [ADW Rotifera](https://animaldiversity.org/accounts/Rotifera/) |
| own-games.ts:226 | Gọi luân trùng và gấu nước là "vi sinh vật" | **Đúng nhưng nên nói rõ hơn** | "Sinh vật tí hon" bao được cả hai. Chúng là động vật nhiều tế bào, chỉ là rất nhỏ. Game đã nói đúng điều này ở text.js:38 | [UCMP Rotifera](https://ucmp.berkeley.edu/phyla/rotifera/rotifera.html), [Động vật hiển vi](https://movementecologyjournal.biomedcentral.com/track/pdf/10.1186/s40462-019-0155-7) |
| Toàn bộ file game | Không có LUCA, "tổ tiên chung", prion, sứa | **Đúng** | Đã tìm chữ trong mọi file game và tài liệu 74, không thấy | [NCBI, phage T4](https://www.ncbi.nlm.nih.gov/datasets/taxonomy/2681598/) |

## 2. Vi khuẩn

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:9 | Vi khuẩn phân huỷ lá mục | **Đúng nhưng nên nói rõ hơn** | "Cùng nấm phân huỷ lá mục". Ở suối, nấm làm phần lớn việc này; chưa thấy số liệu riêng cho ao | [Lá mục, sông Ave](https://pmc.ncbi.nlm.nih.gov/articles/PMC520852/), [Lá mục, ISME J](https://academic.oup.com/ismej/article/16/3/717/7474151) |
| text.js:10 | Hình dáng / thông tin chính: *E. coli* nhân đôi khoảng 20 phút trong phòng thí nghiệm, ngoài tự nhiên chậm hơn nhiều | **Đúng** | Ước tính ngoài tự nhiên khoảng 15 giờ | [Gibson 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6015860/), [OpenStax Vi sinh 9.1](https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow) |
| text.js:11 | Sinh sản: phân đôi | **Đúng** | Giữ nguyên | [OpenStax Vi sinh 9.1](https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow) |
| core.js:17, text.js:66 | Nước hợp: lá mục | **Đúng** | Hiểu là nước nhiều chất hữu cơ | [Lá mục, ISME J](https://academic.oup.com/ismej/article/16/3/717/7474151), [Lá mục, sông Ave](https://pmc.ncbi.nlm.nih.gov/articles/PMC520852/) |
| text.js:12 | Màng sinh học: dính nhau trong chất nhầy; mảng bám răng là ví dụ | **Đúng** | Giữ nguyên | [Màng bám răng 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC9413593/) |

## 3. Tảo lục (*Chlamydomonas*)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:13 | Tên khoa học, sống trong ao, quang hợp | **Đúng** | Chi này có ở nước ngọt, đất và nhiều nơi khác. Riêng *C. reinhardtii* ngoài tự nhiên mới tìm thấy ở đất | [AlgaeBase Chlamydomonas](https://www.algaebase.org/search/genus/detail/?genus_id=43319), [eLife, C. reinhardtii ngoài tự nhiên](https://elifesciences.org/articles/39233) |
| text.js:14 | Hình dáng: một tế bào, hai roi, bơi như bơi ếch | **Đúng** | Giữ nguyên | [Bơi ếch](https://pmc.ncbi.nlm.nih.gov/articles/PMC3831503/), [AlgaeBase Chlamydomonas](https://www.algaebase.org/search/genus/detail/?genus_id=43319) |
| core.js:18 | Nước hợp: nắng | **Đúng** | Giữ nguyên | [AlgaeBase Chlamydomonas](https://www.algaebase.org/search/genus/detail/?genus_id=43319) |
| text.js:15 | Sinh sản: thường chia 4 hoặc 8 tế bào con trong vỏ mẹ | **Đúng** | Có thể 2 tới 16; chữ "thường" là đủ | [Chu kỳ tế bào Chlamydomonas](https://profiles.wustl.edu/en/publications/the-chlamydomonas-cell-cycle/), [Tế bào con thoát vỏ](https://pmc.ncbi.nlm.nih.gov/articles/PMC11638089/) |
| text.js:16 | 2 trong 5 quần thể thành dạng nhiều tế bào sau khoảng 750 thế hệ có trùng giày săn; công bố 2019 | **Đúng** | Bản tiếng Anh "hunting ciliate" cũng đúng. Loài săn là *Paramecium tetraurelia* | [Herron 2019](https://link.springer.com/article/10.1038/s41598-019-39558-8), [Herron 2019 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6382799/) |

## 4. Trùng giày (*Paramecium*)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:17 | Tên khoa học, sống trong ao, lọc ăn vi khuẩn | **Đúng** | Giữ nguyên | [Paramecium, tổng quan 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/), [OpenStax Sinh học 23.3](https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists) |
| text.js:18 | Hình dáng: một tế bào, hàng nghìn lông bơi, không bào co bóp bơm nước thừa | **Đúng** | *P. tetraurelia* có khoảng 4.000 lông | [Paramecium, tổng quan 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8964087/), [Không bào co bóp](https://pmc.ncbi.nlm.nih.gov/articles/PMC10002747/) |
| core.js:19 | Nước hợp: lá mục | **Đúng** | Hợp lý vì vi khuẩn, mồi của nó, nhiều ở nước giàu chất hữu cơ | [Paramecium, tổng quan 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/) |
| text.js:19 | Sinh sản: phân đôi theo chiều ngang | **Đúng** | Giữ nguyên | [McGraw-Hill, chương Protozoa](https://highered.mheducation.com/sites/0072320419/student_view0/chapter27/study_outline.html), [Kudo 1954](https://ia802607.us.archive.org/1/items/protozoology1954kudo/protozoology1954kudo.pdf) |
| text.js:20 | Rãnh miệng: lông bơi cuốn thức ăn vào | **Đúng** | Giữ nguyên | [OpenStax Sinh học 23.3](https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists), [OpenStax Vi sinh 5.1](https://openstax.org/books/microbiology/pages/5-1-unicellular-eukaryotic-parasites) |

## 5. Vi khuẩn lam (*Anabaena*)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:21 | Tên khoa học, sống trong ao, quang hợp thành chuỗi | **Đúng nhưng nên nói rõ hơn** | Giữ tên *Anabaena*. Ghi trong tài liệu: nhiều loài trôi nổi trong hồ nay xếp vào chi *Dolichospermum* | [Anabaena và Dolichospermum](https://link.springer.com/article/10.1007/s10750-015-2516-6), [Anabaena, Purdue](https://cyanosite.bio.purdue.edu/taxon79.html) |
| text.js:22 | Hình dáng / thông tin chính: oxy tích tụ trong khí quyển từ khoảng 2,4 tỷ năm trước nhờ vi khuẩn lam cổ | **Đúng** | Các nguồn ghi khoảng 2,4–2,1 tỷ năm | [Lyons 2014](https://doi.org/10.1038/nature13068), [Hiệp hội Vi sinh Hoa Kỳ](https://asm.org/articles/2022/february/the-great-oxidation-event-how-cyanobacteria-change) |
| core.js:20 | Nước hợp: nắng | **Đúng** | Giữ nguyên | [Anabaena, Purdue](https://cyanosite.bio.purdue.edu/taxon79.html), [Hiệp hội Vi sinh Hoa Kỳ](https://asm.org/articles/2022/february/the-great-oxidation-event-how-cyanobacteria-change) |
| text.js:23 | Sinh sản: chuỗi dài ra rồi đứt thành đoạn | **Đúng** | Giữ nguyên | [Anabaena, Purdue](https://cyanosite.bio.purdue.edu/taxon79.html) |
| text.js:24 | Tế bào dị hình lấy nitơ khi thiếu đạm; bèo hoa dâu có vi khuẩn lam bên trong, làm phân xanh cho lúa | **Đúng** | Vi khuẩn lam trong bèo nay thường được xếp gần *Nostoc*. Câu trong game không gọi tên nên vẫn đúng | [Dị hình khi thiếu đạm](https://pmc.ncbi.nlm.nih.gov/articles/PMC7696877/), [Azolla và lúa](https://pmc.ncbi.nlm.nih.gov/articles/PMC4522727/), [Vi khuẩn lam trong Azolla](https://pmc.ncbi.nlm.nih.gov/articles/PMC8461463/) |

## 6. Thể thực khuẩn T4 (virus)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:25 | "Virus T4" ở chỗ tên khoa học | **Đúng nhưng nên nói rõ hơn** | "Phage T4 (*Escherichia* phage T4)". Vật chủ của T4 là *E. coli*, vi khuẩn đường ruột, không phải vi khuẩn điển hình của ao. Ao có rất nhiều phage loại khác | [NCBI, phage T4](https://www.ncbi.nlm.nih.gov/datasets/taxonomy/2681598/), [ICTV 2022](https://link.springer.com/article/10.1007/s00705-022-05694-2), [Virus trong sông suối](https://pmc.ncbi.nlm.nih.gov/articles/PMC5055098/) |
| text.js:26 | Hình dáng / thông tin chính: là virus, không phải tế bào, chỉ nhân lên trong vi khuẩn | **Đúng** | Giữ nguyên | [CDC, virus không phải tế bào](https://wwwnc.cdc.gov/eid/article/10/1/03-0279), [Lịch sử phage 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221746/) |
| game.js:360, core.js:21 | Nước hợp: lá mục, như một sinh vật có sở thích | **Sai** | Thẻ virus đổi dòng này thành "Cần có: vi khuẩn làm vật chủ". Virus không ăn, không tự sống trong nước | [CDC, virus không phải tế bào](https://wwwnc.cdc.gov/eid/article/10/1/03-0279), [Phage khuếch tán](https://pmc.ncbi.nlm.nih.gov/articles/PMC10135360/) |
| text.js:27 | Sinh sản: nhân lên trong vi khuẩn rồi vi khuẩn vỡ ra | **Đúng nhưng nên nói rõ hơn** | Đúng với T4. Đổi nhãn "Sinh sản" thành "Nhân lên" cho virus. Có phage không làm vỡ vi khuẩn, ví dụ phage sợi | [Phage sợi không làm vỡ](https://pmc.ncbi.nlm.nih.gov/articles/PMC8440029/), [Lịch sử phage 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221746/) |
| text.js:28 | Sợi đuôi T4 nhận ra bề mặt vi khuẩn chủ; mỗi loại thường chỉ lây một số chủng | **Đúng** | Giữ nguyên | [Sợi đuôi T4 (2016)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221442/), [Sợi đuôi T4 (2021)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8315975/) |
| life.js:120–121, 139–155 | Phage trên màn hình quay đầu và tăng tốc đuổi theo vi khuẩn | **Sai** | Cho phage trôi lắc ngẫu nhiên, chỉ bám khi tình cờ chạm vi khuẩn. Phage không tự bơi và không biết hướng tới vật chủ | [Phage khuếch tán](https://pmc.ncbi.nlm.nih.gov/articles/PMC10135360/), [Phage và vi khuẩn biển](https://pmc.ncbi.nlm.nih.gov/articles/PMC7661435/) |

## 7. Trùng roi xanh (*Euglena*)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:29 | Tên khoa học, sống trong ao, vừa quang hợp vừa hút chất hữu cơ | **Đúng** | Giữ nguyên | [Euglena trong ao](https://www.landcareresearch.co.nz/tools-and-resources/identification/freshwater-algae/identifications-guide/unicellular/euglena-euglenidae), [Euglena, PLOS ONE 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5896972/) |
| text.js:30 | Hình dáng / thông tin chính: quang hợp khi sáng, nhiều loài sống bằng chất hữu cơ khi tối | **Đúng** | Nguồn đo trực tiếp là *E. gracilis* | [Euglena, PLOS ONE 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5896972/) |
| core.js:22 | Nước hợp: nắng | **Đúng** | Giữ nguyên | [Euglena, PLOS ONE 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5896972/) |
| text.js:31 | Sinh sản: phân đôi theo chiều dọc | **Đúng** | Giữ nguyên | [Kudo 1954](https://ia802607.us.archive.org/1/items/protozoology1954kudo/protozoology1954kudo.pdf), [McGraw-Hill, chương Protozoa](https://highered.mheducation.com/sites/0072320419/student_view0/chapter27/study_outline.html) |
| text.js:32 | Điểm mắt đỏ che sáng cho phần cảm nhận ở gốc roi, nhờ vậy tìm hướng sáng | **Đúng** | Giữ nguyên | [Điểm mắt 2020](https://pubmed.ncbi.nlm.nih.gov/31630463/), [Cảm nhận sáng (PAC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC300708/) |

## 8. Amip (*Amoeba proteus*)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:33 | Tên khoa học, bọc lấy trùng giày | **Đúng** | Có thí nghiệm riêng về *A. proteus* ăn *Paramecium aurelia* | [Salt 1968](https://scilit.com/publications/0d269c4b16a9bfa13cb3564463db3b12), [Mast 1935](https://www.journals.uchicago.edu/doi/10.1086/physzool.8.3.30151248) |
| text.js:34 | Hình dáng / thông tin chính: bọc mồi, tiêu hoá trong tế bào; ăn vi khuẩn, trùng roi nhỏ, trùng giày | **Đúng** | Giữ nguyên | [Salt 1968](https://scilit.com/publications/0d269c4b16a9bfa13cb3564463db3b12), [Mast 1935](https://www.journals.uchicago.edu/doi/10.1086/physzool.8.3.30151248), [OpenStax Sinh học 23.3](https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists) |
| core.js:23, text.js:67 | Nước hợp: nhiều oxy | **Chưa đủ nguồn** | Nhiều loài amip lại chuộng nước ít oxy; chưa thấy số đo cho *A. proteus*. Có thể đổi nhãn nhóm thành "Nhiều mồi" | [Amip và oxy thấp](https://doi.org/10.4467/16890027AP.11.004.0004) |
| text.js:35 | Sinh sản: nhân chia trước, rồi tế bào thắt làm hai | **Đúng** | Giữ nguyên | [Amoeba phân đôi (1993)](https://pubmed.ncbi.nlm.nih.gov/8339069/), [OpenStax Sinh học 23.3](https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists) |
| text.js:36 | Chân giả: không có hình cố định, dồn chất tế bào để bò và bắt mồi | **Đúng** | Giữ nguyên | [OpenStax Sinh học 23.3](https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists) |

## 9. Luân trùng (Rotifera)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:37 | Tên khoa học, hút tảo lục | **Đúng** | *Brachionus* đã được nuôi bằng *Chlamydomonas*; tảo này là thức ăn kém, không phải món chính | [Rothhaupt 1990](https://www.nies.go.jp/chiiki1/protoz/refere/id1999/1530.htm), [ADW Rotifera](https://animaldiversity.org/accounts/Rotifera/) |
| text.js:38 | Hình dáng / thông tin chính: động vật nhiều tế bào, phần lớn dưới nửa milimét, có trùng đơn bào to hơn | **Đúng** | Phần lớn dài 0,2–0,5 mm; *Stentor* là một tế bào dài khoảng 1 mm | [UCMP Rotifera](https://ucmp.berkeley.edu/phyla/rotifera/rotifera.html), [Stentor dài 1 mm](https://ui.adsabs.harvard.edu/abs/2017CBio...27..569S) |
| core.js:24, text.js:67 | Nước hợp: nhiều oxy | **Chưa đủ nguồn** | Chưa có nguồn ủng hộ. Ngược lại, *Brachionus calyciflorus* được mô tả là chịu được nước ít oxy | [Brachionus 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6147415/) |
| text.js:39 | Sinh sản: ở nhiều loài con cái đẻ trứng nở ra con cái, không cần con đực | **Đúng** | Giữ nguyên | [UCMP Rotifera](https://ucmp.berkeley.edu/phyla/rotifera/rotifera.html), [ADW Rotifera](https://animaldiversity.org/accounts/Rotifera/) |
| text.js:40 | Vành lông trông như bánh xe quay, thật ra không quay | **Đúng** | Giữ nguyên | [UCMP Rotifera](https://ucmp.berkeley.edu/phyla/rotifera/rotifera.html) |

## 10. *Didinium nasutum*

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:41 | Tên khoa học, săn trùng giày | **Đúng** | Giữ nguyên | [Mast 1909](https://zenodo.org/records/1426876/files/article.pdf), [Glase, ABLE](https://www.ableweb.org/biologylabs/wp-content/uploads/volumes/vol-13/2-glase.pdf) |
| text.js:42 | Hình dáng / thông tin chính: săn mồi to hơn mình; Gause nuôi chung hai loài, công bố 1934 | **Đúng** | Giữ nguyên | [Mast 1909](https://zenodo.org/records/1426876/files/article.pdf), [Gause 1934, bộ số liệu](https://search.r-project.org/CRAN/refmans/gauseR/html/gause_1934_science_f01.html) |
| core.js:25, text.js:67 | Nước hợp: nhiều oxy | **Chưa đủ nguồn** | Chưa tìm được nguồn | [Mast 1909](https://zenodo.org/records/1426876/files/article.pdf) |
| text.js:43 | Sinh sản: phân đôi theo chiều ngang | **Đúng** | Nguồn nói chung cho trùng lông bơi; chưa thấy câu riêng cho *Didinium* | [McGraw-Hill, chương Protozoa](https://highered.mheducation.com/sites/0072320419/student_view0/chapter27/study_outline.html), [Kudo 1954](https://ia802607.us.archive.org/1/items/protozoology1954kudo/protozoology1954kudo.pdf) |
| text.js:44 | Phóng sợi nhỏ giữ và làm tê liệt mồi; hết mồi có thể kết bào nang | **Đúng** | Khoảng một nửa số con kết bào nang khi hết mồi, nên chữ "có thể" là đúng | [Didinium, UCSD](https://fibroblast.crbs.ucsd.edu/images/40951), [Beers 1927](https://doi.org/10.1002/jmor.1050430208) |

## 11. Gấu nước (Tardigrada)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:45 | Sống trong ao, săn luân trùng | **Đúng nhưng nên nói rõ hơn** | *Milnesium* chủ yếu sống ở rêu ẩm, chỉ đôi khi gặp ở nước ngọt. Câu nên thêm: "Loài săn luân trùng này thường sống trong rêu ẩm" | [ADW Milnesium](https://animaldiversity.org/accounts/Milnesium_tardigradum), [Suzuki 2003](https://bioone.org/journals/zoological-science/volume-20/issue-1/zsj.20.49/Life-History-of-Milnesium-tardigradum-Doy%c3%a8re-Tardigrada-under-a-Rearing/10.2108/zsj.20.49.full) |
| text.js:46 | Hình dáng / thông tin chính: tám chân, thường dưới 1 mm; *Milnesium* săn luân trùng | **Đúng** | Có ví dụ đọc toàn văn: một loài ăn tảo sống chung đám rêu với *Milnesium* săn mồi. Vế "tế bào rêu" chưa có nguồn trực tiếp | [ADW Milnesium](https://animaldiversity.org/accounts/Milnesium_tardigradum), [Suzuki 2003](https://bioone.org/journals/zoological-science/volume-20/issue-1/zsj.20.49/Life-History-of-Milnesium-tardigradum-Doy%c3%a8re-Tardigrada-under-a-Rearing/10.2108/zsj.20.49.full), [Gấu nước, tổng quan](https://pmc.ncbi.nlm.nih.gov/articles/PMC9168880/) |
| core.js:26, text.js:67 | Nước hợp: nhiều oxy | **Đúng** | Hai loài được thử không tỉnh lại sau 24 giờ thiếu oxy | [Gấu nước thiếu oxy 2023](https://doi.org/10.3389/fphys.2023.1249773) |
| text.js:47 | Sinh sản: đẻ trứng, một số loài đẻ trong lớp vỏ vừa lột | **Đúng** | Giữ nguyên | [Đẻ trứng trong vỏ lột 2024](https://link.springer.com/article/10.1007/s13127-024-00642-1) |
| text.js:48 | Ngủ khô: co lại, mất gần hết nước, gần như ngừng sống, có nước thì tỉnh | **Đúng** | Mất hơn 95% nước. Đây là trạng thái ngủ khô, không phải bào nang | [Gấu nước ngủ khô](https://pmc.ncbi.nlm.nih.gov/articles/PMC3961413/), [Bào nang gấu nước](https://link.springer.com/article/10.1007/s10152-014-0409-0) |

## 12. Lưới thức ăn và nơi sống

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| core.js:19 | Trùng giày ăn vi khuẩn | **Đúng** | Giữ nguyên | [Paramecium, tổng quan 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/) |
| core.js:23 | Amip ăn trùng giày | **Đúng** | Giữ nguyên | [Salt 1968](https://scilit.com/publications/0d269c4b16a9bfa13cb3564463db3b12) |
| core.js:24 | Luân trùng ăn tảo lục | **Đúng** | Giữ nguyên | [Rothhaupt 1990](https://www.nies.go.jp/chiiki1/protoz/refere/id1999/1530.htm) |
| core.js:25 | Didinium ăn trùng giày | **Đúng** | Giữ nguyên | [Mast 1909](https://zenodo.org/records/1426876/files/article.pdf) |
| core.js:26 | Gấu nước ăn luân trùng | **Đúng** | Đúng với *Milnesium*, không phải mọi loài gấu nước | [Suzuki 2003](https://bioone.org/journals/zoological-science/volume-20/issue-1/zsj.20.49/Life-History-of-Milnesium-tardigradum-Doy%c3%a8re-Tardigrada-under-a-Rearing/10.2108/zsj.20.49.full) |
| core.js:21, game.js:123, 144 | Phage nằm trong lưới "ăn – bị ăn", tính là "thợ săn" | **Đúng nhưng nên nói rõ hơn** | Game đã dùng "lây vào" và "vật chủ". Nên sửa nốt câu ở game.js:144 cho phage: "Giữ 2 đàn vi khuẩn cho mỗi đàn phage" | [CDC, virus không phải tế bào](https://wwwnc.cdc.gov/eid/article/10/1/03-0279), [Phage khuếch tán](https://pmc.ncbi.nlm.nih.gov/articles/PMC10135360/) |
| game.js:123 | Thợ săn ăn no trả dưỡng chất lại cho nước | **Đúng** | Con số +50% là luật chơi. Với phage, dưỡng chất ra nước khi vi khuẩn vỡ, không phải vì "ăn no" | [Bloem 1988](https://pubmed.ncbi.nlm.nih.gov/16347801/), [Virus trong sông suối](https://pmc.ncbi.nlm.nih.gov/articles/PMC5055098/) |
| text.js:59 | Ruộng lúa hợp vi khuẩn lam | **Đúng** | Giữ nguyên | [Vi khuẩn lam ruộng lúa](https://link.springer.com/article/10.1007/s11273-006-9018-2) |
| text.js:60 | Vũng mưa hợp trùng roi xanh và tảo lục | **Đúng** | Giữ nguyên | [Euglena trong ao](https://www.landcareresearch.co.nz/tools-and-resources/identification/freshwater-algae/identifications-guide/unicellular/euglena-euglenidae), [AlgaeBase Chlamydomonas](https://www.algaebase.org/search/genus/detail/?genus_id=43319) |
| text.js:61 | Rêu ẩm hợp gấu nước và luân trùng | **Đúng** | Giữ nguyên | [ADW Milnesium](https://animaldiversity.org/accounts/Milnesium_tardigradum) |
| text.js:62 | Hồ lớn hợp thể thực khuẩn, vi khuẩn, trùng giày hơn nơi khác | **Chưa đủ nguồn** | Yếu tố có số liệu là độ giàu dinh dưỡng, không phải độ lớn của hồ. *P. caudatum* sống cả ở ao lẫn hồ | [Virus trong hồ, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9966266/), [P. caudatum sống ở đâu](https://pmc.ncbi.nlm.nih.gov/articles/PMC1560244/) |

## 13. Bào nang

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| game.js:279, core.js:5 | "Nhiều vi sinh vật kết bào nang để chờ nơi sống mới", và cả giọt nước cho ra bào nang chung | **Đúng nhưng nên nói rõ hơn** | "Một số sinh vật tí hon, như Didinium và trùng roi xanh, kết bào nang khi gặp điều kiện xấu. Trong game, bào nang là điểm chung của cả giọt." Xem bảng "Loài nào thật sự tạo bào nang" | [Beers 1927](https://doi.org/10.1002/jmor.1050430208), [Bào nang Euglena](https://www.limnology-journal.org/10.1051/limn/2000010), [Johri 2017](https://academic.oup.com/mbe/article/34/5/1194/2992914) |

### Loài nào thật sự tạo bào nang

| Trong game | Có bào nang không | Nguồn |
| --- | --- | --- |
| Didinium | **Có.** Thường khi hết mồi | [Beers 1927](https://doi.org/10.1002/jmor.1050430208) |
| Trùng roi xanh | **Có**, đã mô tả ở *E. agilis* và *E. anabaena* | [Bào nang Euglena](https://www.limnology-journal.org/10.1051/limn/2000010) |
| Vi khuẩn | **Một số.** *Azotobacter* có bào nang. *E. coli* không nằm trong nguồn này | [Bào nang Azotobacter](https://pmc.ncbi.nlm.nih.gov/articles/PMC277776/) |
| Gấu nước | **Một số loài** có bào nang thật, khác với trạng thái ngủ khô | [Bào nang gấu nước](https://link.springer.com/article/10.1007/s10152-014-0409-0) |
| Vi khuẩn lam | Không gọi là bào nang. *Anabaena* có **bào tử nghỉ** (akinete) | [Akinete](https://karger.com/mip/article/31/3/296/824995/The-Formation-of-Spore-Like-Akinetes-A-Survival) |
| Luân trùng | Không gọi là bào nang. Nhiều loài có **trứng nghỉ** | [Trứng nghỉ luân trùng](https://link.springer.com/article/10.1007/s10750-016-2937-x) |
| Tảo lục | Chưa đủ nguồn trong đợt này. Chi này có hợp tử nghỉ trong đất | [Chi Chlamydomonas](https://pmc.ncbi.nlm.nih.gov/articles/PMC4396658/) |
| Trùng giày | **Không**, theo các nguồn hiện có | [Paramecium 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9143557/), [Johri 2017](https://academic.oup.com/mbe/article/34/5/1194/2992914), [Bào nang trùng lông 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8891572/) |
| Amip *A. proteus* | **Chưa thống nhất.** Chỉ có báo cáo cũ | [Vòng đời A. proteus 1927](https://www.journals.uchicago.edu/doi/pdf/10.2307/1536903), [Encyclopedia Monaco, A. proteus](https://www.monaconatureencyclopedia.com/amoeba-proteus/?lang=en) |
| Thể thực khuẩn | **Không.** Virus không phải tế bào | [CDC, virus không phải tế bào](https://wwwnc.cdc.gov/eid/article/10/1/03-0279) |

## 14. Đột biến, chọn lọc và xác suất

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:51 | Đột biến ngẫu nhiên; *E. coli* khoảng 1 đột biến mỗi 1.000 lần sao chép bộ gen | **Đúng** | Giữ nguyên | [Lee 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3478608/), [BioNumbers 111339](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=111339), [UC Berkeley, đột biến](https://evolution.berkeley.edu/mutations-are-random) |
| text.js:52 | Chọn lọc tự nhiên không tạo ra đột biến | **Đúng** | Giữ nguyên | [UC Berkeley, chọn lọc](https://evolution.berkeley.edu/misconceptions-about-natural-selection-and-adaptation/but-its-not-random-either), [UC Berkeley, đột biến](https://evolution.berkeley.edu/mutations-are-random) |
| text.js:70 | Ngoài đời phần lớn đột biến trung tính hoặc có hại, có lợi rất hiếm | **Đúng** | Tỉ lệ "có lợi" còn tranh luận, xem mục "Cần tiến sĩ quyết" | [UC Berkeley, dùng đột biến](https://evolution.berkeley.edu/taking-advantage-of-mutation), [Eyre-Walker 2007](https://doi.org/10.1038/nrg2146) |
| game.js:165, doc 74:48 | Đột biến có lợi ở một loài "lan ra cả nhóm" loài khác | **Sai** | "Có lợi · Tảo lục: hợp môi trường, lan ra trong đàn. Trong game, cả nhóm cùng được ×1,15". Đột biến truyền cho con cháu của tế bào đó, không nhảy sang loài khác | [Fogle 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2600949/), [UC Berkeley, chọn lọc](https://evolution.berkeley.edu/misconceptions-about-natural-selection-and-adaptation/but-its-not-random-either) |
| game.js:166 | Trung tính: chỉ đổi màu, không hơn không kém | **Đúng** | Giữ nguyên | [UC Berkeley, dùng đột biến](https://evolution.berkeley.edu/taking-advantage-of-mutation) |
| game.js:167 | Bất lợi: không hợp nên không lan ra | **Đúng** | Giữ nguyên | [UC Berkeley, chọn lọc](https://evolution.berkeley.edu/misconceptions-about-natural-selection-and-adaptation/but-its-not-random-either) |
| game.js:346, core.js:205–208 | Đột biến chỉ xảy ra ở "loài hợp nước", mỗi loài phần bằng nhau | **Đúng nhưng nên nói rõ hơn** | Thêm: "Đây là luật của game. Ngoài đời, loài nào cũng có đột biến, dù nước hợp hay không; đàn càng đông càng nhiều đột biến" | [UC Berkeley, đột biến](https://evolution.berkeley.edu/mutations-are-random), [Fogle 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2600949/) |
| game.js:347 | Hai việc không ảnh hưởng nhau thì nhân xác suất | **Đúng** | Giữ nguyên | [ĐH Athabasca, xác suất](https://www.athabascau.ca/math-site/project/tutorials/probability_rules/independent.php), [ĐH Illinois, xác suất](https://discovery.cs.illinois.edu/learn/Prediction-and-Probability/Multi-event-Probability-Multiplication-Rule/) |
| core.js:41, 213–217 | Phép tính 1/X: có lợi 1/5, trung tính 1/2, có hại 3/10, nhân 1/số loài; ví dụ 1/5 × 1/3 = 1/15 | **Đúng** | Đã đọc công thức và tính lại: khớp tỉ lệ 20/50/30 của game | [ĐH Athabasca, xác suất](https://www.athabascau.ca/math-site/project/tutorials/probability_rules/independent.php) |
| core.js:201–202 | Càng nhiều tế bào, càng nhiều đột biến | **Đúng** | Giữ nguyên | [Fogle 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2600949/) |

## 15. Ba câu chung còn lại

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:53 | Dưỡng chất được trả lại nước khi sinh vật đơn bào ăn vi khuẩn; "đường đi này" gọi là vòng vi sinh vật | **Đúng nhưng nên nói rõ hơn** | "Vi khuẩn dùng chất hữu cơ hoà tan trong nước, sinh vật đơn bào ăn vi khuẩn, rồi con lớn hơn ăn chúng. Đường đi này gọi là vòng vi sinh vật. Nó cũng trả một phần dưỡng chất lại cho nước." | [Azam 1983](https://people.uncw.edu/borretts/courses/BIO602/Azam%20et%20al%201983%20Microbial%20Loop.pdf), [Bloem 1988](https://pubmed.ncbi.nlm.nih.gov/16347801/) |
| text.js:54 | Khoảng một phần mười năng lượng lên bậc kế tiếp | **Đúng** | Trung bình khoảng 10%, dao động nhiều giữa các nơi | [Pauly 1995](https://www.doi.org/10.1038/374255A0), [Eddy 2022](https://link.springer.com/10.1007/s10021-022-00776-3) |
| text.js:55 | Năm 2021 công bố làm sống lại luân trùng đóng băng ở Siberia khoảng 24.000 năm | **Đúng** | Giữ nguyên | [Shmakova 2021](https://doi.org/10.1016/j.cub.2021.04.077), [NSF](https://www.nsf.gov/news/arctic-rotifers-still-alive-after-24000-years) |

## 16. Chín mốc lịch sử khoa học (PR #284)

| Ở đâu | Câu trong game | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:111 | 1676, Leeuwenhoek viết thư về sinh vật tí hon trong nước mưa, nước giếng; in 1677 | **Đúng** | Thư đề ngày 9/10/1676 | [Lane 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124/), [UCMP Leeuwenhoek](https://ucmp.berkeley.edu/history/leeuwenhoek.html) |
| text.js:111 | "Lần đầu con người biết trong một giọt nước có cả một thế giới sống", gắn với năm 1676 | **Sai** | "Thư này tả cả những sinh vật nhỏ tới mức ngày nay được cho là vi khuẩn. Hai năm trước, ông đã thấy sinh vật tí hon trong nước hồ." | [Lane 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124/), [Thư 1674](https://lensonleeuwenhoek.net/node/7155) |
| text.js:112 | 1862, Pasteur: bình cổ cong, bụi mắc lại, nước dùng vẫn trong; vi sinh vật không tự sinh ra | **Đúng** | 1862 là năm công bố và nhận giải Alhumbert; thí nghiệm làm trước đó | [Institut Pasteur](https://www.pasteur.fr/en/institut-pasteur/history/middle-years-1862-1877), [ĐH Memorial, Pasteur](https://mun.ca/biology/scarr/4270_Pasteur_experiment.html) |
| text.js:113 | 1876, Koch: vòng đời vi khuẩn bệnh than và nguyên nhân bệnh | **Đúng** | Giữ nguyên | [Koch 1876 (RKI)](https://edoc.rki.de/bitstream/176904/5139/1/5-26.pdf), [CDC, Koch](https://wwwnc.cdc.gov/eid/article/20/9/et-2009_article) |
| text.js:114 | 1887, Winogradsky: *Beggiatoa* lấy năng lượng từ hydro sunfua; Botanische Zeitung | **Đúng** | Đã xác nhận tên tạp chí: Botanische Zeitung 45. Có nguồn ghi 1888 cho khái niệm này. Bản tiếng Anh nên đổi "minerals" thành "inorganic chemicals" | [Nathansohn, trích Winogradsky 1887](https://archive.org/download/biostor-181652/biostor-181652.pdf), [Họ Beggiatoaceae](https://doi.org/10.1007/978-3-642-38922-1_290), [PLOS Biology 2007](https://doi.org/10.1371/journal.pbio.0050230) |
| text.js:114, game.js:323 | Mốc *Beggiatoa* dùng hình vi khuẩn lam *Anabaena* | **Sai** | Đổi `id: 'cyano'` thành `id: 'bacteria'`. *Beggiatoa* không phải vi khuẩn lam và không quang hợp | [Beggiatoa 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC1951784/), [Họ Beggiatoaceae](https://doi.org/10.1007/978-3-642-38922-1_290) |
| text.js:115 | 1917, d’Herelle đặt tên bacteriophage; Twort thấy hiện tượng tương tự năm 1915; vi khuẩn cũng bị virus lây | **Đúng** | Giữ nguyên | [Lịch sử phage 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221746/), [Institut Pasteur, phage](https://www.pasteur.fr/fr/journal-recherche/actualites/centenaire-recherche-bacteriophages), [Tổng quan phage](https://pmc.ncbi.nlm.nih.gov/articles/PMC3109447/) |
| text.js:116 | 1934, Gause: số thợ săn và con mồi có thể cùng lên xuống theo nhịp | **Đúng nhưng nên nói rõ hơn** | "Nuôi chung thì Didinium ăn hết trùng giày rồi chết đói. Muốn số lượng lên xuống theo nhịp lâu hơn, ông phải thỉnh thoảng thả thêm cả hai loài." | [Glase, ABLE](https://www.ableweb.org/biologylabs/wp-content/uploads/volumes/vol-13/2-glase.pdf), [gauseR 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7713957/) |
| text.js:116 | Gause "đếm số lượng từng ngày" | **Chưa đủ nguồn** | Chưa xác nhận được nhịp đếm. Viết an toàn hơn: "rồi theo dõi số lượng theo thời gian" | [Gause 1934, toàn văn](https://archive.org/stream/struggleforexist00gauz/struggleforexist00gauz_djvu.txt) |
| text.js:117 | 1943, Luria và Delbrück: đột biến kháng phage có trước khi gặp phage | **Đúng** | Phage trong thí nghiệm là T1, hình trong game là T4. Không cần sửa chữ | [Luria–Delbrück 1943](https://doi.org/10.1093/genetics/28.6.491), [Greenspan 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11495157/), [Murray 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4788220/) |
| text.js:118 | 1967, Margulis (ký tên Lynn Sagan): ti thể và lục lạp từng là vi khuẩn sống tự do | **Đúng** | Trước bà đã có người nêu ý tương tự; chữ "lập luận" là đúng mực | [ASU, Sagan 1967](https://embryo.asu.edu/pages/origin-mitosing-cells-1967-lynn-sagan), [Lục lạp từ vi khuẩn lam](https://pmc.ncbi.nlm.nih.gov/articles/PMC8227023/) |
| text.js:118, game.js:323 | Mốc Margulis dùng hình trùng roi xanh | **Đúng nhưng nên nói rõ hơn** | Đổi `id: 'euglena'` thành `id: 'algae'`. Lục lạp của trùng roi xanh đến từ một tảo lục bị nuốt, không trực tiếp từ vi khuẩn | [Lục lạp Euglena](https://pmc.ncbi.nlm.nih.gov/articles/PMC3308993/), [Lục lạp từ vi khuẩn lam](https://pmc.ncbi.nlm.nih.gov/articles/PMC8227023/) |
| text.js:119 | 2019, Herron và cộng sự: 2 trong 5 quần thể, khoảng 750 thế hệ; bị săn có thể là một lý do sinh ra sinh vật nhiều tế bào | **Đúng** | Giữ nguyên | [Herron 2019](https://link.springer.com/article/10.1038/s41598-019-39558-8), [Herron 2019 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6382799/) |

## 17. Soát lại trên toàn văn, có trích nguyên văn

Ngày 22/12/2026. "Đã đọc toàn văn" ở đây nghĩa là đã mở được toàn văn, tìm và đọc các đoạn liên quan tới câu trong game, **không phải đọc từng chữ cả bài**. Mọi câu trích đã được máy so khớp với bài. Câu trích giữ tiếng Anh.

| Câu được soát lại | Kết luận sau khi đọc | Trích nguyên văn | |
| --- | --- | --- | --- |
| Sai 1, 2: virus, luân trùng, gấu nước không phải "loài vi sinh vật" | Giữ **Sai**. Phần luân trùng và gấu nước là động vật: có câu trích. Phần "virus không phải sinh vật" theo luật chủ dự án | "many species of microscopic animals, for example, rotifers or tardigrades" ([Milnesium 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8361735/)) | đã đọc toàn văn |
| Sai 3: "Nước hợp" của virus | Giữ **Sai**. Phage được d’Herelle mô tả là ký sinh bắt buộc trong tế bào | "an obligate intracellular parasite" ([Lịch sử phage 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221746/)) | đã đọc toàn văn |
| Sai 4: phage đuổi theo vi khuẩn | Giữ **Sai** | "the movement of a bacteriophage only depends on its diffusion coefficient" ([Phage và vi khuẩn biển](https://pmc.ncbi.nlm.nih.gov/articles/PMC7661435/))<br>"diffusion randomly can bring phage virions into contact with bacteria, though alternatively diffusion can, and will, move virions away from bacteria" ([Phage khuếch tán](https://pmc.ncbi.nlm.nih.gov/articles/PMC10135360/)) | đã đọc toàn văn |
| Sai 5: đột biến lan sang loài khác | Giữ **Sai**. Bài nói về các dòng cạnh tranh trong một quần thể vô tính, không có chuyện nhảy sang loài khác | "clonal interference causes some beneficial mutations to be outcompeted by more-fit mutations that occur in the same genetic background" ([Fogle 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2600949/)) | đã đọc toàn văn |
| Sai 6: năm 1676 là "lần đầu" | Giữ **Sai**. Lần nhắc đầu tiên nằm trong thư tháng 9/1674, về hồ Berkelse Mere. Bài in năm 1677 là mô tả *chi tiết* đầu tiên | "nor was it his first mention of little animals living in water" ([Lane 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124/))<br>"among these streaks there were besides very many little animalcules" ([Lane 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124/))<br>"gives the first detailed description of protists and bacteria living in a range of environments" ([Lane 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124/)) | đã đọc toàn văn |
| Sai 7: hình vi khuẩn lam cho *Beggiatoa* | Giữ **Sai**. Trước đây *Beggiatoa* từng bị coi là vi khuẩn lam không màu, nay đã xếp lại | "were regarded as colorless cyanobacteria (discussed in) before they were reclassified as Gammaproteobacteria based on 16S rRNA gene sequences" ([Beggiatoa 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC1951784/)) | đã đọc toàn văn |
| Winogradsky, *Beggiatoa*, 1887 | Giữ **Đúng**. Bài gốc in năm 1887; có bài ghi khái niệm này năm 1888 | "proposed the concept of chemolithotrophy from observations of sulfur globules in Beggiatoa filaments" ([Beggiatoa 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3911116/))<br>"Winogradsky S. 1887. Über Schwefelbakterien. Bot. Zeitung 45:489–610" ([Beggiatoa 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3911116/))<br>"In 1888 Winogradsky proposed the concept of chemolithotrophy" ([Beggiatoa 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC1951784/)) | đã đọc toàn văn |
| Bào nang của *Paramecium* | Giữ **không tạo bào nang**, nhưng một bài tổng quan khuyên thận trọng khi kết luận một loài không tạo được | "Since Paramecium cannot form cysts" ([Paramecium 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9143557/))<br>"Extreme caution needs to be taken in determining whether or not a species is capable of encysting and excysting" ([Bào nang trùng lông 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8891572/)) | đã đọc toàn văn |
| Gause 1934: lên xuống theo nhịp | Giữ **Nên nói rõ hơn**. Đổi câu sửa: bỏ "cứ ba ngày", vì chi tiết đó chỉ thấy trong trích đoạn | "Additional individuals of both species were added to the mixture periodically to prevent local extinction" ([gauseR 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7713957/)) | đã đọc toàn văn |
| Chưa đủ nguồn: Gause "đếm từng ngày" | Giữ **Chưa đủ nguồn**. Bài chỉ nói thí nghiệm kéo dài 17 ngày, không nói nhịp đếm | "grown in mixture over 17 days" ([gauseR 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7713957/)) | đã đọc toàn văn |
| Chưa đủ nguồn: luân trùng hợp nhiều oxy | Giữ **Chưa đủ nguồn**, nghiêng về không đúng | "tolerates low oxygen" ([Brachionus 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6147415/)) | đã đọc toàn văn |
| Chưa đủ nguồn: hồ lớn có nhiều virus, vi khuẩn hơn | Giữ **Chưa đủ nguồn**. Khác biệt đo được là do nước giàu dinh dưỡng | "microbial abundances (viruses and bacteria) were 3-fold higher in eutrophic compared with non-eutrophic lakes" ([Virus trong hồ, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9966266/)) | đã đọc toàn văn |
| Chưa đủ nguồn: amip và Didinium hợp nhiều oxy | Giữ **Chưa đủ nguồn**. Không tìm được bài toàn văn nào về nhu cầu oxy của hai loài này | — | chưa đọc được toàn văn |
| Gấu nước cần oxy | Giữ **Đúng** | "almost complete failure to recover after 24 h in hypoxia" ([Gấu nước 2023](https://pubmed.ncbi.nlm.nih.gov/37731547/)) | đã đọc toàn văn |
| Tảo thành nhiều tế bào, 2019 | Giữ **Đúng** | "Two of five experimental populations evolved multicellular structures not observed in unselected control populations within ~750 asexual generations" ([Herron 2019 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6382799/)) | đã đọc toàn văn |
| *Milnesium* săn luân trùng; đẻ trứng trong vỏ lột | Giữ **Đúng**. Bài về *Milnesium inceptum* | "is an obligatory predatory species that feeds on rotifers, nematodes and other tardigrades, and lays smooth eggs in old exuviae" ([Gấu nước, tổng quan](https://pmc.ncbi.nlm.nih.gov/articles/PMC9168880/)) | đã đọc toàn văn |

## 18. Kích thước thật, cho kính hiển vi ba nấc

1 µm bằng một phần nghìn milimét. Dùng để chọn nấc phóng, không phải để vẽ đúng từng số: mỗi nhóm có nhiều loài và mỗi con mỗi khác.

| Trong game | Chiều dài | Loài được đo | Mức đọc | Nguồn |
| --- | --- | --- | --- | --- |
| Thể thực khuẩn T4 | khoảng 0,2 µm (đầu 0,115 µm và đuôi 0,09 µm, chưa kể sợi đuôi) | Phage T4 | toàn văn | [T4, cấu trúc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4275845/) |
| Vi khuẩn | khoảng 3 µm (3,1 ± 0,8); rộng 0,9 µm | *Pseudomonas fluorescens* | toàn văn | [Dữ liệu sinh vật bơi (BOSO)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8191957/) |
| Vi khuẩn lam | mỗi tế bào dài 3,9–5,6 µm, rộng 3,4–4,6 µm; cả chuỗi dài hơn nhiều, tuỳ số tế bào | *Anabaena cylindrica* | trích đoạn | [A. cylindrica 2018](https://publication.plazi.org/GgServer/html/6B6487B21806261AEB9A552CD1A9AEC3) |
| Tảo lục | 7–13 µm | *C. reinhardtii* | toàn văn | [Dữ liệu sinh vật bơi (BOSO)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8191957/) |
| Trùng roi xanh | 45–50 µm, chưa kể roi | *E. gracilis* | toàn văn | [Dữ liệu sinh vật bơi (BOSO)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8191957/) |
| Didinium | 80–200 µm, trung bình 126 µm | *D. nasutum* | toàn văn | [Dữ liệu sinh vật bơi (BOSO)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8191957/) |
| Trùng giày | 140–311 µm, trung bình 242 µm | *P. caudatum* | toàn văn | [Dữ liệu sinh vật bơi (BOSO)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8191957/) |
| Luân trùng | 350–400 µm khi duỗi thẳng | *Philodina roseola* | trích đoạn | [Philodina, NIES](https://www.nies.go.jp/chiiki1/protoz/refere/id3999/3061.htm) |
| Amip | khoảng 500 µm khi đang bò; trang chuyên về amip ghi 220–760 µm | *A. proteus* | toàn văn; khoảng 220–760 là trích đoạn | [Amip, kích thước](https://pmc.ncbi.nlm.nih.gov/articles/PMC3522064/), [Arcella.nl](https://arcella.nl/amoeba-proteus/) |
| Gấu nước, loài game vừa chọn | khoảng 125 µm khi mới nở, 240 µm khi trưởng thành | *Hypsibius exemplaris* | toàn văn | [Hypsibius 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10924213/) |
| Gấu nước, loài săn mồi | 400–734 µm | *Milnesium berladnicorum* | toàn văn | [Milnesium berladnicorum](https://pmc.ncbi.nlm.nih.gov/articles/PMC4137295/) |

**Gợi ý chia ba nấc:**

1. **Nấc thấp:** gấu nước, amip, luân trùng, trùng giày, Didinium (khoảng 80–730 µm).
2. **Nấc giữa:** trùng roi xanh, tảo lục, chuỗi vi khuẩn lam (khoảng 3–50 µm).
3. **Nấc cao:** vi khuẩn (khoảng 3 µm).

**Virus cần lưu ý:** phage T4 dài khoảng 0,2 µm, nhỏ hơn vi khuẩn hơn mười lần và ở ngưỡng kính hiển vi ánh sáng thường không thấy rõ hình. Nếu nấc cao vẫn vẽ phage có đầu và sợi đuôi, nên ghi "hình này chỉ thấy bằng kính hiển vi điện tử". Kính hiển vi ánh sáng thường chỉ phân biệt được tới khoảng 0,2 µm: "The resolution limit of light microscopy of approximately 200 nm" ([bài trên PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC7126980/), đã đọc toàn văn).

## 19. Phần mới của PR #284 (commit `17e2b72`)

Phiên sửa game đã sửa bảy câu Sai, và đổi thêm tên loài cùng lưới thức ăn. Bảng này chỉ xét phần mới, số dòng theo commit `17e2b72`, không cộng vào 93 câu ở trên. Trừ chỗ ghi "toàn văn", các nguồn ở đây mới đọc qua trích đoạn.

| Ở đâu | Câu mới | Kết luận | Câu nên sửa hoặc ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| text.js:116 | Gause "cứ ba ngày lại thả thêm mỗi loài một con" | **Chưa đủ nguồn** | "Nuôi chung thì Didinium ăn hết trùng giày rồi chết đói. Muốn số lượng lên xuống theo nhịp lâu hơn, ông phải thỉnh thoảng thả thêm cả hai loài." Bài đọc toàn văn chỉ nói "định kỳ" | [gauseR 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7713957/), [Glase, ABLE](https://www.ableweb.org/biologylabs/wp-content/uploads/volumes/vol-13/2-glase.pdf) |
| text.js:115 | d’Herelle "mô tả một loại virus ăn vi khuẩn" | **Sai** | "Mô tả một thứ vô hình làm tan vi khuẩn". Virus không ăn; năm 1917 ông gọi nó là vi sinh vật vô hình, ký sinh trong vi khuẩn (toàn văn) | [Lịch sử phage 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221746/), [Institut Pasteur, phage](https://www.pasteur.fr/fr/journal-recherche/actualites/centenaire-recherche-bacteriophages) |
| text.js:9–10 | *Pseudomonas fluorescens* phổ biến trong đất và nước | **Đúng** | Tạo màng sinh học được. Chưa có nguồn riêng về phân huỷ lá mục hay bị *P. caudatum* ăn; một số chủng tiết chất chống trùng đơn bào | [P. fluorescens 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4187640/) |
| text.js:21 | *Anabaena cylindrica*, nước ngọt, có tế bào dị hình | **Đúng** | Giữ nguyên | [Anabaena, tổng quan](https://pmc.ncbi.nlm.nih.gov/articles/PMC13784190/) |
| text.js:29 | *Euglena gracilis* | **Đúng** | Giữ nguyên | [Euglena, PLOS ONE 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5896972/) |
| text.js:37, core.js | *Philodina roseola* ăn tảo lục | **Đúng** | Đã đo được nó lọc ăn một loài tảo lục; chưa có nguồn riêng cho *Chlamydomonas* | [Philodina ăn tảo 2016](https://revistas.unal.edu.co/index.php/actabiol/article/view/47837), [Philodina, NIES](https://www.nies.go.jp/chiiki1/protoz/refere/id3999/3061.htm) |
| text.js:45–46, core.js | *Hypsibius exemplaris* sống ở nước ngọt, ăn tảo | **Đúng** | Giữ nguyên | [Hypsibius 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10924213/), [Hypsibius, tổng quan 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6770827/) |
| text.js:61, core.js (nơi sống moss) | Rêu ẩm giúp gấu nước nhiều nhất | **Đúng nhưng nên nói rõ hơn** | Loài mới là loài nước ngọt, không phải loài điển hình của rêu. Có thể ghi: "Nhiều loài gấu nước sống trong rêu ẩm" | [Hypsibius 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10924213/), [ADW Milnesium](https://animaldiversity.org/accounts/Milnesium_tardigradum) |
| text.js:48 | Đặc điểm "Ngủ khô" trên thẻ *Hypsibius exemplaris* | **Đúng nhưng nên nói rõ hơn** | Câu nói về "nhiều loài" nên vẫn đúng, nhưng loài trên thẻ ngủ khô kém. Thêm: "Hypsibius exemplaris chỉ làm được khi khô thật chậm". Toàn văn: "Hys. exemplaris appears not to be a good model species for anhydrobiosis research" | [Hypsibius ngủ khô 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8932574/), [Hypsibius, tổng quan 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6770827/) |
| text.js:25, 28 | Thẻ ghi "lớp *Caudoviricetes*", đặc điểm nói về T4 | **Đúng nhưng nên nói rõ hơn** | Đúng từng câu, nhưng T4 lây *E. coli*, không lây *P. fluorescens* trên thẻ vi khuẩn. Có thể thêm: "Ví dụ T4, phage lây *E. coli*" | [NCBI, phage T4](https://www.ncbi.nlm.nih.gov/datasets/taxonomy/2681598/), [ICTV 2022](https://link.springer.com/article/10.1007/s00705-022-05694-2) |

## 20. Sinh sản hữu tính, Mendel và xác suất lai

Chuẩn bị cho phần lai giống, chưa có trong game. Không cộng vào 93 câu.

### Nhóm nào có sinh sản hữu tính

| Trong game | Có không | Mức đọc | Nguồn |
| --- | --- | --- | --- |
| Trùng giày | **Có quá trình hữu tính: tiếp hợp.** Hai tế bào khác kiểu bắt cặp ghép vào nhau rồi trao đổi nhân. Tiếp hợp không tạo thêm con; số con tăng nhờ phân đôi. "mating type cells will fuse over part of their surface and exchange haploid nuclei" | toàn văn | [Paramecium 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/) |
| Didinium | **Có tiếp hợp** | toàn văn | [Dileptus, tiếp hợp](https://pmc.ncbi.nlm.nih.gov/articles/PMC2917757/) |
| Tảo lục *Chlamydomonas* | **Có.** Hai kiểu bắt cặp cộng và trừ hợp lại thành hợp tử, rồi "the spores undergo meiosis and germinate to yield four haploid progeny" | toàn văn | [Genomics of Volvocine Algae](https://pmc.ncbi.nlm.nih.gov/articles/PMC4396658/) |
| *Volvox* (chưa có trong game) | **Có**, với tinh trùng nhỏ và trứng lớn. Khi hợp tử nảy mầm, "only one of the four meiotic products survives" | toàn văn | [Genomics of Volvocine Algae](https://pmc.ncbi.nlm.nih.gov/articles/PMC4396658/) |
| Trùng roi xanh *Euglena gracilis* | **Chưa từng quan sát thấy** | trích đoạn | [Euglena 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10455851/), [Euglena, tổng quan 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9605500/) |
| Amip *A. proteus* | **Chưa thống nhất.** Có gen liên quan, nhưng chưa ai thấy đủ các bước giảm phân | trích đoạn | [Amoebozoa 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6263441/), [Bàn lại về giới tính amip](https://pmc.ncbi.nlm.nih.gov/articles/PMC3107639/) |
| Luân trùng *Philodina roseola* | **Không.** Thuộc nhóm bdelloid, chỉ có con cái, đẻ con không cần con đực | trích đoạn | [Luân trùng bdelloid](https://pmc.ncbi.nlm.nih.gov/articles/PMC1963474/) |
| Gấu nước *Hypsibius exemplaris* | **Không.** Đơn tính sinh; vẫn có một dạng giảm phân đã biến đổi | trích đoạn | [Hypsibius giảm phân](https://pmc.ncbi.nlm.nih.gov/articles/PMC13320866/) |
| Vi khuẩn, vi khuẩn lam | **Không.** Vi khuẩn có chuyển gen ngang giữa các tế bào, đó không phải sinh sản. Chưa tra nguồn riêng cho *Anabaena* | trích đoạn | [OpenStax 11.6](https://openstax.org/books/microbiology/pages/11-6-how-asexual-prokaryotes-achieve-genetic-diversity) |
| Thể thực khuẩn | Không áp dụng, vì là virus | — | [OpenStax 11.6](https://openstax.org/books/microbiology/pages/11-6-how-asexual-prokaryotes-achieve-genetic-diversity) |

**Nếu game có lai giống:** chỉ nên lai *trong cùng một loài* và chỉ ở tảo lục hoặc trùng giày. Không lai trùng roi xanh, luân trùng *Philodina*, *Hypsibius* hay vi khuẩn.

### Mốc Mendel

**Đúng nếu viết:** "1866, Gregor Mendel công bố *Versuche über Pflanzen-Hybriden* (Thí nghiệm lai ở thực vật) trên tạp chí *Verhandlungen des naturforschenden Vereines in Brünn*, tập 4." Ông trình bày năm 1865, in năm 1866: "to the Proceedings of the Natural History Society of Brno in 1865, to be published in 1866". Tên bài, tạp chí và năm: toàn văn. Số tập: trích đoạn. Nguồn: [Mendel, tiểu sử](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707027/), [Mendel 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5161265/).

Mendel lai đậu Hà Lan, không lai vi sinh vật. Không nên gắn mốc này với hình một nhóm nào theo kiểu "Mendel đã lai loài này".

### Câu về xác suất

| Câu | Kết luận | Câu nên dùng | Nguồn |
| --- | --- | --- | --- |
| "Con lai nhận ngẫu nhiên một nửa vật chất di truyền từ mỗi bên" | **Đúng nhưng nên nói rõ hơn** | "Với mỗi gen, con nhận ngẫu nhiên một trong hai bản của mẹ và một trong hai bản của bố" | [OpenStax 8.2](https://openstax.org/books/concepts-biology/pages/8-2-laws-of-inheritance) |
| "Hai tính trạng độc lập, mang cả hai tính trạng trội là 9/16 ở F2" | **Đúng** | Cần đủ điều kiện: bố mẹ đều dị hợp hai gen (AaBb × AaBb), trội hoàn toàn, hai gen phân li độc lập. 3/4 × 3/4 = 9/16 | [OpenStax 12.3](https://openstax.org/books/biology-2e/pages/12-3-laws-of-inheritance) |
| "Dị hợp × đồng hợp thì 1/4" | **Sai** nếu viết như vậy | "Dị hợp × đồng hợp **lặn** (AaBb × aabb): 1/2 × 1/2 = 1/4". Nếu bên kia đồng hợp trội (AABB) thì mọi con đều mang cả hai tính trạng trội | [Phép lai phân tích hai tính trạng](https://opengenetics.pressbooks.tru.ca/?p=395), [OpenStax 8.2](https://openstax.org/books/concepts-biology/pages/8-2-laws-of-inheritance) |

Ba kết quả 9/16, 1/4 và 1 đã được kiểm bằng cách đếm hết mọi tổ hợp giao tử.

**Không dùng 9/16 cho tảo lục.** Tế bào *Chlamydomonas* sống bình thường chỉ có **một** bản của mỗi gen, nên không có trội hay lặn. Lai AB × ab với hai gen độc lập thì mỗi con có 1/4 khả năng mang cả A và B (suy ra từ hai lần chọn 1/2). Con số 9/16 cần sinh vật có hai bản mỗi gen, như đậu Hà Lan.

**Trùng giày: tính theo từng cặp.** Sau tiếp hợp, hai tế bào bạn "are always genetically identical, whatever the genotypes of the parental cells" (trích đoạn, [Paramecium, ASM 2015](https://journals.asm.org/doi/10.1128/microbiolspec.mdna3-0035-2014)). Lý do, theo toàn văn [Paramecium 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/): mỗi bên nhân đôi một nhân đơn bội, cho đi một và giữ lại một. Vì vậy khi ghép Aa × Aa, **mỗi cặp** có khả năng 1/4 AA, 1/2 Aa, 1/4 aa, và cả hai con trong cặp giống nhau. Không vẽ một cặp cho ra bốn con khác nhau.

### Bốn câu dùng được cho màn ghép

| Ý | Câu nên dùng | Nguồn |
| --- | --- | --- |
| Tiếp hợp | "Hai con trùng giày cùng loài, khác kiểu bắt cặp, áp vào nhau. Mỗi con trao cho con kia một nhân mang một nửa bộ gen. Số con chưa tăng; sau đó chúng mới phân đôi." | [Paramecium 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/) |
| Ghép tảo lục | "Ghép tảo Ab với tảo aB. Mỗi tế bào con có 1/4 khả năng mang cả A và B." Đúng khi hai gen phân li độc lập | [Genomics of Volvocine Algae](https://pmc.ncbi.nlm.nih.gov/articles/PMC4396658/), [Giảm phân, ĐH Berkeley](https://mcb.berkeley.edu/courses/mcb142/lecture%20topics/Amacher/LECTURE_6_TETRADS_F08.pdf) |
| Vi khuẩn | "Vi khuẩn cũng có thể truyền gen cho nhau, nhưng đó không phải sinh sản: không có con mới ra đời." | [OpenStax 11.6](https://openstax.org/books/microbiology/pages/11-6-how-asexual-prokaryotes-achieve-genetic-diversity) |
| Chọn giống | "Bạn chọn con nào được ghép: đó là chọn lọc nhân tạo. Ngoài tự nhiên không có ai chọn. Chọn lọc không tạo ra gen mới, và đời sau không phải lúc nào cũng tốt hơn." | [Chọn lọc nhân tạo, UC Berkeley](https://evolution.berkeley.edu/lines-of-evidence/artificial-selection), [Giới hạn của chọn giống, FAO](https://www.fao.org/4/X6526E/X6526E22.htm) |

## 21. Bàn thí nghiệm

Chuẩn bị cho phần chưa có trong game. Không cộng vào 93 câu.

### Tủ ấm

Các số dưới đây tới từ những thí nghiệm khác nhau, nên chỉ dùng để so gần đúng. "Quá nóng" ở mỗi dòng nghĩa khác nhau: ngừng lớn, ngừng chia hay chết.

| Loài | Khoảng hợp | Quá nóng | Mức đọc | Nguồn |
| --- | --- | --- | --- | --- |
| *Pseudomonas fluorescens* | 25–30 °C, chủng ngoài môi trường | Không mọc ở 37 °C, chủng ngoài môi trường | trích đoạn | [P. fluorescens 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4187640/), [P. fluorescens MFN1032](https://pmc.ncbi.nlm.nih.gov/articles/PMC2871272/) |
| *Chlamydomonas reinhardtii* | khoảng 25–28 °C; các nguồn ghi khác nhau, 20–32 | Báo động sốc nhiệt từ 36 °C; ngừng chia ở 39 °C | trích đoạn | [Chlamydomonas và nhiệt](https://pmc.ncbi.nlm.nih.gov/articles/PMC13457920/), [Chlamydomonas, sốc nhiệt](https://pmc.ncbi.nlm.nih.gov/articles/PMC4224343/), [Chlamydomonas ngừng chia](https://pmc.ncbi.nlm.nih.gov/articles/PMC6829867/) |
| *Paramecium caudatum* | lớn nhanh nhất ở 28–31 °C | Ngừng lớn ở 32–37 °C, tuỳ dòng | toàn văn | [P. caudatum, 18 dòng](https://pmc.ncbi.nlm.nih.gov/articles/PMC3302864/) |
| *Anabaena cylindrica* | **Chưa có** số đo cho loài này. *Anabaena* nói chung nuôi tốt ở khoảng 23–35 °C | Chết trên 42 °C (chủng B629) | trích đoạn | [Golden Lab, UCSD](https://goldenlab.biology.ucsd.edu/wp-content/uploads/2021/03/Golden-Lab-Cyano-Growth-Information-Anabaena.pdf), [A. cylindrica B629, 1979](https://www.sciencedirect.com/science/article/pii/0014579379813095) |
| *Euglena gracilis* | 29–32 °C | 35 °C: tạo ít protein hơn hẳn. Chưa có ngưỡng chết | toàn văn | [Euglena, tối ưu nuôi](https://pmc.ncbi.nlm.nih.gov/articles/PMC10608195/) |
| *Amoeba proteus* | khoảng 22 °C | Bất thường ở 28 °C. Chưa có ngưỡng chết | trích đoạn | [A. proteus 1979](https://link.springer.com/article/10.1007/BF01293432) |
| *Philodina roseola* | khoảng 20 °C | Trên mức hợp thì sinh sản kém. Chưa có ngưỡng chết | trích đoạn | [Philodina 9–35 °C](https://www.nies.go.jp/chiiki1/protoz/refere/id999/740.htm) |
| *Didinium nasutum* | khoảng 27 °C, đo khi nuôi cùng *Paramecium* | Càng nóng chết càng nhiều, thử tới 31 °C. Chưa có ngưỡng chết | toàn văn | [Didinium và nhiệt độ](https://pmc.ncbi.nlm.nih.gov/articles/PMC7307560/) |
| *Hypsibius exemplaris* | nuôi chuẩn ở 20 °C; **chưa có** số đo mức hợp nhất | Còn cử động sau khi hơ nóng tới 36 °C, không thấy ở mức cao hơn | toàn văn; mức nuôi là trích đoạn | [Gấu nước và nhiệt](https://pmc.ncbi.nlm.nih.gov/articles/PMC11451804/), [Gấu nước, nuôi 20 °C](https://escholarship.org/uc/item/5tk9797n) |

### Các câu dự kiến

| Dụng cụ | Kết luận | Câu nên dùng | Nguồn |
| --- | --- | --- | --- |
| Tủ ấm | **Đúng nhưng nên nói rõ hơn** | "Mỗi loài lớn nhanh nhất trong một khoảng nhiệt. Lạnh hơn thì lớn chậm. Nóng quá thì protein hỏng, tế bào ngừng lớn rồi có thể chết." | [OpenStax 9.4](https://openstax.org/books/microbiology/pages/9-4-temperature-and-microbial-growth) |
| Đèn UV | **Đúng nhưng nên nói rõ hơn** | "Tia UV làm hỏng ADN. Chiếu nhiều thì phần lớn tế bào chết. Trong số còn sống có thêm đột biến: đa số không có tác dụng hoặc có hại, rất ít cái có lợi." | [OpenStax 13.2](https://openstax.org/books/microbiology/pages/13-2-using-physical-methods-to-control-microorganisms), [UV ở Chlamydomonas](https://pmc.ncbi.nlm.nih.gov/articles/PMC7261848/), [UC Berkeley, đột biến](https://evolution.berkeley.edu/taking-advantage-of-mutation) |
| Máy ly tâm | **Đúng nhưng nên nói rõ hơn** | "Quay nhanh thì hạt to hơn hoặc đặc hơn lắng xuống đáy trước." "Đặc hơn" chính xác hơn "nặng hơn" | [Hướng dẫn ly tâm 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10709023/) |
| Pipet | **Đúng nhưng nên nói rõ hơn** | "Pipet hút và nhả một lượng nước rất nhỏ, gần như giống nhau mỗi lần." Pipet nào cũng có sai số | [Micropipet, CDC](https://reach.cdc.gov/sites/default/files/video-transcripts/What%20is%20a%20Micropipette_script.pdf), [Micropipet, Eppendorf](https://www.eppendorf.com/us-en/lab-academy/topics-methods-technology/pipetting-dispensing/how-to-pipette-small-volumes-with-handheld-manual-pipettes/) |

**UV:**

- UV liều cao giết nhiều tế bào hơn: đúng. Một nhóm chọn liều chỉ còn khoảng 10% tế bào *Chlamydomonas* sống để tạo đột biến (toàn văn, [UV ở Chlamydomonas](https://pmc.ncbi.nlm.nih.gov/articles/PMC7261848/)).
- Người ta dùng UV để tạo giống tảo đột biến: đúng, cả ở *Chlamydomonas* và *Euglena* ([UV ở Euglena](https://pmc.ncbi.nlm.nih.gov/articles/PMC12645731/), trích đoạn).
- Không cần tách "theo gen" và "theo cả bộ gen". Câu trên đủ đúng cho cả hai, vì không nói loại nào nhiều hơn giữa "không có tác dụng" và "có hại".

**Máy ly tâm:**

- Tách trùng giày khỏi vi khuẩn: **đúng, có làm thật.** Với *Paramecium bursaria*: "centrifuged at 150 × g for 30 min, and the cells were recovered as a precipitate", rồi nước còn lại quay 4.500 × g để lấy vi khuẩn (toàn văn, [Tách P. bursaria](https://pmc.ncbi.nlm.nih.gov/articles/PMC10029143/)).
- Tảo khỏi vi khuẩn: cùng nguyên lý, nhưng chưa có nguồn riêng cho *Chlamydomonas*. Tách không sạch hoàn toàn, nhất là vi khuẩn bám trên tế bào.
- Tách tế bào **cùng loài** theo cỡ: làm được, nhưng cần máy ly tâm đặc biệt và thường làm ở nấm men ([Ly tâm tách cỡ, nấm men](https://pmc.ncbi.nlm.nih.gov/articles/PMC5790165/), trích đoạn). Trong game nên chỉ cho tách **loài**.

## 22. Phần "Viết bài khoa học"

Chín kết luận dự kiến, chưa có trong game. Không cộng vào 93 câu. Nguồn của các câu không ghi riêng nằm ở mục tương ứng phía trên.

| Câu hỏi | Kết luận | Câu nên dùng hoặc ghi chú |
| --- | --- | --- |
| a. Tảo lục và trùng giày di chuyển bằng gì | **Đúng** | Giữ nguyên. Mục 3, 4 |
| b. Có luôn cần hai con mới có con mới | **Đúng nhưng nên nói rõ hơn** | Luân trùng đẻ trứng: "ở nhiều loài luân trùng, con cái đẻ trứng nở ra con cái mà không cần con đực". Mục 9 |
| c. Điểm mắt giúp gì | **Đúng** | Giữ nguyên. Mục 7 |
| d. *Anabaena* ở nước thiếu đạm | **Đúng** | Giữ nguyên. Tế bào dị hình cho đạm và nhận lại đường từ các tế bào quang hợp (trích đoạn, [Mẫu tế bào dị hình](https://pmc.ncbi.nlm.nih.gov/articles/PMC4896711/), [Anabaena, tổng quan](https://pmc.ncbi.nlm.nih.gov/articles/PMC13784190/)) |
| e. Thể thực khuẩn tự nhân lên một mình | **Đúng** | Giữ nguyên. Mục 6 |
| f. Trùng giày ít đi khi có Didinium | **Đúng** | Giữ nguyên. Mục 10 |
| g. Nhiều tế bào có luôn dài hơn một tế bào | **Đúng nhưng nên nói rõ hơn** | Thêm "có thể": "Không. Amip chỉ có một tế bào mà khi bò có thể dài khoảng 500 µm, hơn luân trùng *Philodina* có nhiều tế bào (350–400 µm)." Mục 18 |
| h. Hết nước hoặc hết mồi có luôn chết ngay | **Đúng** | Giữ nguyên. Mục 10, 11 |
| i. Lai có tạo ra bản gen mới | **Đúng nhưng nên nói rõ hơn** | Cần rào: trao đổi chéo ngay bên trong một gen có thể tạo bản mới (trích đoạn, [nghiên cứu ở ngô](https://pmc.ncbi.nlm.nih.gov/articles/PMC6231493/)). Câu nên dùng: "Lai chủ yếu trộn lại các bản gen đã có. Bản gen mới phần lớn bắt đầu từ đột biến." |
| Mốc 1676: "Ông công bố bằng cách viết thư gửi Hội Hoàng gia" | **Đúng nhưng nên nói rõ hơn** | "Ông viết thư gửi Hội Hoàng gia Anh; thư được dịch và in năm 1677." Người dịch và in là Oldenburg, thư ký của Hội: "Oldenburg excerpted, translated and published as the 1677 paper" (toàn văn, [Lane 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124/)) |

## 23. Bàn thí nghiệm: phần thêm sau

| Phần | Kết luận | Câu nên dùng hoặc ghi chú |
| --- | --- | --- |
| Kính ×400 | **Đúng nhưng nên nói rõ hơn** | "Kính hiển vi quang học dùng thấu kính để phóng to hình. ×400 nghĩa là hình trông dài gấp 400 lần." Gấp 400 lần là chiều dài, không phải diện tích. Nguồn đúng là [OpenStax Microbiology 2.3](https://openstax.org/books/microbiology/pages/2-3-instruments-of-microscopy) (trích đoạn): thị kính 10× nhân vật kính 40× bằng 400× |
| Tách trùng giày khỏi vi khuẩn, không sạch hoàn toàn | **Đúng** | Phần tách: toàn văn, [Tách P. bursaria](https://pmc.ncbi.nlm.nih.gov/articles/PMC10029143/). Phần "không sạch hoàn toàn" suy từ trích đoạn ở mục 21, bài này không đo |
| Nhiệt độ trong game | **Đúng nhưng nên nói rõ hơn** | Khoảng "cộng trừ 2" là số của game, không có nguồn. Ghi rõ như vậy |
| Gấu nước quá nóng từ 37 °C | **Đúng** | Chấp nhận được. Mẫu được hơ 45 phút; mức thử trên 36 °C là 38 °C (toàn văn, [Gấu nước và nhiệt](https://pmc.ncbi.nlm.nih.gov/articles/PMC11451804/)) |
| Tảo lục vơi dần từ 39 °C | **Đúng** | Ở 39 °C tảo ngừng chia trước; sau khoảng 33 giờ thì bạc màu và chết (trích đoạn, [Chlamydomonas ngừng chia](https://pmc.ncbi.nlm.nih.gov/articles/PMC6829867/)) |
| "Vơi dần" gộp ngừng lớn, ngừng chia và chết | **Đúng nhưng nên nói rõ hơn** | Thêm: "Ngoài đời, nóng quá thì có loài ngừng lớn, có loài ngừng chia, có loài chết. Trong game, cả ba đều làm đàn vơi dần." |
| Ba lớp ly tâm theo cỡ | **Đúng nhưng nên nói rõ hơn** | Chuyển **chuỗi vi khuẩn lam** xuống lớp thứ hai, cùng tảo lục. Chuỗi dài nhưng mảnh, chỉ rộng khoảng 4 µm, nên theo phép ước lượng thì lắng chậm hơn tảo tròn 10 µm. Đây là phép tính, chưa có nguồn đo |

Trùng roi xanh lắng khi quay nhẹ: có nguồn, 400–500 × g (trích đoạn, [Euglena, trữ lạnh](https://pmc.ncbi.nlm.nih.gov/articles/PMC8686060/)).

## 24. Tám thí nghiệm có câu ví von

Chấm cả ý khoa học lẫn hướng ví von. Phần lớn dựa trên nguồn ở mục 18, 21 và 23; nhận xét về ví von là đánh giá của người kiểm chứng.

| # | Kết luận | Câu nên dùng hoặc ghi chú |
| --- | --- | --- |
| 1. Kính | **Đúng** | Giữ nguyên. Thước 500 µm bằng nửa milimét là đúng |
| 2. Pipet như ống hút | **Đúng nhưng nên nói rõ hơn** | Trẻ có thể bắt chước hút bằng miệng. "Pipet giống như ống hút, nhưng hút bằng nút bấm, không bao giờ bằng miệng: giữ nước lại rồi nhả ra từng chút." Lời dặn là kiến thức an toàn chung, chưa tra nguồn |
| 3. Nhiệt như nước tắm | **Đúng nhưng nên nói rõ hơn** | Tế bào không biết "khó chịu". "Nhiệt độ với sinh vật giống như nước tắm: có một khoảng vừa nhất. Lạnh quá hay nóng quá thì đều lớn chậm." |
| 4. Hai loài | **Đúng nhưng nên nói rõ hơn** | 28 °C vẫn nằm trong khoảng hợp của tảo lục, nên "lúc này lớn chậm lại" là sai ở đúng 28 °C. "Trong game, hai khoảng gặp nhau ở 28 °C. Nóng hơn nữa thì tảo lục lớn chậm lại, còn trùng giày vẫn lớn nhanh." Cần chữ "trong game" vì hai số từ hai thí nghiệm khác nhau |
| 5. ×400 như bản đồ | **Đúng** | Giữ nguyên. Vi khuẩn khoảng 3 µm, tảo lục 7–13 µm |
| 6. Cát và bụi | **Đúng nhưng nên nói rõ hơn** | "Vi khuẩn nhỏ hơn nên phần lớn còn trong nước." Quay nhanh nữa thì vi khuẩn cũng lắng |
| 7. UV ít, sách công thức | **Đúng nhưng nên nói rõ hơn** | Hỏng chưa phải là đột biến: tế bào sửa được nhiều chỗ hỏng ([OpenStax Microbiology 11.5](https://openstax.org/books/microbiology/pages/11-5-mutations), trích đoạn). "Bộ gen giống như một cuốn sách công thức. Tia UV làm hỏng vài chữ. Tế bào sửa lại được nhiều chỗ; chỗ nào thành chữ khác thì gọi là đột biến." |
| 8. UV nhiều | **Đúng** | Giữ nguyên. Chữ "thường" là cần, vì đổi một chữ đôi khi cũng gây hại |

## Danh sách câu Sai, để phiên sửa game làm

1. **own-games.ts:226, game.js:226, 315, 357, 379, text.js:80, 84**
   - Sai: "Mười loài vi sinh vật", "X/10 loài", "loài đang sống", "5 loài cùng sống": đếm cả thể thực khuẩn.
   - Sửa: "9 nhóm sinh vật và 1 virus". Số đếm: "X/10 nhóm". Yêu cầu: "Có 5 nhóm trong giọt nước". Thẻ chưa gặp của virus: "Chưa gặp virus này". Lưu ý: game đang dùng "nhóm" cho nhóm hợp môi trường, nên đổi chữ đó thành "mọi bên hợp nước" để khỏi lẫn.
2. **text.js:9, 13, 17, 21, 29, 37, 45**
   - Sai: Gọi Vi khuẩn, Luân trùng, Gấu nước, Tảo lục… mỗi thứ là một "loài".
   - Sửa: Dùng chữ "nhóm". Hoặc gắn từng thẻ với một loài có thật, xem mục "Cần tiến sĩ quyết", điểm 1. Vi khuẩn là cả một miền, luân trùng và gấu nước là hai ngành với hơn 1.000 loài mỗi ngành.
3. **game.js:360, core.js:21**
   - Sai: Nước hợp: lá mục, như một sinh vật có sở thích.
   - Sửa: Thẻ virus đổi dòng này thành "Cần có: vi khuẩn làm vật chủ". Virus không ăn, không tự sống trong nước.
4. **life.js:120–121, 139–155**
   - Sai: Phage trên màn hình quay đầu và tăng tốc đuổi theo vi khuẩn.
   - Sửa: Cho phage trôi lắc ngẫu nhiên, chỉ bám khi tình cờ chạm vi khuẩn. Phage không tự bơi và không biết hướng tới vật chủ.
5. **game.js:165, doc 74:48**
   - Sai: Đột biến có lợi ở một loài "lan ra cả nhóm" loài khác.
   - Sửa: "Có lợi · Tảo lục: hợp môi trường, lan ra trong đàn. Trong game, cả nhóm cùng được ×1,15". Đột biến truyền cho con cháu của tế bào đó, không nhảy sang loài khác.
6. **text.js:111**
   - Sai: "Lần đầu con người biết trong một giọt nước có cả một thế giới sống", gắn với năm 1676.
   - Sửa: "Thư này tả cả những sinh vật nhỏ tới mức ngày nay được cho là vi khuẩn. Hai năm trước, ông đã thấy sinh vật tí hon trong nước hồ.".
7. **text.js:114, game.js:323**
   - Sai: Mốc *Beggiatoa* dùng hình vi khuẩn lam *Anabaena*.
   - Sửa: Đổi `id: 'cyano'` thành `id: 'bacteria'`. *Beggiatoa* không phải vi khuẩn lam và không quang hợp.

## Cần tiến sĩ quyết

1. **Gọi "nhóm" hay chọn loài cụ thể?** Nếu muốn giữ chữ "loài", có thể gắn: *Paramecium caudatum*, *Euglena gracilis*, *Brachionus calyciflorus* (luân trùng nước ngọt), *Milnesium tardigradum* (gấu nước, sống ở rêu). *Amoeba proteus* và *Didinium nasutum* đã là loài. Vi khuẩn, tảo lục và *Anabaena* thì chưa chọn được loài vừa sống ở ao vừa khớp mọi câu trong thẻ.
2. **Virus có "loài" không?** Ủy ban phân loại virus quốc tế (ICTV) vẫn dùng chữ "species" cho virus, T4 thuộc *Tequatrovirus T4* ([ICTV 2022](https://link.springer.com/article/10.1007/s00705-022-05694-2)). Chấm "Sai" ở mục 1 là theo luật chủ dự án, chặt hơn cách dùng của ICTV.
3. **T4 trong ao.** T4 chỉ lây *E. coli*. Giữ T4 vì nổi tiếng, hay nói chung "phage trong ao"?
4. **Nhóm "Nhiều oxy".** Chưa có nguồn cho amip, luân trùng và Didinium.
5. **Tỉ lệ đột biến có lợi.** Có nghiên cứu ở *E. coli* ước tính 1 trong 10 đột biến *có ảnh hưởng* là có lợi, cao hơn nhiều các ước tính trước ([trích trong bài này](https://www.cambridge.org/core/product/C738B1EB083C37EE04A16DDF6F9323A3)). Chữ "rất hiếm" có cần đổi thành "hiếm hơn nhiều" không?
6. ***Amoeba proteus* có kết bào nang không?** Nguồn cũ nói có, chưa thấy nguồn hiện đại xác nhận.
7. **Vòng vi sinh vật.** Câu đề xuất ở mục 15 đã đủ đúng cho người chơi phổ thông chưa?

## Nguồn trong tài liệu 74 nên thay

Tài liệu 74 đang dùng Wikipedia làm nguồn cuối ở bốn chỗ:

| Chỗ | Thay bằng |
| --- | --- |
| Heterocyst | [Dị hình khi thiếu đạm](https://pmc.ncbi.nlm.nih.gov/articles/PMC7696877/) |
| Eyespot | [Điểm mắt 2020](https://pubmed.ncbi.nlm.nih.gov/31630463/), [Cảm nhận sáng (PAC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC300708/) |
| Didinium | [Didinium, UCSD](https://fibroblast.crbs.ucsd.edu/images/40951), [Beers 1927](https://doi.org/10.1002/jmor.1050430208) |
| Beggiatoa | [Họ Beggiatoaceae](https://doi.org/10.1007/978-3-642-38922-1_290), [PLOS Biology 2007](https://doi.org/10.1371/journal.pbio.0050230) |

Câu "*Amoeba proteus* ăn trùng cỏ" đang dẫn blog Scientific American; nên thay bằng [Salt 1968](https://scilit.com/publications/0d269c4b16a9bfa13cb3564463db3b12).
