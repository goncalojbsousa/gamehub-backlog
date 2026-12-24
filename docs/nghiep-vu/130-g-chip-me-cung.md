# 130. Chấm cổng 1: "Chip Và Con Nước", game mê cung đuổi bắt

Lập ngày 24/12/2026. Chỉ thiết kế và chấm điểm, **chưa viết mã game**. Theo skill `game9k-own-game-quality`, cổng 1.

## 0. Kết luận

**G = 65,8. Chưa đạt (cần từ 70). Đề nghị chưa làm.**

> **Ngoại lệ (24/12/2026):** sau khi xem điểm này, chủ dự án quyết "Vẫn làm, ghi ngoại lệ". Game được làm dù G dưới 70. Điểm giữ nguyên, không sửa cho đạt. Ngoại lệ chỉ áp dụng cho game này và chỉ cho cổng 1; cổng 2, 3, 4, 5 vẫn áp dụng đủ.

| Mục | Trọng số | Điểm | Góp vào G |
| --- | --- | --- | --- |
| Nhu cầu | 0,40 | 62 | 24,8 |
| Khoảng trống kho | 0,25 | 50 | 12,5 |
| Điểm, kỷ lục, Thách bạn | 0,20 | 84 | 16,8 |
| Làm đẹp trong một đợt | 0,15 | 78 | 11,7 |
| **G** | | | **65,8** |

Thiết kế có nét riêng, nhưng kho đã có 16 game mê cung của nhà phát hành và hai game tự làm có mê cung. Số liệu chưa cho thấy người chơi Game9K đang thiếu thể loại này. Mục 7 ghi điều gì làm điểm đổi và việc nên làm thay.

Điểm từng mục là **đánh giá của người chấm**, dựa trên số liệu ở mục 1 và 2, không phải số đo.

## 1. Nhu cầu: 62

### 1.1 Số liệu của Game9K

Bảng `PlayEvent`, chỉ chạy SELECT gộp theo game, từ 16/12 đến 24/12/2026: 1.239 sự kiện, 275 người. **Mẫu nhỏ, và chưa lọc lượt thử của đội làm game.**

| Game | Người mở | Lượt bắt đầu | Lượt xong | Tổng thời gian chơi |
| --- | --- | --- | --- | --- |
| Xe ủi tuyết (để so) | 45 | 18 | 3 | 1.618 giây |
| **Mê cung Giáng Sinh** | **12** | **5** | **0** | **372 giây** |
| Chip Và Đội Bạch Cầu | 5 | 2 | 0 | 154 giây |
| Chip Tuần Tra Tế Bào | 4 | 2 | 0 | 133 giây |
| Chip Và Xe Tăng Tí Hon | 3 | 1 | 0 | 146 giây |
| 16 game mê cung của nhà phát hành, cộng lại | 1 | không đo được | không đo được | 1 giây |

- **Thuận:** Mê cung Giáng Sinh đứng thứ 6 cả kho về số người mở. Nhưng game này đang đúng mùa, và game tự làm thường được bày ở chỗ dễ thấy.
- **Nghịch:** chưa ai chơi xong cả 6 màn. 14 trong 16 game của nhà phát hành còn ở kệ thử, nên gần như không ai mở cũng một phần vì khó thấy.
- **Chưa có** từ khoá tìm kiếm: `TrackEvent` không có sự kiện tìm kiếm nào.

### 1.2 Số liệu ngành (đọc thẳng từ trang ngày 24/12/2026)

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| Game đứng đầu mục mê cung của Poki, *Maze: Path of Light* | 615.179 phiếu, 4,2/5 | [Poki](https://poki.com/en/g/maze-path-of-light) |
| Để so: Crossy Road, né xe | 1.967.285 phiếu, 4,5/5 | [Poki](https://poki.com/en/g/crossy-road) |
| Để so: Level Devil, né bẫy | 4.435.869 phiếu, 4,4/5 | [Poki](https://poki.com/en/g/level-devil) |
| *Labyrinth Puzzles*, ra 08/2026 | 1.749 phiếu, 8,4/10 | [CrazyGames](https://www.crazygames.com/game/labyrinth-puzzles) |
| *Strange Mazes*, ra 07/2026 | 375 phiếu, 8,5/10 | [CrazyGames](https://www.crazygames.com/game/strange-mazes) |
| Số lượt chơi trung vị mỗi game trên YouTube Playables (ước tính bên thứ ba) | Giải đố 68 nghìn, Arcade 83 nghìn, Hành động 202 nghìn, Mô phỏng 260 nghìn, Đua xe 333 nghìn | [Playables Radar](https://playablesradar.com/) |

Số phiếu không phải số lượt chơi, và game cũ có lợi vì tích luỹ lâu. Không tìm được số lượt chơi riêng của thể loại mê cung.

**Vì sao 62:** Poki có mục riêng cho mê cung, game mới vẫn được chấm khá. Nhưng game đầu mục này chỉ bằng khoảng một phần ba Crossy Road và một phần bảy Level Devil về số phiếu. Tài liệu 36 chấm mê cung 60; ở đây thêm 2 điểm vì đã có vài người Game9K mở thật.

## 2. Khoảng trống kho: 50

Đếm trên `src/data/playcombo-games.json` (2.177 game), `src/data/selection.json` (324 game), `src/data/own-games.ts` và bảng `GameCuration`.

| Cách đếm | Số game |
| --- | --- |
| Tên hoặc mô tả có "maze" hay "labyrinth" | 36 (13 có ngay trong tên) |
| Trong đó đi trong mê cung là việc chính (đọc từng mô tả) | **16** |
| Trong 16 game: đang ở kệ SHELF / TRIAL | 2 / 14 |
| Trong 16 game: có trong `selection.json` | 1 (Bomber Friends) |
| Trong 16 game: gửi điểm về Game9K | 0 |
| Tên hoặc mô tả có từ về đuổi bắt ("chase", "evade", "pursue"…) | 61, nhiều game chỉ nhắc thoáng qua; 6 có ngay trong tên |
| Game có mê cung đổi hình theo mực nước, hoặc về rừng ngập mặn | 0 |

16 game: Hard Maze, Daily Maze, Maze Roll, Treasure Maze, Balloon Maze, Find the Keys, Maze Madness Adventure, Country Labyrinth 2, 3 và 4, Dash Heroes: Labyrinth, Burrow Blitz, Hollow Fly, Snake Swipe Puzzle, Rescue Escape, Bomber Friends. **Gần nhất** với ý "nhặt đồ, né nguy hiểm" là Treasure Maze, Dash Heroes và Burrow Blitz.

Game tự làm bị trùng một phần:

| Game | Trùng ở đâu |
| --- | --- |
| Mê cung Giáng Sinh | Đi mê cung, nhặt đồ, có điểm. **Trùng nhiều nhất** |
| Chip Và Xe Tăng Tí Hon | Mê cung nhìn từ trên xuống |
| Chip Và Đội Bạch Cầu, Chip Tuần Tra Tế Bào | Điều khiển nhân vật nhìn từ trên xuống, vừa ăn vừa né |

**Vì sao 50:** thể loại đã có người lấp, kể cả ô "mê cung tiếng Việt có điểm" mà tài liệu 36 từng coi là trống (khi đó chấm 70). Phần còn trống là cơ chế nước lên xuống và chủ đề rừng ngập mặn. Đó là nét mới, chưa phải nhu cầu đã chứng minh.

## 3. Thiết kế

### 3.1 Ý chính

**Chip đi trong rừng ngập mặn Cần Giờ. Nước triều đuổi theo, và chính nước đổi hình mê cung.** Nước ròng thì bãi bùn lộ ra thành đường. Nước lên thì đường thấp chìm dần, chỉ còn các gò cao. Chip nhặt rác nhựa, trồng trụ mầm đước rồi về chòi trước khi nước tới chân.

Mỗi chuyến là một câu hỏi: **đi thêm một món nữa, hay quay về?** Nước lên đúng lịch, ai cũng thấy trước, nên đây là tính toán, không phải may rủi.

Chọn thuỷ triều hằng ngày thay cho lũ, để không biến thiên tai thành trò chơi.

### 3.2 Luật chơi

1. Một lượt có **3 con nước, mỗi con 60 giây**. Con nước sau dâng cao hơn con trước.
2. Mỗi ô đất có một độ cao từ 1 đến 4. Ô chìm thì không đi được. Mép ô sắp chìm sủi bọt trước 3 giây.
3. Đi ngang qua rác hoặc trụ mầm là nhặt. Giỏ chứa 6 món.
4. Về **chòi** trên gò để đổ rác. Có hai chòi ở hai đầu bản đồ.
5. Trụ mầm trồng vào ô bùn **đúng độ cao**. Hình cây mờ trên ô bùn cho biết chỗ hợp.
6. Rác chưa nhặt **trôi theo nước** tới chỗ khác, theo hướng mũi tên trên lạch. Nước rút thì mê cung mở lại với rác ở chỗ mới.
7. **Bị nước đuổi kịp:** Chip ngồi lên phao, trôi về gò gần nhất, mất 5 giây. Đồ trong giỏ rơi lại xuống lạch. Không máu me, không chết, không mất điểm đã có.
8. Nút **"Nước tới đâu?"** tô vùng sẽ chìm trong 10 giây tới. Dùng thoải mái, không trừ điểm.

Hướng dẫn nằm trong con nước đầu: một món rác gần chòi, một mũi tên, một câu "Nhặt rồi về chòi trước khi nước lên".

### 3.3 Khác Pac-Man và các game khác ở đâu

| | Pac-Man | Game này |
| --- | --- | --- |
| Mê cung | Tường cố định, đối xứng, đường hầm hai bên | Bãi bồi tự nhiên, **đổi theo mực nước**, không đường hầm |
| Nhặt gì | Rải kín đường, ăn hết là qua màn | 9 đến 11 món mỗi con nước, phải **mang về** |
| Ai đuổi | Bốn nhân vật | Nước. Không có kẻ đuổi |
| Lật thế | Viên năng lượng, ăn ngược kẻ đuổi | Không có |

- **Crossy Road:** không băng qua từng hàng xe, không cảnh khối vuông.
- **Tomb of the Mask:** không trượt tới khi chạm tường, không leo lên mãi.
- **Mê cung Giáng Sinh:** không ghép chữ, không có một đường đúng duy nhất, có sức ép thời gian.

Không lấy mã, bố cục, ảnh hay tính năng nào từ `One-shot-arcade`. Phiên này không mở repo đó. Game không dùng ảnh thật, micro, hay AI gọi mạng.

### 3.4 Chip và đồ trang trí của người chơi

- Nhân vật luôn là **Chip**. Chip mặc 11 phụ kiện đã có trong Garage (khăn, mũ, kính, ba lô, áo phao…) mà người chơi đang chọn. Danh mục ở `src/lib/chip-items/catalog.ts`.
- Đồ chỉ để ngắm, không đổi tốc độ, giỏ hay điểm.
- Cách truyền đề xuất: trang Game9K ghi **mã món đồ** (ví dụ `beanie`) vào localStorage, như cầu `g9kc_mood` đang có. Game chỉ nhận mã nằm trong danh sách. Không có tên, ảnh hay mã người chơi. Không có dữ liệu thì Chip đeo khăn xanh.

> **Vướng luật hiện có:** tài liệu 44 mục 2 ghi "Không món nào đi vào game (`public/g/`, iframe)". Muốn làm phần này, chủ dự án cần nới luật thành "được hiện trong game, không được ảnh hưởng cách chơi". Chưa nới thì Chip chỉ đeo khăn xanh.

"Tài liệu 187, 192" trong lời giao việc là **PR** #187 (hình Chip) và #192 (Garage). Tài liệu tương ứng là 41 và 44; nuôi Chip là 45.

## 4. Điểm và Thách bạn: 84

Một số duy nhất, **cao hơn là tốt hơn (`DESC`)**, gửi bằng `G9K.roundEnd(điểm)` đúng một lần khi hết con nước thứ ba. `GameCuration.scoreOrder = 'DESC'`.

| Việc | Điểm |
| --- | --- |
| Đổ một món rác ở chòi | 100 |
| Trồng trụ mầm đúng độ cao | 150 |
| Đổ nhiều món trong một chuyến | món thứ hai +20, thứ ba +40… thứ sáu +100 |
| Đang ở trên gò lúc nước cao nhất | 200 mỗi con nước |

Số món mỗi lượt cố định, nên đứng lâu không cày được điểm. Bỏ giữa chừng thì `round_end` không gửi điểm.

| Chế độ | Hạt giống | Tính kỷ lục |
| --- | --- | --- |
| **Chuyến chung** | Một hạt cố định, ai cũng cùng bản đồ | Có. Đây là bản đồ cho Thách bạn |
| **Chuyến hôm nay** | Tính từ ngày Việt Nam, cả nước chung một bản đồ | Có |
| **Chơi theo mã** | Mã 7 ký tự, bạn bè gõ vào là cùng bản đồ | Không |

- **Giới hạn của Thách bạn:** link `?c=` hiện chỉ mang game và điểm, không mang hạt giống. Vì vậy mở link thách sẽ vào Chuyến chung. Muốn thách trên bản đồ bất kỳ thì phải thêm hạt giống vào `ShareLink`, tức là cần migration riêng. Bản đầu không cần.
- **Hai bản đồ, một kỷ lục:** Chuyến hôm nay có thể dễ hơn. Trước khi ra mắt phải cho người chơi máy chạy 1.000 hạt giống; điểm trung vị lệch quá 10% so với Chuyến chung thì hạt đó bị loại. Không đạt thì Chuyến hôm nay không tính kỷ lục.
- Bộ sinh phải chứng minh mọi món đều lấy được và về kịp.

**Vì sao 84:** điểm rõ, lượt 3 phút, dễ so. Trừ điểm vì link thách chưa mang hạt giống.

## 5. Màn hình, điều khiển và dung lượng

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Sân | 8 cột × 12 hàng, ô khoảng 48 px, thấy trọn sân, không cuộn | Cùng bản đồ xoay ngang, 12 × 8, ô khoảng 88 px |
| Trên cùng | Điểm, giỏ, đồng hồ nước | Như bên |
| Phần còn lại | Nút "Nước tới đâu?" ở tầm ngón cái | Cột phụ khoảng 300 px: đồ thị con nước, giỏ, nút |
| Điều khiển | Chạm một ô để Chip tự đi, hoặc kéo để lái | Mũi tên hoặc WASD; Space xem nước; chuột bấm ô |

- Xoay bản đồ giữ nguyên số bước giữa mọi điểm, nên điểm trên điện thoại và máy tính so được với nhau.
- Bờ đất vẽ cong nối liền, không lộ ô vuông. Độ cao phân biệt bằng **cả màu lẫn hoa văn**, để người khó phân biệt màu vẫn chơi được.
- Nút từ 44 px, chữ từ 14 px. Tôn trọng "giảm chuyển động". Rời tab thì nước dừng.

**Dung lượng ước tính** (đã nén gzip):

| Phần | Cỡ | Căn cứ |
| --- | --- | --- |
| Mã, hình vẽ bằng code và tiếng | 45–60 kB | Chip Khám Phá Cơ Thể 56 kB, Chip Phóng Tàu 53 kB |
| Bộ dùng chung | 24 kB | Đo `g9k`, `shell`, `fx`, `chip-kit`, `chip-coach` |
| Font đã có | tối đa 56 kB | Sáu file trong `chip-courier/fonts` |
| Phụ kiện đang mặc | dưới 5 kB | Mỗi SVG khoảng 1 kB |
| **Tổng** | **khoảng 130–145 kB** | Mục tiêu của skill là dưới 1 MB |

## 6. Làm đẹp trong một đợt: 78

- **Thuận:** 2D canvas, một cảnh, có sẵn hình Chip và phụ kiện, không cần thư viện.
- **Khó:** nước dâng phải mượt và đọc được ngay; bờ đất tự nhiên phải đẹp mà vẫn rõ đường; Chip nhìn từ trên xuống phải vẽ mới, còn phụ kiện hiện được vẽ khớp với hình Chip trong Garage nên phải canh lại.
- Bảng màu: nước `#1F7A8C`, lạch sâu `#0F4C5C`, bùn `#A47551`, gò `#D9B26F`, lá đước `#3A7D44`, Chip và nút `#F97316`, nền `#FFF7ED`.

### Kiến thức có thật

| Ý | Nguồn | Mức chắc chắn |
| --- | --- | --- |
| Rừng ngập mặn Cần Giờ: khu dự trữ sinh quyển, đề cử năm 2000, 75.740 ha | [UNESCO](https://www.unesco.org/en/mab/can-gio-mangrove) | Đã đọc trang |
| Hạt đước nảy mầm ngay trên cây mẹ rồi mới rụng | [Wikipedia, *Rhizophora apiculata*](https://en.wikipedia.org/wiki/Rhizophora_apiculata) | Đã đọc; cần thay bằng nguồn chuyên ngành |
| Cần Giờ có bán nhật triều; một nghiên cứu năm 2018 đo biên độ 2,1 m ở một con lạch | [David và cộng sự](https://borea.mnhn.fr/sites/default/files/pdfs/David_ECSS2018%20.pdf) | Chỉ đọc qua kết quả tìm kiếm |
| Trên bãi cát Cần Giờ, dây thừng chiếm 20,18% và túi nhựa 14,46% số nhựa thu mẫu | [Nghiên cứu rác biển Cần Giờ](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........572f284d456fad454e19e6648b1e5376) | Chỉ đọc qua kết quả tìm kiếm |

- Độ cao hợp với cây đước **chưa có nguồn**. Phải tìm và để tiến sĩ kiểm trước khi viết luật trồng cây.
- Trong game có một câu an toàn: "Ngoài đời, đừng tự ra bãi bồi khi nước đang lên."
- Nói rõ game là mô hình đơn giản, không góp cây hay dọn rác thật (luật "Không nói quá").

## 7. Điều gì làm điểm đổi, và nên làm gì thay

Giữ nguyên các mục khác, G đạt 70 khi **Nhu cầu từ 73** hoặc **Khoảng trống từ 67**. Số liệu hiện có không đỡ được mức nào trong hai mức đó.

Đề nghị, theo thứ tự:

1. **Chờ số liệu của Mê cung Giáng Sinh.** Game ra ngày 19/12, nên mốc 21 ngày của cổng 5 là 09/01/2027. Hiện 5 lượt bắt đầu và 0 lượt xong: nên xem người chơi dừng ở màn nào trước khi làm game mê cung thứ hai.
2. **Thử đưa 2 đến 3 game mê cung sẵn có lên kệ.** Ứng viên: Dash Heroes: Labyrinth, Burrow Blitz, Maze Madness Adventure. Phải chơi thử trên điện thoại trước. Rẻ hơn làm game mới, và đúng việc chính của cổng là tuyển chọn (luật P1).
3. **Chấm lại sau 09/01/2027.** Nếu Mê cung Giáng Sinh bị gỡ, có thể xét "Chip Và Con Nước" như bản **thay thế** chứ không phải game thêm.

## 8. Quyết định của chủ dự án

1. **Làm hay chờ:** vẫn làm, ghi ngoại lệ (24/12/2026).
2. **Phụ kiện của Chip trong game:** chưa quyết. Luật ở tài liệu 44 còn hiệu lực, nên bản đầu Chip chỉ đeo khăn xanh.
