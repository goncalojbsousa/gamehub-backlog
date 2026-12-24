# 106 · Chip Thả Ghim Trái Đất

Trạng thái (23/12/2026): đã vào main (PR #376). Chủ dự án duyệt ảnh, cách ghi bản đồ và tên Denali, theo tin của phiên điều phối. Migration áp sau khi gộp.

| | |
| --- | --- |
| Mã game | `g9k-earth-pin`, chơi ở `/play/g9k-earth-pin`, file ở `public/g/earth-pin/` |
| Môn, tuổi | Địa lý, viết cho trẻ từ 9 tuổi. Mục "Địa lý" mới trong Game giáo dục, cùng hai game lá cờ đã có trên kệ |
| Kỹ năng | MEMORY, phụ LOGIC |
| Mã và hình | Viết mới, 50 bức tranh vẽ bằng code. Mặt Chip và bạn là hình có sẵn của Game9K. Không dùng thư viện. Font SIL OFL 1.1 |
| Dữ liệu bản đồ | [Natural Earth](https://www.naturalearthdata.com), phạm vi công cộng |

Nguồn kiến thức: [106b](106b-nguon-chip-tha-ghim.md).

## 1. Cổng 1: Vì sao làm

Chủ dự án chọn làm game này ngày 23/12/2026. Số liệu lấy từ [nghiên cứu game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md):

- GeoGuessr có hơn 100 triệu người đăng ký ([nguồn](https://www.geoguessr.com/partnerships)).
- WorldGuessr có 41,2 triệu lượt chơi và 592.789 phiếu trên [CrazyGames](https://www.crazygames.com/game/worldguessr), điểm 8,9.
- Kho Game9K chỉ có game lá cờ, chưa có game bản đồ.

G = 0,40·90 + 0,25·80 + 0,20·90 + 0,15·70 = **84,5**. Điểm từng mục là đánh giá, không phải số đo. Chưa có số liệu của chính Game9K.

## 2. Cách chơi

1. Chip đưa một bức tranh và một manh mối về nơi có thật: cảnh vật và khí hậu.
2. Người chơi kéo, phóng to bản đồ rồi chạm để thả ghim. Chạm lại để đổi chỗ. Bấm "Chốt ghim".
3. Bí thì xin thêm manh mối: con vật hoặc điều con người làm ở đó, rồi tên địa danh.
4. Đường nối hiện ra giữa hai chiếc ghim, kèm số km lệch và một điều đáng nhớ về nơi đó.

Năm nơi là một lượt. Không có đồng hồ, không mất mạng.

| Chế độ | Nội dung |
| --- | --- |
| Chuyến đi | 10 chuyến, mỗi chuyến 5 nơi, mở sẵn hết. Chuyến đầu là "Việt Nam quê mình" |
| Đề hôm nay | 5 nơi giống nhau cho mọi người, đổi lúc 0 giờ Việt Nam. Cứ 10 ngày thì mỗi nơi ra đúng một lần. Điểm lần đầu được giữ riêng để so với bạn; chơi lại không đè lên |
| Hai người | Một máy, cùng năm nơi, đổi lượt đi trước. Ghim của người trước được giấu cho tới khi cả hai chốt. Không gửi điểm |

Đề hôm nay tính từ số ngày ngay trong máy, nên không cần mạng và không cần phòng online. Không có chuỗi ngày, không đếm ngược.

## 3. Điểm

- Một nơi tối đa 1.000 điểm: `1000 × e^(−lệch / 2200 km)`. Lệch 500 km được 797, lệch 5.000 km được 103.
- Nơi rộng như Sahara có vùng trúng riêng (`r` trong `places.js`): ghim trong vùng là đủ điểm. Số km hiện ra luôn tính tới điểm giữa.
- Chuyến Việt Nam tính chặt hơn: mẫu số là 260 km.
- Hai manh mối còn tối đa 900, ba manh mối còn 750.
- Khoảng cách tính theo đường ngắn nhất trên mặt cầu.
- Một lượt là một `round_start` và một `round_end` với tổng điểm, tối đa 5.000, **cao hơn là tốt hơn**. Bỏ giữa chừng thì không gửi điểm. Chơi hai người thì không gửi `round_end` (`G9K.together(true)`), nên không có XP.
- Sao: 3 từ 4.000, 2 từ 2.800, 1 từ 1.500.

## 4. Bản đồ và chủ quyền

**Đã làm:**

- **Không vẽ biên giới nước nào.** Công cụ đóng gói không tải lớp biên giới, có test chặn. Nhờ vậy không có "đường lưỡi bò" và không phải chọn bên ở các vùng tranh chấp khác.
- Quần đảo Hoàng Sa và Trường Sa luôn hiện, luôn ghi "(Việt Nam)" ở mọi mức phóng. Đảo nhỏ lấy từ Natural Earth, thêm chấm để nhìn thấy khi thu nhỏ.
- Vùng biển ghi "Biển Đông", bản tiếng Anh ghi "East Sea".
- Tên nước trên bản đồ chỉ có Việt Nam. Còn lại là châu lục và đại dương.
- Trường Sa là một nơi trong chuyến Việt Nam, ghi "Khánh Hoà, Việt Nam".
- Không chọn địa danh ở vùng đang tranh chấp khác.

**Còn cần lưu ý** (chủ dự án đã duyệt như hiện trạng):

1. Cần người am hiểu pháp luật về bản đồ xem trước khi ra mắt. AI không xác nhận được việc này đúng luật.
2. Chấm đảo là chấm minh hoạ, toạ độ gần đúng, chưa đối chiếu bản đồ chính thức của Việt Nam.
3. Núi Denali: từ năm 2025 tên chính thức ở Hoa Kỳ là McKinley. Game đang giữ tên Denali, giống tên vườn quốc gia.
4. Tranh núi Everest có dây cờ nhiều màu, thứ thường thấy ở Himalaya và gốc là cờ cầu nguyện. Game không nói gì về tôn giáo. Muốn bỏ thì chỉ xoá một dòng vẽ.

**Ngân sách tệp bản đồ: 470 kB**, có test.

| Tệp | Nặng | Khi nào tải |
| --- | --- | --- |
| `map/coast.js` | 66 kB nén | lúc mở |
| `map/ground.webp` (2048 px) | khoảng 101 kB | lúc mở |
| `map/ground-fine.webp` (4096 px) | khoảng 277 kB | khi phóng to |

Đóng gói lại bằng `node tools/games/earth-pin-map.mjs <thư mục>`. Tệp nguồn từ hai kho `nvkelso/natural-earth-vector` và `nvkelso/natural-earth-raster`: `ne_10m_land`, `ne_10m_minor_islands`, `ne_50m_lakes`, `ne_50m_rivers_lake_centerlines`, `HYP_50M_SR`. [Điều khoản](https://www.naturalearthdata.com/about/terms-of-use/): phạm vi công cộng, dùng thương mại được, không bắt buộc ghi nguồn; game vẫn ghi ở màn chờ.

## 5. Sổ học tập và Chip gợi ý

- Tìm nơi nào thì sổ trong game ghi nơi đó: tranh, tên, điều đáng nhớ. Có 50 mục, thêm 8 mẹo của Chip (`notes.js`), dưới mức 60 mục của [tài liệu 97](97-chip-goi-y-va-so-tay-hoc-tap.md).
- Mẹo của Chip nói về xích đạo, hai cực, dải khô, núi cao, mùa ngược nhau, đảo xa, bản đồ phẳng.
- Mục gặp được đi vào sổ của game và sổ chung ở `/me/notebook` (`src/data/learn/g9k-earth-pin.json`, sinh bằng `tools/learn/build-notes.mts`).
- **Chip gợi ý:** khi người chơi chưa thả ghim sau 30 giây, hoặc 7 giây nếu hai nơi trước đều lệch xa. Chip hỏi một câu theo loại nơi, ví dụ "Tháng Bảy mà là mùa đông. Vậy nơi này ở phía bắc hay phía nam xích đạo?". Chip không nói tên nơi. Tab "Chip mách" giữ các mẹo và có nút tắt gợi ý.

## 6. Bản lưu

Qua `G9K.load()` và `G9K.save()` ([tài liệu 100](100-ban-luu-toan-cuc.md)). Khoá cũ `g9k_earth_pin_v1` được nhận vào một lần.

- **Lưu gì:** sao và điểm cao nhất từng chuyến, các nơi đã tới, điểm đề hôm nay, và lượt đang chơi dở (`now`). Dưới 3 kB.
- **Mở lại game** là vào đúng nơi đang chơi: đúng manh mối đã xin, hoặc đúng màn đáp án vừa xem. Điểm được tính lại từ toạ độ các ghim bằng chính luật chơi, không tin con số trong bản lưu. Dữ liệu sai thì bỏ phần dở, giữ phần còn lại.
- Đề hôm nay chơi dở thì phải chơi tiếp, không bắt đầu lại được, để điểm lần đầu là điểm thật. Sang ngày mới thì phần dở của đề cũ bị bỏ.
- Ván hai người trên một máy không lưu giữa chừng.
- **`progress`:** tổng số sao × 100 + số nơi đã tới.
- **Lượt chơi:** mở lại lượt dở thì `round_start` ở thao tác đầu tiên, không phải lúc mở trang.
- **Chơi lại từ đầu** ở màn chờ: hỏi lại một lần, xoá sao và lượt dở, giữ điểm cao nhất và sổ. Bấm "Mở lại bản trước đó" để lấy lại.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/earth-pin/`, chụp lại bằng `node tools/games/earth-pin-shots.mjs`.

**So với WorldGuessr trên CrazyGames** (23/12/2026, chỉ xem, không chép). Phiên này xem được ảnh bìa. **Chưa xem được cảnh chơi bên trong**, vì mạng của phiên chặn máy chủ video và bản chạy của CrazyGames.

| | WorldGuessr | Game này |
| --- | --- | --- |
| Bìa | Quả đất phẳng, ghim đỏ, chữ to trên nền tối | Quả đất có núi và bóng, ghim sao, Chip và ba con vật, nền sáng, không chữ |
| Manh mối | Ảnh đường phố thật (theo mô tả của trang) | 50 tranh tự vẽ; con vật hiện ra khi xin thêm manh mối |
| Bản đồ | Chưa xem được | Bản đồ địa hình có núi nổi, thềm biển sáng, sông hồ, xích đạo và chí tuyến có tên |

**Tự chấm: đạt cho phần nhìn thấy được.** Bìa ngang hoặc hơn. Cảnh chơi tôi tự đánh giá là đẹp, nhưng chưa có ảnh đối chứng cạnh bên.

- **Được:** tranh và bản đồ cùng bảng màu; ghim nảy, đường nối chạy dần, số điểm bay lên; bản đồ kéo vòng quanh không có mép; laptop dùng cột bên trái, bản đồ chiếm phần còn lại.
- **Còn yếu:** (1) khi phóng rất gần, nền đất hơi mờ, chỉ bờ biển còn sắc; (2) khung chơi trên điện thoại (357×592) còn khoảng 250 px cho bản đồ; (3) vài con vật chung một dáng đứng; (4) chưa có nhạc nền; (5) chưa có người thật chơi thử.

## 8. Kỹ thuật

- `core.js`: khoảng cách, điểm, đề ngày, dữ liệu lưu. `places.js`: 50 nơi. `art.js`: tranh. `map.js`: bản đồ. `game.js`: màn hình và lượt chơi.
- Bản đồ vẽ sẵn lên một tấm lớn hơn màn hình rồi dời tấm đó khi kéo, chỉ vẽ lại khi dừng hoặc ra ngoài mép. Đứng yên hoặc chuyển tab thì không vẽ.
- Bàn phím: mũi tên dời bản đồ, + và − phóng, Enter thả rồi chốt, C xin manh mối.
- Đo bằng `tools/perf/own-game-weight.mjs`: tải 589 kB (đã gồm bản đồ nét vì chuyến Việt Nam phóng gần), 55 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU. Chưa đo trên điện thoại thật.
- Chữ có tiếng Việt và tiếng Anh. Tên game và tên môn có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/earth-pin.test.ts`, `tests/mobile/earth-pin.test.mjs`, `tools/db-test/own_game_earth_pin.test.sql`.
- Migration `20270127020000_own_game_earth_pin`: một dòng `GameCuration`.

## 9. Việc còn lại

1. Người am hiểu pháp luật về bản đồ xem mục 4.
2. Tiến sĩ xem 106b. Một số chi tiết cảnh vật chưa có nguồn, đã ghi trong đó.
3. Trẻ em thật chơi thử, xem chuyến đầu có quá khó không.
