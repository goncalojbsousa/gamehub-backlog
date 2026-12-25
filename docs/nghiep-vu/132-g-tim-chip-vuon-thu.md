# 132. "Tìm Chip trong vườn thú": chấm cổng 1 và bản đầu

Lập ngày 24/12/2026, cập nhật 25/12/2026. Mục 0 đến 9 là bản chấm cổng 1, viết **trước** khi có game. Game đã làm xong bản đầu: xem [mục 10](#10-bản-đầu-của-game). Nguồn từng thẻ: [132b](132b-nguon-tim-chip-vuon-thu.md).

> **Làm ngoài ngưỡng (25/12/2026):** chủ dự án quyết lúc 03:14 giờ Việt Nam: làm game này dù G = 61,5, dưới ngưỡng 70. Quyết định do phiên điều phối chuyển lời. Điểm giữ nguyên, không sửa cho đạt. Ngoại lệ chỉ cho game này và chỉ cho cổng 1; cổng 2, 3, 4, 5 vẫn áp dụng đủ.

## 0. Kết luận

**G = 61,5. Chưa đạt (cần từ 70). Đề nghị không làm thành game riêng.**

| Mục | Trọng số | Điểm | Góp vào G |
| --- | ---: | ---: | ---: |
| Nhu cầu | 0,40 | 65 | 26,0 |
| Khoảng trống kho | 0,25 | 48 | 12,0 |
| Điểm, kỷ lục, Thách bạn | 0,20 | 76 | 15,2 |
| Làm đẹp trong một đợt | 0,15 | 55 | 8,3 |
| **G** | | | **61,5** |

Điểm từng mục là đánh giá của người chấm dựa trên số liệu bên dưới, không phải số đo. Bản đầu của tài liệu ghi "Làm đẹp" 62 và G = 62,5, vì khi đó tính là dùng lại được mã và hình. Kiểm ra không rõ tác giả gốc (mục 5.1) nên phải viết mới, tốn công hơn.

- **Lý do chính:** kho đã nhiều game tìm đồ, có cả game tìm con vật nấp và một game tìm đồ trong vườn thú. Ý tưởng cũng gần với bốn game tự làm.
- **Kết luận khá chắc:** nâng "Điểm" lên 90 và "Làm đẹp" lên 80 thì G vẫn chỉ là 68,0. Muốn đạt 70 mà chỉ đổi một mục thì "Nhu cầu" phải từ 87, hoặc "Khoảng trống" phải từ 83.
- **Không chép mã của repo này.** Repo là bản "Remix" từ Google AI Studio, không ghi tác giả gốc và không có giấy phép. Nếu vẫn làm game thì **viết mới và vẽ mới**. Xem mục 5.1.

## 1. Repo nguồn

| | |
| --- | --- |
| Repo | <https://github.com/khanhlegood3/FindtheZooKeeper> |
| Commit đã xem | `b24b69c7973735d30d8c3e560d30935b6dd5244d` |
| Giấy phép | Không có tệp giấy phép, không có dòng bản quyền trong mã |
| Sự đồng ý | **Dùng với sự đồng ý của chủ dự án** (chủ dự án xác nhận ngày 24/12/2026 rằng tài khoản khanhlegood3 là của họ). Sự đồng ý này chỉ chắc chắn cho phần chủ dự án tự viết |
| Tác giả gốc | **Không rõ.** Xem mục 5.1 |

Đã dựng bản gốc và chạy với mạng ngoài bị chặn, ở 390×844 và 1440×900. Đã chạy riêng bộ tạo màn với 400 hạt giống ở mỗi mức khó.

| Kiểm | Kết quả |
| --- | --- |
| Cùng hạt giống có ra cùng màn không | Có. So 19 hạt giống ở mỗi mức, không lệch lần nào |
| Thời gian tạo một màn | 0,7 đến 2,2 ms trên máy chủ thử, chưa đo trên điện thoại |
| Số loài | **14 loài, không phải 13.** Màn nào cũng đủ 14 |
| Số con vật mỗi màn | 38, 52 hoặc 66 theo mức khó |
| Gọi mạng | Gửi ảnh màn chơi tới `/api/decide`, rồi máy chủ gửi lên Gemini. Trang còn tải font từ Google |

**Ba điểm yếu của luật chơi gốc:**

1. **Đoán mò cũng thắng.** Người chơi chạm vào một trong 16 ô, không cần chạm đúng nhân vật. Chạm sai không mất gì, nên chạm lần lượt là chắc chắn thắng.
2. **Nhân vật không nấp.** Mã luôn giữ một vòng trống 48 đơn vị quanh người giữ thú và không cho vật gì che. Khoảng trống đó cũng là manh mối.
3. **Quá nhỏ trên điện thoại.** Ở bề ngang 390 px, cảnh chỉ rộng 318 px. Khung hình nhân vật còn khoảng 13×19 px, trong khi vùng chạm nên từ 44 px.

## 2. Nhu cầu: 65

### 2.1 Số liệu của Game9K

Bảng `PlayEvent`, chỉ đọc số gộp theo game, từ 16/12 đến 24/12/2026: 656 lượt mở trên 156 game. **Mẫu rất nhỏ, chưa lọc lượt thử của đội làm game.**

| Game | Lượt mở | Người mở |
| --- | ---: | ---: |
| Xe ủi tuyết (nhiều nhất, để so) | 71 | 45 |
| Chip Tìm Đồ Bằng Tiếng Anh | 4 | 3 |
| Chip Đoán Con Gì | 3 | 2 |
| Game nhà phát hành có chữ "hidden", "difference", "mysteries", cộng Find the Pets, Hunt And Seek, Hunting Jack, Looking for Aliens | 2 | 1 mỗi game |

Hai game tự làm mới ra ngày 23/12 và nhiều game nhà phát hành nằm ở kệ thử, nên các số này **không chứng minh người chơi chê thể loại**. Chúng chỉ cho thấy chưa có bằng chứng thuận từ chính Game9K. "Chip soi chỗ sai" vừa vào main nên chưa có số.

### 2.2 Số liệu ngành

| Bằng chứng | Số | Nguồn | Mức tin |
| --- | --- | --- | --- |
| Hidden Objects trên CrazyGames | 34.544 phiếu, 8,8/10 | [CrazyGames](https://www.crazygames.com/game/hidden-objects), đọc trang ngày 24/12/2026 | Khá |
| Cùng game đó | 4,2 triệu lượt chơi | Theo [tài liệu 111](111-chip-tim-do-tieng-anh.md). Hôm nay trang không hiện số này | Vừa |
| Poki có mục riêng cho game tìm đồ | Hơn 40 game | [Poki](https://poki.com/en/hidden-object), đọc trang. Năm game đứng đầu gồm cả đố mẹo và tìm điểm khác | Khá |
| Giải đố dẫn đầu lượt chơi web | 23,6% lượt chơi YouTube Playables | [Playables Radar](https://playablesradar.com/), theo skill | Vừa, ước tính |
| Game tìm mèo nấp, tại Anh, quý 4/2025 | Find The Cat: cao nhất 57,1 nghìn người dùng | [Sensor Tower](https://sensortower.com/blog/2025-q4-unified-top-5-hidden-objects-games-units-gb-6017d22b241bc16eb8f7b5dc). Trang tự ghi là do AI viết | Thấp |
| **Tín hiệu xấu** | Năm 2025, nhóm tìm đồ kiểu cũ trên điện thoại giảm cả doanh thu lẫn lượt cài | [Naavik](https://naavik.co/digest/how-niche-subgenres-are-reshaping-the-mobile-puzzle-market/), chỉ đọc được trích đoạn | Vừa |

**Vì sao 65:** thể loại có người chơi thật và dễ hiểu với mọi tuổi. Nhưng nhóm này đang giảm trên điện thoại, và không có số đáng tin nào cho kiểu "tìm một nhân vật trong đám đông". Tài liệu 121 chấm 66 cho nhóm gần nhất.

## 3. Khoảng trống kho: 48

**Trùng nhiều.** Lọc tên 2.177 game trong `src/data/playcombo-games.json` có 43 game mang chữ "hidden", "find it", "found it" hoặc "lost things"; một vài game trong đó không phải tìm đồ. Tài liệu 121 lọc cả tên lẫn mô tả bằng bộ từ khác và đếm được 53 game tìm đồ, 25 game tìm điểm khác.

### 3.1 Game nhà phát hành gần nhất

| Game | Trùng ở đâu |
| --- | --- |
| Zoo Mysteries | Tìm đồ ẩn **trong vườn thú** |
| Hunting Jack: At Home, At the Train Station | Tìm **con vật nấp** trong tranh, chạm khi thấy |
| Find the Pets | Đi tìm 150 thú cưng ẩn (phiêu lưu, không phải một tranh) |
| Jungle Mysteries, Jungle Hidden Objects | Tìm đồ trong rừng |
| Looking for Aliens | Tìm nhân vật và đồ trong tranh đông. Đã gỡ khỏi kệ |

Theo migration `20261215200000_catalog_import_trial`, Zoo Mysteries, Hunting Jack, Find the Pets và Jungle Mysteries vào kho ở kệ thử (`TRIAL`). Jungle Hidden Objects ở kệ chính (`SHELF`) từ migration `20261215130000`. Chưa đối chiếu lại kệ hiện tại của các game này trên Supabase.

### 3.2 Game tự làm

| Game | Giống | Khác |
| --- | --- | --- |
| **Chip soi chỗ sai** ([121](121-chip-soi-cho-sai.md)) | Tìm bằng mắt rồi chạm; loài có thật; Chip đưa thẻ kiến thức có nguồn; có đề của ngày | Xoay một mô hình 3D và phải hiểu cơ thể loài. Ở đây chỉ cần nhìn ra Chip; kiến thức đến sau, không giúp tìm nhanh hơn |
| **Chip Tìm Đồ Bằng Tiếng Anh** ([111](111-chip-tim-do-tieng-anh.md)) | Chạm đúng thứ cần tìm trong một tranh; có tranh của ngày | Có nghe và từ vựng; đồ thay đổi theo đề |
| Chip Đoán Con Gì ([99](99-chia-phan-va-doan-con-gi.md)) | Thẻ về 24 loài có thật | Hỏi và loại trừ, không tìm bằng mắt |
| Chip Tô Rừng ([65](65-game-to-hien-hinh.md)) | Có bước tìm 2 trái tim giấu trong tranh con vật | Việc chính là tô màu |

**So thẳng với "Chip soi chỗ sai":** vòng chơi "nhìn, chạm, đọc thẻ về loài" gần như trùng. Phần kiến thức ở game kia **mạnh hơn**, vì phải hiểu loài mới tìm ra. Nếu ra thêm game này ngay sau, hai game sẽ giành cùng một nhóm người chơi.

**Phần còn trống:** màn đông tạo từ hạt giống, tính bằng thời gian, có Thách bạn. Không game tự làm nào ở bảng trên có đủ ba điều đó. Vì vậy mục này được 48, không thấp hơn.

## 4. Hai mục còn lại

### 4.1 Điểm, kỷ lục, Thách bạn: 76

- **Được:** thời gian là số rõ ràng, ít hơn là tốt hơn (`ASC`). Cùng hạt giống thì hai người gặp đúng một màn, rất hợp thử thách ngày và Thách bạn.
- **Trừ điểm:**
  - Chơi lại cùng hạt giống là biết sẵn chỗ nấp. Chỉ lượt đầu mới công bằng.
  - Tìm một nhân vật trong một màn có phần may mắn. Cần cộng nhiều màn, ví dụ 5 màn một lượt, và cộng giờ khi chạm sai.
  - Màn khó dễ khác nhau theo hạt giống, nên kỷ lục giữa các màn tự do khó so.
  - Chỗ nấp nằm trong mã trên máy người chơi, nên thời gian dễ bị gian lận.

### 4.2 Làm đẹp trong một đợt: 55

- **Được:** bản gốc chứng minh cách tạo màn này chạy nhanh và nhìn đồng bộ trên máy tính.
- **Trừ điểm:** phải viết mới mã và vẽ mới toàn bộ hình (mục 5.1), làm bố cục cho điện thoại, sắp lại loài theo vùng. Cảnh đứng yên. Hình pixel cũng khác nét vẽ mượt mà các game Chip hiện có đang dùng.
- Chưa đặt ảnh cạnh game tìm đồ hàng đầu của Poki và CrazyGames.

## 5. Mã của repo, nếu vẫn làm

Với G = 61,5 thì **không chuyển phần nào**. Mục này chỉ dùng khi chủ dự án quyết làm ngoại lệ, như với tài liệu 130.

### 5.1 Ai viết bản gốc: không rõ

Đã tìm trong mọi tệp của repo và cả hai commit:

| Dấu vết | Thấy gì |
| --- | --- |
| `metadata.json` | Tên "**Remix** Find the Zoo Keeper". Không có tên tác giả hay đường dẫn tới bản gốc |
| README | Chỉ có ở commit đầu `26940bb`, commit sau đã xoá. Nội dung ghi ở cuối mục này |
| "Created by", SPDX, giấy phép, bản quyền | Không có dòng nào |
| Dấu của Google AI Studio | `server/apiHandler.js` gửi `User-Agent: aistudio-build` và nhắc tới `aistudio.google.com` |
| Lịch sử Git | Hai commit cách nhau 15 giây; toàn bộ mã vào trong một commit. Không cho biết ai viết |
| Tìm trên web | Không thấy trang nào của ứng dụng gốc hay điều khoản riêng của nó |

Chữ "Remix" cho thấy bản này được chép từ một ứng dụng có trước. Chủ dự án sở hữu tài khoản GitHub, nhưng điều đó không chứng minh họ là tác giả gốc, và họ không thể thay tác giả gốc cho phép dùng mã. Skill cổng 3 cũng cấm repo thiếu giấy phép.

**Đề xuất: viết mới, vẽ mới.** Không chép tệp, hình pixel, bảng màu hay câu chữ nào. Chỉ mở lại lựa chọn dùng mã khi chủ dự án đưa được đường dẫn bản gốc và giấy phép MIT, Apache, BSD, zlib, ISC hoặc CC0.

README ở commit đầu là mẫu có sẵn của AI Studio: "Built with AI Studio", một ảnh bìa và đường dẫn tới `aistudio.google.com/apps`. Không có tên tác giả hay giấy phép.

### 5.2 Làm lại từng phần

| Phần của repo | Khi viết mới |
| --- | --- |
| Tạo màn từ hạt giống, đặt vật không chồng nhau, xếp lớp theo chiều sâu | **Giữ ý tưởng, tự viết mã.** Đây là kỹ thuật phổ biến. Cho Chip nấp sau cây và đá nhưng luôn lộ đủ để nhận ra |
| Hình pixel các loài, cây, đá, hàng rào | **Vẽ mới**, theo nét chung của các game Chip và danh sách loài ở mục 6 |
| Luật thắng theo ô | **Bỏ.** Luật mới: chạm trúng Chip, chạm sai cộng giờ |
| Máy chủ, Gemini, `@google/genai`, `GEMINI_API_KEY`, bảng xác suất của AI | **Bỏ hết.** Đối thủ là đồng hồ trên máy |
| React, Vite, font tải từ Google, trang giới thiệu | **Bỏ** |
| Người giữ thú, 4 nhân vật giả dạng, khách tham quan | **Bỏ**, thay bằng Chip và nhân vật tự vẽ |

### 5.3 Tên và dung lượng

**Tránh giống thương hiệu khác.** Dòng sách "Where's Wally?" (ở Mỹ là "Where's Waldo?") nổi tiếng với kiểu tìm một nhân vật trong đám đông, và tên này có [hồ sơ nhãn hiệu ở Mỹ](https://trademark.justia.com/740/68/where-s-waldo-74068387.html). Mã gốc có cụm "Where's the Zookeeper?" và `WhereIsZookeeperGame`, không được giữ. Không đặt tên kiểu "Chip ở đâu?". Không dùng áo sọc đỏ trắng, mũ len, kính tròn cho Chip hay cho khách.

**Ước lượng dung lượng tải (nén gzip):**

| Phần | Cỡ | Loại số |
| --- | ---: | --- |
| Bản gốc: JavaScript, đã gồm React | 99 kB | Đo |
| Riêng bộ tạo màn và hình của bản gốc | 16 kB | Đo, đã rút gọn. Bản viết mới giả định cỡ tương tự |
| `g9k.js`, `chip-kit.js`, `chip-coach.js` | 19 kB | Đo |
| Font dùng chung | 56 kB | Theo tài liệu 111 |
| Màn hình, chữ, thẻ kiến thức | 25–35 kB | Ước lượng |
| **Tổng khi vào chơi, chưa có âm thanh** | **khoảng 115–130 kB** | Ước lượng |

Dung lượng không phải trở ngại: mục tiêu là dưới 1 MB.

## 6. Kiểm từng loài

Mã gốc chỉ ghi tên chung như "monkey", "seal", "penguin". Muốn có thẻ kiến thức thì phải chọn một loài cụ thể và vẽ đúng loài đó. Nguồn dưới đây đọc qua **trích đoạn tìm kiếm, chưa mở toàn văn**. Ô "chưa tra" là chưa có nguồn.

| Khu | Trong mã | Có thật không | Nơi sống ngoài tự nhiên | Đặt chung có hợp lý không |
| --- | --- | --- | --- | --- |
| Đồng cỏ | Hươu cao cổ | Có. Cần chọn loài | Đồng cỏ châu Phi, có ở [Serengeti](https://www.worldatlas.com/national-parks/serengeti-national-park-tanzania.html) | Hợp lý về vùng |
| | Sư tử | Có | Có ở [Serengeti](https://www.livescience.com/23310-serengeti.html) | Hợp lý về vùng, nhưng sư tử săn ngựa vằn |
| | Voi | Có. Phải là voi đồng cỏ châu Phi | Có ở Serengeti | Hợp lý. Vẽ tai to, không dùng hình voi châu Á |
| | Ngựa vằn | Có. Nên chọn ngựa vằn đồng bằng | Có ở Serengeti | Hợp lý về vùng |
| Rừng | Gấu trúc lớn | Có | Rừng tre trên núi ở [Tứ Xuyên, Thiểm Tây, Cam Túc](https://wwf.panda.org/knowledge_hub/endangered_species/giant_panda/panda/where_panda_lives_habitat) | **Sai** nếu chung với vẹt |
| | Hổ | Có | [Châu Á](https://mammaldiversity.org/taxon/1006023), gồm Ấn Độ, Trung Quốc, Nga, Việt Nam | Cùng châu lục với gấu trúc, nhưng không nên vẽ cùng chuồng |
| | Khỉ | Chỉ là tên nhóm | Tuỳ loài | Phải chọn loài. Nên chọn một loài châu Á |
| | Vẹt đỏ (macaw) | Có, nếu là *Ara macao* | [Nam Mexico, Trung và Nam Mỹ](https://animaldiversity.org/accounts/Ara_macao/) | **Sai.** Khác châu lục với gấu trúc và hổ |
| Vùng cực | Chim cánh cụt | Chỉ là tên nhóm. Nên chọn cánh cụt hoàng đế | [Nam Cực](https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/breeding-cycle/) | **Sai** nếu chung với gấu trắng |
| | Gấu trắng | Có | Bắc Cực. [National Geographic](https://www.nationalgeographic.com/animals/article/arctic-antarctica-wildlife-myths-explained) có bài gỡ các hiểu lầm về hai cực | **Sai** nếu chung với cánh cụt |
| | Hải cẩu | Chỉ là tên nhóm. Nên chọn hải cẩu đeo vòng | [Bắc Cực](https://www.fisheries.noaa.gov/species/ringed-seal) | Cùng vùng với gấu trắng, nhưng là mồi chính của gấu trắng |
| Đầm nước | Hồng hạc | Có. Nên chọn hồng hạc lớn | Có ở [các hồ thung lũng Tách Giãn, Đông Phi](https://birdsoftheworld.org/bow/species/grefla3/cur/distribution) | Cùng châu Phi với hà mã. Chưa tra được nguồn hai loài chung một hồ |
| | Hà mã | Có | [Châu Phi, phía nam Sahara](https://ielc.libguides.com/sdzg/factsheets/hippopotamus/distribution) | Hợp lý với hồng hạc ở mức châu lục |
| | Rùa cạn | Tên nhóm. Nếu là rùa khổng lồ Aldabra | [Đảo san hô Aldabra, Seychelles](https://nationalzoo.si.edu/node/6836) | **Không hợp.** Rùa trên đảo, không sống cùng hà mã |

**Kết quả:** không loài nào bịa, nhưng 4 trong 14 mới là tên nhóm (khỉ, cánh cụt, hải cẩu, rùa cạn). Ba trong bốn khu ghép sai vùng sống: rừng, vùng cực và đầm nước. Khu đồng cỏ đúng vùng.

Vườn thú thật có thể nuôi loài từ nhiều châu lục, nên bốn khu cạnh nhau không sai. Cái sai là vẽ chúng **chung một chuồng**, nhất là thú săn mồi với con mồi. Người chơi sẽ hiểu là chúng sống cùng nhau.

**Cách sửa nếu làm:** chia khu theo vùng có thật và cho mỗi loài một ô rào riêng.

| Khu mới | Loài |
| --- | --- |
| Đồng cỏ và hồ Đông Phi | Hươu cao cổ, sư tử, voi, ngựa vằn, hà mã, hồng hạc lớn |
| Rừng châu Á | Gấu trúc lớn, hổ, một loài khỉ châu Á. Ghi rõ đây là nhiều khu rừng khác nhau |
| Bắc Cực | Gấu trắng, hải cẩu đeo vòng |
| Nam Cực | Cánh cụt hoàng đế |
| Bỏ, hoặc cho khu riêng | Vẹt đỏ, rùa Aldabra |

**Chip:** cáo đỏ sống ở [Bắc bán cầu](https://animaldiversity.org/accounts/Vulpes_vulpes), không sống ở đồng cỏ Đông Phi hay Nam Cực. Chip là khách đi thăm, không phải một loài của khu. Không làm thẻ nào nói cáo sống ở đó.

## 7. Luật cứng

| Luật | Bản gốc | Nếu làm |
| --- | --- | --- |
| Không gọi mạng ra ngoài | **Vi phạm:** gửi ảnh lên Google, tải font Google | Bỏ hết. Có test chặn `fetch` và địa chỉ ngoài |
| Không quảng cáo, không mua bán | Đạt | Giữ |
| Không ngẫu nhiên kiểu thưởng | Đạt. Hạt giống chỉ quyết định màn | Thẻ kiến thức ra theo thứ tự chưa gặp, không quay ngẫu nhiên, không có thẻ "hiếm" |
| Không máu me | Đạt | Không vẽ cảnh săn mồi |
| Không camera, micro | Đạt | Giữ |
| Chip | Chưa có | Tên luôn là "Chip". Không dùng đồ trang trí của người chơi trong game ([tài liệu 44](44-he-vat-pham-chip.md), mục 2) |
| Thẻ kiến thức | Chưa có | Tự viết, có nguồn từng câu. **Không chép Wikipedia hay nguồn CC BY-SA.** Chuyên gia sinh học đọc lại trước khi lên kệ |
| Đồng hồ | Đua với AI | Đếm lên, không đếm ngược, không thua. Tạm dừng khi chuyển tab |

## 8. Nên làm gì thay

1. **Chờ số thật của "Chip soi chỗ sai" và "Chip Tìm Đồ Bằng Tiếng Anh"** sau 21 ngày (cổng 5). Hai game này đo đúng nhu cầu mà ý tưởng này cần chứng minh.
2. Nếu số tốt, cân nhắc thêm **một chế độ "Tìm Chip đang nấp"** vào "Chip Tìm Đồ Bằng Tiếng Anh". Game đó đã có sáu tranh, vùng chạm và tranh của ngày, nên rẻ hơn một game mới.
3. Chấm lại G khi có một trong hai điều: số của Game9K cho thấy nhóm tìm đồ vào nửa trên của kho, hoặc nguồn đáng tin cho thấy kiểu tìm nhân vật đang tăng.

## 9. Chưa kiểm được

- Chưa đọc được trang Naavik và trang riêng của game tìm mèo trên CrazyGames.
- Chưa chơi trực tiếp Zoo Mysteries, Hunting Jack hay Find the Pets; phần so sánh dựa vào mô tả trong kho.
- Chưa đo bản gốc trên điện thoại thật.
- Chưa có người chuyên môn đọc bảng loài ở mục 6.

## 10. Bản đầu của game

Ngày 25/12/2026. **Trạng thái: xong bản đầu, chờ chủ dự án duyệt.** Có một migration, **chưa áp lên Supabase**.

| | |
| --- | --- |
| Mã game | `g9k-chip-zoo`, chơi ở `/play/g9k-chip-zoo`, tệp ở `public/g/chip-zoo/` |
| Môn, danh mục | Sinh học, `puzzle` |
| Kỹ năng | REFLEX, phụ MEMORY |
| Một lượt | 5 khu, mỗi khu một màn |
| Mã và hình | **Viết mới, vẽ mới bằng code.** Không chép tệp, hình, màu hay chữ nào của repo gốc. Không thư viện. Font SIL OFL 1.1 |
| Ngôn ngữ | Trong game: Việt và Anh. Tên game: đủ 12 ngôn ngữ, mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại |

### 10.1 Cách chơi

- Chip trốn ở lối đi giữa đám đông: sau biển báo, quầy kem, bụi cây, ghế, thùng rác hay lưng người. Thấy thì chạm. **Chip không bao giờ ở trong chuồng.**
- Bạn nhỏ mặc áo mưa cam có tai, bóng bay cam, ô cam và gấu trúc đỏ dễ làm nhầm.
- **Chạm nhầm:** cộng 3 giây, và game nói vừa chạm vào gì ("Đây là khóm tre"). Chạm mò không còn thắng được.
- **Gợi ý:** cộng 10 giây, một vòng sáng khoanh vùng có Chip. Không giới hạn số lần.
- Tìm quá 45 giây thì Chip nhún nhẹ, nên không ai bị kẹt.
- Thấy Chip thì đồng hồ dừng và hiện một thẻ về một loài của khu đó. Đọc bao lâu cũng được.
- Phóng to bằng hai ngón hoặc lăn chuột. Bàn phím: mũi tên dời vòng ngắm, Space để chọn.

| Khu | Loài |
| --- | --- |
| Đồng cỏ Đông Phi | hươu cao cổ Masai, ngựa vằn đồng bằng, voi đồng cỏ châu Phi, sư tử, hà mã, hồng hạc lớn |
| Rừng châu Á | gấu trúc lớn, hổ, khỉ vàng, gấu trúc đỏ |
| Bắc Cực | gấu trắng, tuần lộc, hải cẩu đeo vòng, cáo Bắc Cực |
| Nam Cực | chim cánh cụt hoàng đế, chim cánh cụt Adélie, hải cẩu Weddell |
| Rừng Amazon | vẹt đỏ châu Mỹ, chuột lang nước, lười ba ngón, báo đốm châu Mỹ |

Có 21 loài. Mỗi loài một ô rào riêng, không thú săn mồi nào chung chuồng với con mồi. So với bảng ở mục 6: bỏ rùa Aldabra, chuyển vẹt đỏ sang khu Amazon, thêm tám loài.

### 10.2 Điểm và lượt chơi

- **Điểm là số giây** của cả năm khu, cộng giờ phạt. Ít hơn là tốt hơn (`ASC`).
- Màn sau đông hơn màn trước, và mọi lượt có cùng nhịp tăng, nên giờ của hai lượt so được với nhau.
- **Đề của ngày:** cùng hạt giống cho mọi người, đổi lúc nửa đêm giờ Việt Nam.
- **Thách bạn:** màn kết quả cho một mã 7 chữ và số. Bạn nhập mã thì gặp đúng năm khu đó và biết giờ cần vượt.
- **Chơi lại đề đã biết chỗ nấp** thì vẫn tính lượt nhưng không gửi giờ, nên không thành kỷ lục giả. Máy nhớ 60 đề gần nhất.
- Vào lượt là `round_start`. Xong khu cuối là `round_end` có giờ. Bỏ giữa chừng là `round_end` không điểm.
- Thẻ ra theo thứ tự cố định, loài chưa gặp trước. Sáu lượt là gặp đủ 21 loài. Không quay ngẫu nhiên, không loài "hiếm".
- Lưu bằng `G9K.save`: loài đã gặp, kỷ lục, đề đã chơi, lượt đang dở. "Chơi lại từ đầu" hỏi lại và giữ kỷ lục.

### 10.3 Kỹ thuật

| Tệp | Việc |
| --- | --- |
| `core.js` | loài, khu, tạo màn từ hạt giống, giờ, mã thách bạn, bản lưu |
| `art.js` | 21 loài, người đi xem, cây, đồ vật, nền |
| `view.js` | ghép cảnh, phóng to, vòng gợi ý |
| `game.js`, `game.css`, `text.js` | màn hình và chữ |
| `notes.js` | gom chữ cho sổ học tập, game không tải |

- **Ba bố cục:** dọc, vuông, ngang. Cùng hạt giống thì cùng khu, cùng loài, cùng độ đông, nhưng **chỗ nấp trên điện thoại dọc và máy tính khác nhau**. Hai người dùng hai loại màn hình sẽ không gặp đúng cùng một chỗ nấp.
- **Chip luôn thấy được:** đo điểm ảnh trên 1.800 màn, phần Chip lộ ra ít nhất là 25%. Test trên điện thoại giữ mức tối thiểu 20%.
- Không gọi mạng ngoài. Link nguồn chỉ mở khi người chơi bấm. Không dùng đồ trang trí của người chơi ([tài liệu 44](44-he-vat-pham-chip.md), mục 2).

| Đo ngày 25/12/2026 | Số |
| --- | --- |
| Tải khi vào chơi (nén) | **122 kB** (`tools/perf/own-game-weight.mjs`) |
| Khung hình/giây | **49**, không khung nào chậm hơn 50 ms. Đo trên Chromium giả lập 390×844, CPU hãm 6 lần, không GPU |

Bản đầu tiên vẽ lại cả cảnh mỗi nhịp nên chỉ được 12 khung hình/giây. Giờ mỗi lúc chỉ vài con vật nhún và chỉ khung quanh chúng được vẽ lại. Chưa đo trên máy thật.

### 10.4 Tự chấm giao diện (cổng 2)

Ảnh hai cỡ màn hình ở [anh/chip-zoo](anh/chip-zoo/), chụp bằng `node tools/games/chip-zoo-shots.mjs`.

- **Được:** mọi hình cùng một nét với Chip, năm khu có năm bảng màu, con vật và người thỉnh thoảng nhún nhẹ. Thấy Chip thì máy quay lại gần, Chip nhảy ra ăn mừng. Màn chơi kín khung ở cả hai cỡ.
- **Còn yếu:** (1) chưa có nhạc nền; (2) người và vật chưa đi lại; (3) trên điện thoại dọc Chip cao khoảng 39 px, nhỏ nhưng vùng chạm vẫn đủ 44 px; (4) chưa đặt ảnh cạnh game tìm đồ hàng đầu của Poki và CrazyGames như cổng 2 yêu cầu.

### 10.5 Việc còn lại

1. Chủ dự án duyệt ảnh và đồng ý gộp.
2. Áp migration `20270202090000_own_game_chip_zoo` lên Supabase, sau khi được duyệt.
3. Người có chuyên môn đọc [132b](132b-nguon-tim-chip-vuon-thu.md).
4. Vài người chơi thử. Mốc ba sao (45 giây) và hai sao (100 giây) là phỏng đoán, chưa đo trên người thật.
5. Thử trên iPhone và Android thật.
6. Chấm cổng 5 sau 21 ngày. Vì game qua cổng 1 bằng ngoại lệ, nên xem kỹ số này.
