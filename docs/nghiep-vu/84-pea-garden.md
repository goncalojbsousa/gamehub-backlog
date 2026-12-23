# 84 · Chip Trồng Vườn Đậu (Pea Garden): lai đậu Hà Lan, học di truyền lớp 12

Trạng thái (22/12/2026): xong bản đầu. **Chủ dự án đã duyệt ảnh và tên** (22/12/2026, phiên cha báo lại). Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu bước đặt ảnh cạnh game top (mục 7). Kiến thức **chờ tiến sĩ xác nhận** (tài liệu [84b](84b-pea-garden-sources.md)); phiên kiểm chứng đã soát 20 câu, 4 câu cần sửa đã sửa.

| | |
| --- | --- |
| Mã game | `g9k-pea-garden`, chơi ở `/play/g9k-pea-garden`, file ở `public/g/pea-garden/` |
| Thể loại | Vườn tự cho hạt (idle) kết hợp giải đố suy luận. Xếp vào `puzzle` |
| Kỹ năng | LOGIC (suy ra kiểu gene), phụ MATH (tỉ lệ, xác suất) |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng. Ký hiệu gene dùng Atkinson Hyperlegible (SIL OFL 1.1), chữ l có đuôi nên không lẫn với chữ I |
| Tên đã duyệt | **Chip Trồng Vườn Đậu** (Chip and the Pea Garden). Đã cân nhắc và bỏ: **Chip Lai Đậu Hà Lan** (Chip Breeds Peas), **Chip Và Hạt Đậu Nhăn** (Chip and the Wrinkled Pea) |

## 1. Cổng 1: Vì sao làm game này

Chủ dự án muốn thêm game tương tự Chip Soi Giọt Nước Màu, dạy Sinh hoặc Hoá của lớp khác, học cơ chế từ các game đông người chơi nhất.

**Cách đọc số liệu.** Mạng của phiên chặn mở trang web, nên mọi con số dưới đây lấy từ trích đoạn kết quả tìm kiếm ngày 22/12/2026, chưa đọc toàn văn. Các nguồn đo khác nhau (người chơi tháng, người chơi ngày, lượt tải), nên thứ tự chỉ để tham khảo, không phải bảng xếp hạng chính thức.

### Mười game đông người chơi

| Game | Con số | Nguồn | Cơ chế học được |
| --- | --- | --- | --- |
| Roblox | 138 triệu người chơi mỗi ngày, quý 3/2026 | [Báo cáo gửi SEC](https://www.sec.gov/Archives/edgar/data/0001315098/000162828026068235/ex991-q32026earningsshar.htm) | Game vườn cây là trò đông nhất từng có ở đây |
| Honor of Kings | hơn 260 triệu mỗi tháng | [Danh sách 2026](https://www.atriarch.com/what-is-the-most-played-game-in-the-world-right-now/) và các trang cùng kết quả tìm kiếm | Trận ngắn, mục tiêu rõ |
| Minecraft | khoảng 212 triệu mỗi tháng (ước tính, hãng không công bố từ 2021) | [Danh sách 2026](https://gaming.16best.net/most-played-games/) | Ghép vật liệu ra thứ mới, tự khám phá |
| Mobile Legends | khoảng 110 triệu mỗi tháng (2025) | [Wikipedia, Moonton](https://en.wikipedia.org/wiki/Moonton) | Trận ngắn |
| Fortnite | 75 tới 110 triệu mỗi tháng, nguồn không khớp nhau | [Pogo](https://www.pogo.com/most-popular-online-games) | Chia theo mùa |
| Free Fire | 90,8 triệu mỗi ngày (2026) | [Singular, dẫn Sensor Tower](https://www.singular.net/blog/top-mobile-games/) | Nhẹ, chạy trên máy yếu |
| Candy Crush Saga | thứ 2 theo số người chơi 2025 (AppMagic) | [Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/mobile-gaming-statistics) | Mỗi màn một mục tiêu, có sao |
| PUBG Mobile | thứ 4 trong cùng danh sách | [Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/mobile-gaming-statistics) | Trận ngắn |
| Royal Match | thứ 5 trong cùng danh sách | [Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/mobile-gaming-statistics) | Sao dùng để thấy khu vườn đẹp lên |
| Block Blast! | thứ 2 về lượt tải tháng 11/2026 | [Singular](https://www.singular.net/blog/top-mobile-games/) | Hiểu ngay, không cần đọc |

### Game cùng thể loại

- **Grow a Garden** (một game trong Roblox): khoảng 21 tới 22 triệu người chơi cùng lúc năm 2025, hơn 10 tỉ lượt vào. Người chơi gieo hạt, thu hoạch, vườn vẫn lớn khi vắng mặt ([PocketGamer.biz](https://www.pocketgamer.biz/robloxs-grow-a-garden-hits-industry-record-213m-concurrent-users-surpassing-pubg-fortnite-and-more), [Tubefilter](https://www.tubefilter.com/2025/08/25/roblox-grow-garden-steal-brainrot-admin-war-record/)). Có nghi ngờ một phần là tài khoản tự động. Đây là bằng chứng mạnh nhất cho chủ đề vườn cây.
- **Poki, trang idle:** My Perfect Hotel, Monkey Mart, Idle Ants, Blumgi Merge đứng đầu ([Poki](https://poki.com/en/idle)). Không có số lượt chơi từng game.
- **YouTube Playables:** Brain & Puzzle 23,6% và Simulation 22,3% lượt chơi ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba, lấy lại từ skill cổng 1). Game này nằm giữa hai nhóm đó.
- **CrazyGames:** puzzle chơi trung bình 21 phút, D1 6,2%; clicker 15 phút, D1 6,6% ([tài liệu CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/), lấy lại từ tài liệu 74).
- **Game về di truyền đã có:** [trò của Đại học bang Arizona](https://askabiologist.asu.edu/genetics-game/), Crazy Plant Shop, cờ bàn Genotype. Không tìm thấy số người chơi, và không có bản tiếng Việt.

### Cơ chế đã chọn

Chỉ học cơ chế, không lấy tên, hình, nhạc hay màn chơi của game nào.

1. **Vườn tự lớn** (nhóm game vườn, idle): cây cho hạt cả khi bạn đang nghĩ, vắng mặt không mất gì.
2. **Ghép hai thứ ra thứ mới** (merge, Minecraft): ở đây là lai hai cây. Kết quả theo quy luật Mendel, không theo may rủi.
3. **Mục tiêu ngắn có sao và sưu tập** (nhóm ghép ba): mỗi lúc một yêu cầu, sổ tay 20 giống thuần chủng.

**Đã bỏ hẳn** những thứ game vườn trên Roblox hay dùng: đột biến ngẫu nhiên đáng giá cao, độ hiếm, cửa hàng đổi hàng theo giờ, bán vật phẩm.

### Điểm đèn xanh

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 80 | Chủ đề vườn cây có kỷ lục người chơi, puzzle và simulation là hai nhóm lớn nhất. Trừ điểm vì chưa có số nào cho riêng game di truyền, và chưa có số của Game9K |
| Khoảng trống kho (0,25) | 88 | Chưa có game di truyền, chưa có game tiếng Việt dạy phần này của lớp 12 |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Như tài liệu 74: công bằng cho người mới, nhưng trần 30 sao làm nhiều người hoà |
| Làm đẹp trong một đợt (0,15) | 80 | Cây đậu vẽ bằng code, mỗi gene đổi một phần của cây |

0,40·80 + 0,25·88 + 0,20·66 + 0,15·80 = 79,2.

**G = 79,2**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Phạm vi kiến thức

Theo Sinh học 12, bộ Kết nối tri thức với cuộc sống. Tên bài lấy từ trích đoạn tìm kiếm ([Loigiaihay](https://loigiaihay.com/sgk-sinh-12-ket-noi-tri-thuc-c1776.html), [Giáo khoa Online](https://giaokhoaonline.com/sinh-hoc-lop-12-ket-noi-tri-thuc/)), **chưa đối chiếu với sách in**.

| Vụ | Nội dung | Bài trong sách | Gene thật của đậu |
| --- | --- | --- | --- |
| 1. Luống đầu tiên | Lai một cặp tính trạng, 3 : 1. Nhân đôi DNA | Bài 8; Bài 1 | A (màu hoa), Le (chiều cao) |
| 2. Hạt vàng hạt xanh | Lai hai cặp, 9 : 3 : 3 : 1. Phiên mã | Bài 8; Bài 2 | R (hình hạt), I (màu hạt) |
| 3. Ba cây bí mật | Lai phân tích để tìm kiểu gene. Dịch mã | Bài 8; Bài 2 | Gp (màu quả non), V (hình quả) |
| 4. Đi cùng nhau | Liên kết, hoán vị gene, trội không hoàn toàn. Đột biến gene | Bài 11; Bài 9; Bài 4 | R và Tl (tua cuốn) |
| 5. Cánh đồng lớn | Tần số allele, tự thụ phấn, giao phấn ngẫu nhiên | Bài 18 | A, V |

## 3. Luật chơi

1. **Chạm vào cây để tưới** và nhận thêm hạt. Vườn cũng tự cho hạt mỗi giây.
2. **Dùng hạt** để nâng giàn leo, đất, nhà kính và mở tới 8 luống. Mọi nút ghi rõ trước và sau.
3. **Lai giống:** chọn hai cây, hoặc chạm một cây hai lần để tự thụ phấn.
4. **Đoán tỉ lệ** trước khi gieo. Đoán đúng được 20 giây sản lượng. Đoán sai không mất gì. Có nút gieo luôn, không đoán.
5. **Đếm 160 cây con**, rồi xếp thành nhóm. Nút "Vì sao?" mở ô Punnett.
6. **Chọn cây con đem trồng.** Cây trội nhìn giống nhau nên nhãn có dấu "?". Bấm "Gieo thử đời con" để biết cây nào thuần chủng, như Mendel đã làm.
7. **Thu hạt đúng loại.** Cây dị hợp chỉ cho một phần hạt đúng loại, giống thuần chủng cho toàn bộ. Vì vậy hiểu di truyền thì vườn chạy tốt hơn.

### Xác suất không phải phần thưởng may rủi

- Số đếm 160 cây lấy ngẫu nhiên theo đúng tỉ lệ, để người chơi thấy số thật lệch lí thuyết một chút. **Số đếm không cho thêm hay bớt thứ gì.**
- Nhóm nào có từ 1/16 trở lên thì luôn có cây để trồng. Nếu một đợt thiếu hẳn một nhóm (khoảng 3 lần trong 100.000 với nhóm 1/16) thì game gieo lại đợt đó.
- Ở vụ 4, nhóm hiếm hơn 1/16 có thể vắng mặt trong một đợt. Phép lai phân tích cho mỗi tổ hợp mới 5%, tức trung bình 8 cây trong 160.
- Ba cây để chọn trong nhóm trội luôn là 1 thuần chủng và 2 dị hợp, theo đúng tỉ lệ lí thuyết. Không phải thử vận may nhiều lần.
- Không nhãn độ hiếm, không giống "quý", không đếm ngược.

## 4. Lượt chơi, sao và nhịp

- **Một lượt là một vụ.** `round_start` gửi ở việc làm đầu tiên, `round_end` gửi khi bấm "Kết vụ này".
- **Điểm là số sao của vụ**, từ 0 tới 30, cao hơn là tốt hơn (DESC). Hạt, công cụ và may rủi không cộng vào điểm.
- Kết vụ được từ 8 sao. Vụ sau mở khi vụ trước đạt 18 sao. Đi lại vụ cũ lúc nào cũng được.

| Đã kiếm, giữ mãi | Để tiêu, hết vụ thì bắt đầu lại |
| --- | --- |
| Sao, giống thuần chủng trong sổ tay (20 giống, mỗi giống thêm 3% hạt) | Hạt, công cụ, luống |

Đo bằng người chơi máy (`node tools/games/pea-garden-sim.mjs`). **Chưa thử với người thật**; người thật sẽ chậm hơn.

| Vụ | Sao | Thời gian đủ sao |
| --- | --- | --- |
| 1 | 30/30 | 6,9 phút |
| 2 | 30/30 | 5,1 phút |
| 3 | 30/30 | 4,4 phút |
| 4 | 30/30 | 5,0 phút |
| 5 | 30/30 | 4,0 phút |

Người mới có thể đạt 30 sao ngay ở vụ đầu, nên không thua người chơi lâu trên bảng tuần. Đánh đổi: nhiều người sẽ hoà nhau ở 30.

**Khi vắng:** vườn cho hạt với nửa tốc độ, tối đa 8 giờ, không mất gì, không thông báo thúc giục. **Lưu** trên máy, khoá `g9k_pea_garden_v1`.

**Chip** không xuất hiện trong game này (tài liệu 43: khi chơi chỉ thấy game).

## 5. Chỗ game đơn giản hoá

Trong game, các ý chính nằm ở sổ tay, trang Gene, với dòng "Đơn giản hoá, chờ tiến sĩ xác nhận".

- **Hoán vị 10% giữa R và Tl** là số của game, để dễ thấy trong 160 cây. Số thật khoảng 1,6% (số đếm năm 1911). Màn hình ghi rõ cả hai.
- **Đoạn mã** ở ba bài nhân đôi, phiên mã, dịch mã là ví dụ, không phải gene thật. Màn hình ghi rõ.
- **Bộ ba của gene Le:** nguồn nói G thành A, alanine thành threonine. Phiên kiểm chứng xác nhận đó là chữ thứ nhất của bộ ba (GC? thành AC?). Chữ thứ ba chưa có nguồn nên game để trống.
- **Mỗi tính trạng một gene.** Ngoài đời còn các gene khác ảnh hưởng.
- **Le với V, và R với Gp** nằm trên cùng nhiễm sắc thể ở đậu thật. Game không bao giờ cho hai cặp này phân li độc lập với nhau.
- **Hình hạt và màu hạt** là tính trạng của hạt, thấy ngay trong quả. Các tính trạng khác phải gieo thành cây mới thấy.
- **Quả thắt** ở đậu có thể do gene P hoặc V. Game dùng ký hiệu V.
- **Tính trạng hoa ở ngọn** của Mendel chỉ có trong bảng số đếm, không chơi được, vì gene Fa còn làm thân dẹt ra.
- **Cây lớn trong vài giây**, mọi giống cho số hạt như nhau, cánh đồng rất lớn và không có chọn lọc.

## 6. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `text.js`: chữ Việt và Anh. `art.js`: cây, hoa, quả, hạt. `scene.js`: khu vườn trên canvas. `game.js`: nút, bảng, lưu, lượt chơi.
- Dưới 300 KB kể cả font, không gọi mạng ngoài. Máy yếu thì tự giảm độ phân giải. Chuyển tab thì tạm dừng.
- Luống cây là nút thật có nhãn đọc màn hình. Tôn trọng `prefers-reduced-motion`.
- Tên game có 12 ngôn ngữ; 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Migration `20270123084000_own_game_pea_garden`: một dòng `GameCuration`. Phiên cha áp lên Supabase sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/pea-garden/`, chụp lại bằng `node tools/games/pea-garden-shots.mjs`.

**Chưa đạt trọn cổng 2:** mạng chặn `poki.com` và `crazygames.com`, nên chưa đặt được ảnh cạnh game top. Người duyệt nên mở [Monkey Mart](https://poki.com/en/g/monkey-mart) và [Idle Ants](https://poki.com/en/g/idle-ants) bên cạnh ảnh của game này.

Tự nhận xét:

- **Được:** cây đậu thay đổi đúng theo từng gene nên nhìn là phân biệt được. Năm vụ có năm bầu trời khác nhau. Cảnh 160 cây tự xếp thành nhóm cho thấy tỉ lệ mà không cần đọc.
- **Còn yếu:** đầu vụ vườn thưa vì mới có hai cây. Hình phẳng, không có chiều sâu như game 3D.

## 8. Việc còn lại

1. So ảnh với game top cùng thể loại (mục 7).
2. Tiến sĩ sinh học đọc tài liệu 84b.
3. Đối chiếu số bài với sách in.
4. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
5. Áp migration sau khi gộp.
