# 131. Chấm cổng 1: "Tìm Chip trong vườn thú"

Lập ngày 24/12/2026. Chỉ chấm điểm, **chưa viết mã game**. Theo skill `game9k-own-game-quality`, cổng 1.

## 0. Kết luận

**G = 62,5. Chưa đạt (cần từ 70). Đề nghị không làm thành game riêng.**

| Mục | Trọng số | Điểm | Góp vào G |
| --- | ---: | ---: | ---: |
| Nhu cầu | 0,40 | 65 | 26,0 |
| Khoảng trống kho | 0,25 | 48 | 12,0 |
| Điểm, kỷ lục, Thách bạn | 0,20 | 76 | 15,2 |
| Làm đẹp trong một đợt | 0,15 | 62 | 9,3 |
| **G** | | | **62,5** |

Điểm từng mục là đánh giá của người chấm dựa trên số liệu bên dưới, không phải số đo.

- **Lý do chính:** kho đã nhiều game tìm đồ, có cả game tìm con vật nấp và một game tìm đồ trong vườn thú. Ý tưởng cũng gần với bốn game tự làm.
- **Kết luận khá chắc:** nâng "Điểm" lên 90 và "Làm đẹp" lên 80 thì G vẫn chỉ là 68,0. Muốn đạt 70 mà chỉ đổi một mục thì "Nhu cầu" phải từ 84, hoặc "Khoảng trống" phải từ 78.
- **Có một việc cần chủ dự án trả lời trước khi dùng mã của repo:** tệp `metadata.json` ghi tên là "**Remix** Find the Zoo Keeper". Xem mục 5.

## 1. Repo nguồn

| | |
| --- | --- |
| Repo | <https://github.com/khanhlegood3/FindtheZooKeeper> |
| Commit đã xem | `b24b69c7973735d30d8c3e560d30935b6dd5244d` |
| Giấy phép | Không có tệp giấy phép, không có dòng bản quyền trong mã. **Dùng với sự đồng ý của chủ dự án** (chủ dự án xác nhận ngày 24/12/2026 rằng tài khoản khanhlegood3 là của họ) |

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

### 4.2 Làm đẹp trong một đợt: 62

- **Được:** bộ tạo màn đã chạy tốt, hình pixel gốc đồng bộ và dễ thương trên máy tính.
- **Trừ điểm:** phải làm lại bố cục cho điện thoại, vẽ Chip kiểu pixel, vẽ lại đám đông, sắp lại loài theo vùng. Cảnh đứng yên. Hình pixel cũng khác nét vẽ mượt mà các game Chip hiện có đang dùng.
- Chưa đặt ảnh cạnh game tìm đồ hàng đầu của Poki và CrazyGames.

## 5. Mã của repo: giữ gì, bỏ gì, nếu vẫn làm

Với G = 62,5 thì **không chuyển phần nào**. Bảng này chỉ dùng khi chủ dự án quyết làm ngoại lệ, như với tài liệu 130.

| Phần | Xử lý |
| --- | --- |
| `zooEngine.ts`: `createRng`, đặt vật, xếp lớp theo chiều sâu | **Giữ**, chuyển sang JavaScript thuần. Bỏ vòng trống quanh nhân vật, cho nấp sau cây và đá nhưng luôn lộ đủ để nhận ra |
| `zooSprites.ts`: cách vẽ pixel từ bảng ký tự | **Giữ** cách vẽ. Hình loài: sửa theo mục 6 |
| `zooRaceRules.js`: đồng hồ, pháo giấy | **Giữ một phần nhỏ.** Viết lại luật thắng: chạm trúng Chip, chạm sai cộng giờ |
| `server.js`, `server/apiHandler.js`, `decideClient.ts`, `DecisionReadout.tsx`, `@google/genai`, `GEMINI_API_KEY`, mọi chữ "Gemini" | **Bỏ hết.** Đối thủ thay bằng đồng hồ trên máy |
| React, Vite, font tải từ Google, trang giới thiệu | **Bỏ** |
| Người giữ thú và 4 nhân vật giả dạng | **Bỏ**, thay bằng Chip và vài con vật màu cam dễ nhầm |
| Khách tham quan | **Vẽ lại** |

**Tránh giống thương hiệu khác.** Dòng sách "Where's Wally?" (ở Mỹ là "Where's Waldo?") nổi tiếng với kiểu tìm một nhân vật trong đám đông, và tên này có [hồ sơ nhãn hiệu ở Mỹ](https://trademark.justia.com/740/68/where-s-waldo-74068387.html). Mã gốc có cụm "Where's the Zookeeper?" và `WhereIsZookeeperGame`, không được giữ. Không đặt tên kiểu "Chip ở đâu?". Không dùng áo sọc đỏ trắng, mũ len, kính tròn cho Chip hay cho khách.

**Nguồn gốc mã chưa rõ hẳn.** Chữ "Remix" trong `metadata.json` cho thấy repo có thể được tạo từ một ứng dụng mẫu của người khác trên Google AI Studio. Việc tài khoản là của chủ dự án chưa trả lời được ai viết bản gốc. Trước khi chuyển mã, cần chủ dự án cho biết bản gốc lấy từ đâu và theo điều khoản nào. Nếu không rõ thì viết mới và vẽ mới toàn bộ.

**Ước lượng dung lượng tải (nén gzip):**

| Phần | Cỡ | Loại số |
| --- | ---: | --- |
| Bản gốc: JavaScript, đã gồm React | 99 kB | Đo |
| Riêng bộ tạo màn và hình | 16 kB | Đo, đã rút gọn |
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
