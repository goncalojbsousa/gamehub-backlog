# 125 · Chip thiết kế vườn

Ngày: 24/12/2026. Game tự làm, `public/g/chip-garden-design/`, mã `g9k-chip-garden-design`. Nguồn kiến thức: [125b](125b-nguon-thiet-ke-vuon.md).

**Trạng thái:** đã làm xong bản chơi được, chờ chủ dự án duyệt. Migration `20270201090000_own_game_chip_garden_design` **chưa áp lên Supabase**. Hai việc còn thiếu: chơi thử game đối thủ để so (mục 6) và tiến sĩ xác nhận kiến thức (125b).

## 1. Cổng 1: vì sao làm game này

Chấm trước khi viết mã. **G = 73,0, qua ngưỡng 70.**

### Bằng chứng ủng hộ

Số đọc trực tiếp trên trang của từng cổng ngày 24/12/2026:

| Game | Loại | Số liệu |
| --- | --- | --- |
| [Cozy Garden Design](https://poki.com/en/g/cozy-garden-design) (Poki) | **Đúng loại: trang trí vườn** | 52.680 phiếu, 89% thích |
| [Cozy Room Design](https://poki.com/en/g/cozy-room-design) (Poki) | Trang trí phòng | 432.572 phiếu |
| [Decor Life](https://poki.com/en/g/decor-life) (Poki) | Sắp đồ trong phòng | 247.939 phiếu |
| [My Cozy Home](https://poki.com/en/g/my-cozy-home) (Poki) | Trang trí nhà | 134.474 phiếu |
| [Designville](https://www.crazygames.com/game/designville-merge-design) (CrazyGames) | Ghép vật rồi trang trí | 23,2 triệu lượt chơi |
| [Open House](https://www.crazygames.com/game/open-house) (CrazyGames) | Ghép vật rồi trang trí | 10,8 triệu lượt chơi |

- Game xây dựng thư thả trên máy tính cũng có người mua: Tiny Glade bán khoảng 616.000 bản trong tháng đầu, thời gian chơi trung vị hơn một giờ ([GameDiscoverCo](https://newsletter.gamediscover.co/p/how-tiny-glade-built-its-way-to-600k), đọc qua trích đoạn).
- YouTube Playables: game Simulation có trung vị 259.000 lượt chơi, Brain & Puzzle 68.000 ([Playables Radar](https://playablesradar.com/), bên thứ ba).
- Trong 2.177 game của `playcombo-games.json`, không game nào cho tự thiết kế vườn. Các game có chữ garden, flower, farm là ghép 3, tìm đồ vật, mạt chược.

### Bằng chứng chống lại

- **Chưa có số nào cho phần "đúng cây, đúng chỗ, qua các mùa".** Các game trên vui nhờ trang trí tự do. Phần làm cho game này khác biệt cũng là phần chưa ai chứng minh.
- Trang trí vườn yếu hơn trang trí phòng khoảng tám lần trên Poki.
- Hai game gần về ý "phủ xanh, xếp cho hợp chỗ" trên CrazyGames còn nhỏ: Desert to Forest khoảng 1.500 phiếu (mới ra 12/2026), Island Builder 1.385 phiếu.
- Số của Game9K chưa giúp được gì: Chăm Ruộng Lúa và Vườn Đậu lên kệ ngày 23/12, tới lúc chấm chưa tới 5 lượt mở mỗi game.
- Không đo được nhu cầu tìm kiếm ở `/search`.

### Điểm

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 76 | Có game đúng loại với số phiếu thật. Trừ vì cơ chế mùa chưa có bằng chứng |
| Khoảng trống kho (0,25) | 72 | Không game nào cho sắp đặt vườn. Trừ vì chủ đề cây và mùa mặn đã có trong kho |
| Điểm, kỷ lục, Thách bạn (0,20) | 72 | Điểm một năm so được, có đề chung mỗi ngày. Trừ vì có trần 1.000 |
| Làm đẹp trong một đợt (0,15) | 68 | Kho đã có three.js. Trừ vì phải dựng 19 loài cây |

G = 0,40·76 + 0,25·72 + 0,20·72 + 0,15·68 = 30,4 + 18 + 14,4 + 10,2 = **73,0**.

**Điểm này không chắc chắn.** Đây là đánh giá, không phải số đo. Người chấm khắt khe hơn (Nhu cầu 70, Khoảng trống 65) sẽ ra 68,9 và trượt.

## 2. Khác ba game cây đã có

| | Người chơi làm gì | Chọn chỗ trồng | Tự sắp đặt |
| --- | --- | --- | --- |
| [Chip Trồng Vườn Đậu](84-pea-garden.md) | Lai đậu qua các vụ để tìm quy luật di truyền | Không | Không |
| [Chip Chăm Ruộng Lúa](85-rice-field.md) | Chăm một khóm lúa qua 120 ngày | Không, chỉ chọn vùng | Không |
| Chip lai giống lúa (tài liệu 123, PR #423) | Chọn và lai giống qua mùa ngập, mặn, hạn | Không | Không |
| **Chip thiết kế vườn** | Xếp nhiều loài cây và đồ vườn lên một mảnh đất, rồi xem cả vườn sống qua một năm | **Có, là phần chính** | **Có** |

Phần trùng: mùa mặn ở miền Tây và cây chịu mặn, chịu ngập cũng có trong ruộng lúa và trong game lai giống.

## 3. Cách chơi

1. Chọn một trong năm mảnh đất, hoặc vườn của ngày. Bắt đầu từ đất trống hay một trong hai mẫu gợi ý còn thiếu vài thứ.
2. Chọn cây, chạm ô đất. Mỗi món tốn vài "công" (điểm trong game, không phải tiền). Nút **Xem đất** tô màu nắng, ngập, mặn, khô.
3. Cho mùa mưa về, rồi mùa khô, rồi mùa nóng. Trước mùa khô và mùa nóng chọn mức tưới. Sau mỗi mùa Chip chỉ ra tối đa ba cây đang mệt, lý do và cách sửa; người chơi có thêm 6 công.
4. Tròn một năm thì có điểm và sao. "Làm lại vườn này" giữ nguyên cách xếp để sửa tiếp.

| Mảnh đất | Điều khó |
| --- | --- |
| Vườn nhà | Bên nhà râm, góc thấp đọng nước |
| Sân trường | Sân gạch nóng, có trẻ nhỏ nên không trồng cây độc |
| Vườn ven sông | Ngập mùa mưa, mặn mùa nóng |
| Vườn ven biển | Đất cát khô, muối theo gió |
| Hẻm phố | Tường che nắng gần cả ngày |

Cây ảnh hưởng lẫn nhau: cây lớn che mát ô bên cạnh nên cây ưa bóng sống được dưới tán; ao làm các ô quanh nó bớt khô và bớt mặn; đắp mô giảm ngập và mặn; phủ rơm giữ ẩm. Tưới nhiều giữa mùa mặn làm đất mặn thêm, trừ ô cạnh ao.

- Cây sai chỗ thì vàng và rũ, độ khoẻ thấp nhất là 15, **không bao giờ chết**, và khoẻ lại khi được sửa đúng.
- **Trồng tự do:** không giới hạn công, không điểm, không báo lượt.
- Bố cục học từ các công cụ vẽ vườn nói chung: bản vẽ cạnh cảnh 3D, bảng chọn bên trái, ước tính bên phải. Không chép mã, chữ, hình hay dữ liệu của trang nào.

## 4. Điểm

| Phần | Tối đa | Cách tính |
| --- | --- | --- |
| Cây khoẻ | 350 | Độ khoẻ trung bình cuối năm; dưới 14 cây thì tính theo tỉ lệ |
| Ong bướm ghé | 200 | Số loài khoẻ đang ra hoa trong từng mùa |
| Bóng mát | 150 | Phần sân có bóng cây |
| Tiết kiệm nước | 150 | Lượng tưới so với tưới tối đa |
| Lời nhờ | 150 | Ba lời nhờ của mảnh đất, mỗi lời 50 |

Sao từ 300, 550, 750. Mô phỏng: rải bừa được 180–390, mẫu gợi ý để nguyên được 170–470, máy tìm được 760–830 trên mọi mảnh đất. Không có gì ngẫu nhiên: cùng vườn thì cùng điểm.

- `round_start` khi vào vườn, `round_end(điểm)` đúng một lần khi hết mùa nóng. Lưu bằng `G9K.save` sau mỗi thay đổi, quay lại đúng vườn và đúng mùa.
- 24 trang sổ (19 loài, 5 hiện tượng) gửi qua `G9K.learn`.
- Gợi ý của Chip nằm trong game, không dùng `chip-coach.js`, vì tệp đó chỉ có tiếng Việt và tiếng Anh.

## 5. Kỹ thuật

- three.js r128 (MIT) có sẵn trong `public/g/vendor/`. Mọi mẫu cây, nhà và Chip dựng bằng code trong `models.js`, không tải tệp mẫu.
- **Bản vẽ 2D hiện trước, 3D nạp sau.** Máy không có WebGL, dưới 2 GB RAM hoặc bật tiết kiệm dữ liệu thì chơi trọn game bằng bản 2D. Hình 2D (`sprites.webp`) chụp từ chính các mẫu 3D bằng `tools/images/chip-garden-design-sprites.mjs`; sửa mẫu thì chạy lại.
- Máy dưới 4 GB RAM hoặc dưới 4 nhân thì tắt bóng đổ và khử răng cưa.
- Bố cục kiểm ở sáu cỡ, 12 ngôn ngữ, gồm cả khung game thật trên trang Game9K: 904×660 trên máy tính và 358×592 trên điện thoại.
- Chuyển tab thì dừng vẽ, dừng tiếng, và tạm dừng nếu mùa đang trôi.
- Tải tổng 450 kB cho bản tiếng Việt, gồm cả 3D (mục tiêu dưới 1 MB). Máy đo `own-game-weight.mjs` (CPU chậm 6 lần, **không có GPU**): 15 hình/giây; các game 3D khác của kho đo cùng cách được khoảng 8 tới 23. Khi máy chậm lâu, game tự bớt nét rồi bớt vẽ lại bóng đổ. Mục tiêu 60 hình/giây **chưa được xác nhận trên điện thoại thật**.

## 6. Cổng 2: tự chấm giao diện

**Chưa làm được phần bắt buộc "mở game đối thủ ra chơi".** Trang của Poki và CrazyGames mở được, nhưng tệp game nằm ở `*.gdn.poki.com` và `<tên-game>.game-files.crazygames.com`, cả hai bị mạng của phiên chặn. Đã thử Cozy Garden Design trên Poki và chín game trên CrazyGames; video giới thiệu ở `videos.crazygames.com` cũng bị chặn. Vì vậy **không có nhận xét hơn hay kém nào so với game cụ thể ở đây**, và cổng 2 chưa thể ghi là đạt. Cần mở các host trên cho môi trường, hoặc một người chơi thử Cozy Garden Design rồi đặt cạnh ảnh dưới.

Tự nhận xét từ ảnh của game này:

- **Được:** một phong cách thống nhất, 19 loài phân biệt được bằng mắt, bản vẽ và cảnh 3D khớp nhau, mùa đổi thấy ngay (nước dâng, mưa, đất vàng), không dải trống lớn ở 1440x900.
- **Chưa bằng một game trang trí tốt:** ít món trang trí (chỉ năm loại đồ vườn, không bàn ghế, đèn, hàng rào để chọn), không đổi màu được, không có người đi lại, tán cây khá tròn và giống nhau. Chia đôi màn hình trên điện thoại thì cảnh 3D nhỏ.

Ảnh hai cỡ: [`anh/chip-garden-design/`](anh/chip-garden-design/). Chụp lại: `node tools/games/chip-garden-design-shots.mjs`.

## 7. Chưa kiểm được

- Máy thật và trình duyệt trong Zalo. WebKit chỉ chạy ở CI. Tốc độ 3D trên GPU điện thoại thật chưa đo.
- Người thật chơi thử: độ khó mới chỉ đo bằng máy.
- Mười bản dịch ngoài tiếng Việt và tiếng Anh chưa có người bản ngữ đọc.
- Toàn văn các nguồn (125b).
