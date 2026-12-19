# Game Tester: Hùng, phụ huynh và trưởng nhóm bạn cũ

- Ngày kiểm tra: 17/12/2026, trên https://game9khub.vercel.app
- Vai: Hùng, 35 tuổi, chơi game lâu năm, có con 9 tuổi. Muốn một chỗ chơi an toàn cùng con và rủ nhóm bạn cũ chơi chung.
- Thiết bị giả lập: điện thoại 390×844 và laptop 1440×900 (Playwright Chromium, deviceScaleFactor 1, chế độ khách, không đăng nhập).
- Ảnh chụp nằm trong `/tmp/claude-0/s/861279657992/scratchpad/tester-hung/` (thư mục tạm, có thể bị xóa). Tên ảnh ghi trong ngoặc.
- Ký hiệu: **[QS]** là quan sát trực tiếp trên trang, **[SĐ]** là suy đoán hoặc cảm nhận của vai Hùng.

---

## 1. Tóm tắt 5 dòng

1. **Điểm hào hứng tổng: 6/10.** Kho 305 game HTML5 nhìn sạch, đẹp, vào là chơi; trang Phụ huynh là trang tốt nhất site. [QS + SĐ]
2. **Lỗi nặng nhất về an toàn:** cuối trang chủ có dải "Game đáng chờ (Sắp ra mắt)" và menu có mục "Game PC/console". Mục này lấy dữ liệu IGDB, trong đó có game gắn chủ đề **"Khiêu dâm"** (Maid Envy, The Lewd Knight, Wild Life, Witches Craft), và trang Maid Envy còn gợi ý tiếp sang game người lớn. Từ trang chủ chỉ cần 1 chạm là tới. [QS]
3. **Cho con dùng?** Hùng sẽ cho con chơi kho 305 game, nhưng chỉ khi ngồi cạnh con. Hùng chưa yên tâm để con tự chơi khi mục Game PC/console vẫn còn. [SĐ]
4. **Rủ nhóm bạn?** Chưa rủ. Khách chưa đăng nhập vào Nhóm bạn, Nhóm gia đình hay Bản đồ 9K đều chỉ thấy một dòng "Đăng nhập", không có ví dụ hay ảnh minh họa. Site chưa có cách chơi cùng lúc với bạn qua mạng: "chơi chung" hiện chỉ là đua XP theo tuần hoặc hai người chung một máy. [QS + SĐ]
5. **Hướng game theo mùa và XP nhóm là đúng** (sự kiện Giáng Sinh 14 ngày đã có lịch và luật rõ ràng). Nhưng muốn Hùng rủ bạn thì cần một bảng nhóm xem được trước khi đăng nhập và một mục tiêu chung của cả nhóm, chứ không chỉ bảng xếp hạng. [QS + SĐ]

---

## 2. Bảng từng trang

Thời gian tải đo từ máy chủ đám mây, chưa phải mạng 4G thật. Mỗi ô ghi DOMContentLoaded / load, tính bằng mili giây, theo thứ tự điện thoại rồi laptop.

| Trang | Điểm | Thích gì | Chán / khó hiểu | Lỗi (ảnh) | Thời gian tải (ms) |
|---|---|---|---|---|---|
| `/` | 6/10 | Đẹp, nhiều màu, có không khí Giáng Sinh. "Game chọn hôm nay" có nút Chơi ngay to. Có dải "Hai người chơi chung một máy" ghi rõ là cho ba mẹ với con, dải "Giải trí 5 phút" và "Rèn trí nhớ". [QS] | Màn hình đầu không có dòng nào nói về an toàn (không cờ bạc, không chat, giới hạn giờ); thông tin này phải tìm ở footer. Các dải game gợi ý có game 12+ (Boxing Stars, Demolition Derby Life, 12 MiniBattles, Merge Battle Tactics, Knights vs Dragons, Car Defender) mà khách không tắt được. [QS] | Cuối trang có dải "Game đáng chờ" dẫn sang game PC không chơi được, trong đó có LSD: Revamped (kinh dị) và Maid Envy (khiêu dâm) (`home-upcoming-d.png`). Ảnh nền `/login-bg.webp` là cảnh **The Witcher 3** (Geralt đeo hai thanh kiếm), một game 18+, có rủi ro bản quyền (`login-bg.png`). Console báo lỗi 429 Too Many Requests. Trên laptop, các ô lớn đầu trang không có chữ tên game (`home-d.png`). [QS] | 303/775 · 208/782 |
| `/friends` | 3/10 | Lời hứa rõ: "Không nhắn tin, không ai thấy thời gian chơi của bạn". [QS] | Khách chỉ thấy một ô "Đăng nhập", không có bảng mẫu, ảnh minh họa hay ba bước bắt đầu. Hùng không hiểu được giá trị của nhóm để đi rủ bạn. Trên laptop, mục Nhóm bạn bị giấu trong menu ☰. [QS] | Không có lỗi kỹ thuật (`friends-d.png`, `friends-m.png`) | 597/709 · 131/282 |
| `/family` | 3/10 | Mô tả đúng nhu cầu: "Đua XP mỗi tuần, gửi game cho nhau, ba mẹ đồng hành với con". [QS] | Giống trang Nhóm bạn: chỉ có nút Đăng nhập. | Lỗi chữ: trang Nhóm gia đình ghi "Đăng nhập để tạo hoặc vào **nhóm bạn**" (`gp_family.png`) [QS] | ~744 (laptop) |
| `/universe` | 2/10 | Ý tưởng hành tinh của nhóm hấp dẫn, có câu về quyền riêng tư. [QS] | Khách không thấy bản đồ, cũng không có ảnh xem trước. Menu không có mục "Bản đồ 9K"; Hùng chỉ vào được nếu gõ đúng đường dẫn. Không tìm thấy link `/universe/<id>` nào (trang, menu và sitemap đều không có). [QS] | (`universe-m.png`) | 528/671 · 665/736 |
| `/about` | 7/10 | "10 điều làm nên Game9K" ngắn và thẳng: không cờ bạc, khoảng 300 game chọn từ hơn 20.000, không chat, giới hạn giờ. [QS] | Nửa dưới viết cho nhà đầu tư (doanh thu, Launchpad), không cần với phụ huynh. Câu "Studio đã đưa được kế hoạch từng phiên bản lên Launchpad" mâu thuẫn với trang `/launchpad` ghi "Chưa có kế hoạch nào được mở". [QS] | Nền là ảnh The Witcher 3 (`about-d.png`, `login-bg.png`) [QS] | 530/607 · 126/257 |
| `/parents` | 9/10 | Trang tốt nhất site. Có 4 bước bắt đầu, trả lời đủ "chơi gì, bao lâu, ai liên lạc được, biết gì về con". Trung thực ở chỗ nói rõ "chúng tôi chưa chơi hết từng game" và "game nhà phát hành có thể có quảng cáo". Có nút "Báo một game". [QS] | Trên laptop, nội dung chỉ chiếm một cột hẹp ở giữa. Trang không nhắc tới mục Game PC/console, nơi có game người lớn. [QS] | (`parents-d-full.png`) | 439/528 · 373/518 |
| `/roadmap` | 3/10 | Có giai đoạn 1 đến 3 rõ ràng. [QS] | Còn sót mục của dự án cũ: "Ra mắt tính năng **so sánh giá thời gian thực**", ngày "2025-01-XX", "Chuyển sang Prisma". Phụ huynh hay game thủ đọc sẽ thấy khó hiểu và thiếu chuyên nghiệp. Tiêu đề tab là tiêu đề chung của site. Không có dòng nào về nhóm bạn, vũ trụ 9K hay chơi nhiều người. [QS] | (`roadmap-d.png`) | 588/714 · 205/305 |
| `/daily` | 6/10 | Thử thách ngày rõ (chơi 3 lượt mySolar, +20 XP). Chuỗi ngày có ngày nghỉ tự động. Nhắc lúc 19:00 nhẹ nhàng, không gửi email. [QS] | Bảng "Cách kiếm XP" có hai phần chồng nhau: phía trên có giới hạn mỗi ngày, phía dưới lại thêm "Bắt đầu chơi +5, Hoàn thành game +30, Viết đánh giá +10" không ghi giới hạn. Người đọc không biết phần nào đúng. [QS] | (`daily-m.png`) | 512/647 · 125/253 |
| `/events` + `/events/christmas-2026` | 7/10 | Lịch 14 ngày, luật điểm rõ (+100 hoàn thành, +10 mỗi lượt, tối đa +50). Ghi "Không giải thưởng, không mất phí, không cá cược". Có nút tắt tuyết rơi. Đã có lịch Tết Đinh Mùi 2027. [QS] | Khách không xem được "Bảng nhóm bạn". Chưa có mục tiêu chung cho cả nhóm. [QS] | (`events-m.png`, `gp_events_christmas_2026.png`) | 151/285 · 164/263 |
| `/play/g9k-xe-ui-tuyet` (3D, game của Game9K) | 7/10 | Đồ họa 3D dễ thương (cáo, gấu, thỏ, ếch). Có màn chọn phi công, trùm Oni-Dozer, nâng cấp và cần điều khiển ảo trên điện thoại. Vừa mở game, khách đã được cộng XP (thanh "Cấp độ 1 · 5 XP"). [QS] | Màn hướng dẫn trên laptop có quá nhiều chữ chồng lên mô hình 3D (`play-g9k-xe-ui-tuyet-d.png`). Bảng điểm là "bạn và 3 phi công máy": đối thủ là máy, không phải bạn bè. Phần tóm tắt còn sót câu tiếng Anh "3D snow plow game.". Ô "Nguồn dữ liệu" ghi "game chạy từ máy chủ của nhà phát hành", mâu thuẫn với dòng ngay dưới "Game do Game9K làm". [QS] | Trên laptop, chữ "Cực quang" ở thanh trên đè lên đồng hồ "2:36" (`snow-d-2.png`). Trên điện thoại, thanh nâng cấp bị cắt ở mép phải (`snow-m-2.png`). Tốc độ khung hình đo được 4–8 fps, nhưng máy test không có GPU nên con số này không phản ánh máy thật. Phím WASD giả lập có thể chưa tới được game (sau vài giây "Tuyết đã dọn" vẫn là 0%), cần thử lại tay trên máy thật. [QS + SĐ] | 485/1120 · 342/678 |
| `/play/cut-the-rope-2` (GamePix) | ?/10 | Phần quanh game đầy đủ: toàn màn hình, tải lại, game ngẫu nhiên, hỗ trợ người mù màu, phím tắt. [QS] | Phần tóm tắt bằng tiếng Anh. "Chơi tiếp" sau một game giải đố lại là Princess Nail Art, nghe không liên quan. [QS] | Khung GamePix hiện màn chờ ghi **"TenTrix – OK, PLAY NOW!"** chứ không phải Cut the Rope 2 (`play-cut-the-rope-2-m.png`). Có thể vì proxy của môi trường test chặn `api.gamepix.com`, nên **chưa kết luận** là lỗi thật. Khung nhúng còn tải `googletagmanager.com` và `iubenda.com` (theo dõi và cookie bên thứ ba). Không xác minh được có quảng cáo hay không vì proxy chặn các host GamePix. [QS + SĐ] | 146/308 · 163/413 |
| `/games?category=girls` | 6/10 | Ảnh bìa đều hợp trẻ em: thú cưng, nấu ăn, váy áo (`cat-girls-d-2.png`). [QS] | Đường dẫn ghi "girls" là định kiến giới (giao diện hiển thị "Thời trang & trang điểm"). Danh mục lẫn game nấu ăn hoặc mô phỏng: Burger Restaurant Simulator 3D, Yummy Toast, Cooking Korean Lesson, Diamond Painting. Có nhiều game chủ đề cưới và cặp đôi (Anime Couple Dress Up, Royal Couple Halloween Party, Mermaid Wedding World, Model Wedding); không xấu, nhưng nhiều với trẻ 9 tuổi. [QS + SĐ] | — | 1142/1686 (laptop) |
| `/games?category=adventure` | 7/10 | Phần lớn là mô phỏng nhẹ nhàng: ngựa, máy bay, siêu thị, sở thú. [QS] | Knights vs Dragons Battle Simulator (12+), Bad Cat Simulator. Còn lại không có gì đáng lo. [QS] | — | 1062/1243 (laptop) |
| `/play/studio-dda3…` "campus 3D 4.0.0" (thấy ở mục Đua xe) | 1/10 | — | Trông như bản thử của studio bị đưa lên kệ: tên có số phiên bản, tóm tắt chỉ là "campus 3D 4.0.0 đua xe". Không chơi thử được vì proxy chặn host `khanh-campus-3d.vercel.app`. [QS] | (`gp_play_studio_dda3ef34_52d8_4447_b0f4_9536d464b522.png`) | ~491 (laptop) |
| `/terms`, `/privacy` (đọc lướt) | 7/10 | Viết dễ hiểu. Có nhắc Nghị định 147. Nói rõ khách chơi thì dùng mã ngẫu nhiên, không có tên hay email. [QS] | Cả hai trang ghi "đang chờ luật sư rà soát". Trung thực, nhưng phụ huynh khó tính sẽ chưa yên tâm. [QS] | — | 814 / 576 (laptop) |
| Trợ lý "Hỏi Chip chơi gì" | 7/10 | Có các lựa chọn nhanh "Cho bé chơi", "Hai người một máy", "Chỉ có 5 phút". Ghi "Chỉ lưu trên thiết bị này". [QS] | Chưa thử gửi câu hỏi (theo giới hạn không gửi form). [QS] | (`chip-m.png`) | — |

Không trang nào bị trượt ngang trên cả 390 px lẫn 1440 px [QS].

---

## 3. Kiểm duyệt nội dung

### 3.1. Game bài và cờ bạc
- Đã quét tên của **305 game** trong 11 danh mục [QS]. **Không thấy** game bài, poker, solitaire, mạt chược, casino, slot, vòng quay, tài xỉu hay lô đề.
- Ludo Legend và Snakes and Ladders có tung xúc xắc nhưng là cờ bàn gia đình, không phải cờ bạc. Speed Pool King và Pool Mania là bi-a thể thao. Cả bốn game đều ổn [SĐ].

### 3.2. Nội dung không phù hợp với trẻ 9 tuổi

| Mức | Tên | Đường dẫn | Lý do |
|---|---|---|---|
| **Nghiêm trọng** | Maid Envy | `/game/maid-envy` (có trên dải trang chủ) | Trang ghi "Chủ đề: **Khiêu dâm**". Mục "Game tương tự" dẫn tới Naked Story, Succubus Waifu, Karryn's Prison, Super Seducer 3, Booty Calls, Uncle Neighbor [QS] |
| **Nghiêm trọng** | The Lewd Knight | `/game/the-lewd-knight` (trang 1 của `/pc/upcoming`) | Gắn chủ đề Khiêu dâm, tên cũng gợi dục [QS] |
| **Nghiêm trọng** | Wild Life, Witches Craft | `/game/wild-life`, `/game/witches-craft` | Gắn chủ đề Khiêu dâm [QS] |
| Cao | LSD: Revamped | `/game/lsd-revamped` (có trên dải trang chủ) | Chủ đề Kinh dị, tên là tên một loại ma túy [QS] |
| Cao | Ill, Shadow Seeker, They Are Here: Alien Abduction Horror, They Speak From the Abyss | `/game/...` trong `/pc/upcoming` | Chủ đề Kinh dị [QS] |
| Cao | Blossoming Yandere, Lost Viking: Kingdom of Women | `/pc/upcoming` | Tên gợi nội dung người lớn hoặc bạo lực. Chưa mở trang chi tiết [SĐ] |
| Trung bình | The Wolf Among Us 2, Squadron 42, Zaos ("Chém giết / Đối kháng đường phố") | dải trang chủ | Game PC dành cho người lớn hoặc bắn súng. Không chơi được trên Game9K, nên đặt ở trang chủ chỉ gây nhiễu [QS] |
| Trung bình | Ảnh nền The Witcher 3 | `/login-bg.webp` (trang chủ, `/about`) | Game 18+, ảnh có thể có bản quyền, lệch với hình ảnh cổng game gia đình [QS: nhận diện bằng mắt] |
| Thấp | Boxing Stars, Demolition Derby Life, 12 MiniBattles, Merge Battle Tactics, Knights vs Dragons Battle Simulator, Car Defender | `/play/i6dn1ac5j`, `/play/demolition-derby-life`… | Đã gắn nhãn 12+ và hiện trên trang chủ. Đúng chính sách (trang chủ chỉ không đề xuất game 16+), nhưng khách không có chế độ trẻ em để ẩn các game này [QS] |
| Thấp | campus 3D 4.0.0 | `/play/studio-dda3ef34-52d8-4447-b0f4-9536d464b522` | Bản thử của studio, chưa đạt chuẩn tuyển chọn [QS] |

Ghi chú: 4 game khiêu dâm và 5 game kinh dị kể trên tìm được khi chỉ quét **72 game của 2 trang đầu** trong tổng số 500 game ở `/pc/upcoming` (14 trang). Các trang sau rất có thể còn nữa [SĐ]. Ảnh bìa và ảnh chụp màn hình từ `images.igdb.com` bị proxy chặn nên tôi không xem được ảnh; người dùng thật sẽ thấy các ảnh này [QS].

---

## 4. Top 10 việc cần làm để nhóm bạn và gia đình cùng chơi (xếp theo tác động)

1. **Gỡ ngay dải "Game đáng chờ" khỏi trang chủ và mục "Game PC/console" khỏi menu**, hoặc ít nhất lọc bỏ mọi game IGDB có chủ đề Erotic, Horror hoặc nhãn M/AO. Sau đó đặt cổng tuổi cho phần này. Đây là thứ duy nhất khiến Hùng nói "không" khi được hỏi có cho con dùng không.
2. **Thay ảnh nền The Witcher 3** bằng ảnh tự làm hoặc có giấy phép, hợp với cổng game gia đình.
3. **Cho khách xem trước Nhóm bạn, Nhóm gia đình và Bản đồ 9K:** một bảng xếp hạng mẫu, một hành tinh mẫu và 3 bước bắt đầu. Thêm "Bản đồ 9K" vào menu, và trên laptop đưa "Nhóm bạn" ra thanh điều hướng thay vì giấu trong ☰.
4. **Chơi cùng lúc với bạn qua link:** mở phòng, gửi link Zalo, cả nhóm cùng vào một trận hoặc cùng đua một bảng điểm trực tiếp. Bắt đầu bằng game của Game9K (Xe ủi tuyết hiện chỉ có 3 đối thủ máy). Đây là lý do lớn nhất để nhóm bạn cũ quay lại [SĐ].
5. **Mục tiêu chung cho cả nhóm trong mỗi mùa**, ví dụ "cả nhóm dọn 1 triệu m³ tuyết". Cách này giúp bố và con 9 tuổi góp sức như nhau thay vì bố luôn thắng [SĐ].
6. **Có "Chế độ trẻ em" ngay cả khi chưa đăng nhập:** một công tắc ở đầu trang để ẩn game 12+ và bỏ phần game PC. Thêm một dải "An toàn" ngay màn hình đầu trang chủ (không cờ bạc, không chat, giới hạn giờ, link tới /parents).
7. **Dọn chữ và dữ liệu sai:** gỡ các mục của dự án cũ và ngày "2025-01-XX" ở /roadmap; sửa "nhóm bạn" thành "nhóm gia đình" ở /family; gộp bảng XP ở /daily; sửa câu về Launchpad ở /about; sửa ô "Nguồn dữ liệu" của game Game9K; dịch các phần tóm tắt tiếng Anh.
8. **Gỡ "campus 3D 4.0.0" khỏi kệ.** Chuyển game nấu ăn khỏi danh mục "Thời trang & trang điểm". Đổi đường dẫn `category=girls` sang tên trung tính.
9. **Đánh dấu rõ game "Hai người một máy" cần bàn phím**, để người dùng điện thoại không mở nhầm. Thêm cách lọc "chơi được trên điện thoại".
10. **Xe ủi tuyết:** sửa chữ đè lên đồng hồ, rút gọn màn hướng dẫn trên laptop, cho thanh nâng cấp trên điện thoại vừa màn hình. Ghi rõ với phụ huynh là game của nhà phát hành có tải công cụ theo dõi của bên thứ ba (Google Tag Manager, iubenda).

---

## 5. Ý kiến về game theo mùa, XP nhóm, hành tinh nhóm, nhiều người chơi, 3D nhẹ và AI

- **Game theo mùa, tích XP theo nhóm:** Hùng thích [SĐ]. Sự kiện Giáng Sinh đã có khung tốt: 14 ngày, hoàn thành 10 ngày là có huy hiệu, nghỉ vài ngày không mất gì, không cá cược [QS]. Là phụ huynh, Hùng **không muốn FOMO kiểu "lỡ là mất"**; luật hiện tại (10/14 ngày, có ngày nghỉ) đã đúng hướng, nên giữ. Để thành "chuẩn mới" cần thêm: điểm của cả nhóm, huy hiệu theo nhóm, và một trang kết mùa có thể chia sẻ ("Nhóm Hội cựu A2 dọn được … trong mùa Giáng Sinh"). Bảng xếp hạng chỉ là bước đầu. [SĐ]
- **Hành tinh của nhóm:** ý tưởng hay để giữ chân người chơi lâu dài (nhóm có "nhà" chung), nhưng **khách hiện không thấy gì** nên không đánh giá được [QS]. Đề xuất: hành tinh lớn dần theo XP mùa của cả nhóm, và có thể chia sẻ ảnh hành tinh qua Zalo [SĐ].
- **Chơi chung nhiều người:** đây là **chỗ thiếu lớn nhất** [QS]. Hiện chỉ có đua XP không đồng bộ, link thách đấu (chưa thử được vì cần đăng nhập và không tạo link) và game hai người một máy. Nhóm bạn cũ cần một tối thứ Sáu cùng vào một phòng. Không cần chat: dùng biểu tượng cảm xúc có sẵn là đủ và vẫn an toàn cho trẻ [SĐ].
- **3D nhẹ:** Xe ủi tuyết cho thấy Game9K làm được 3D dễ thương, chạy trong trình duyệt và tải dưới 1,2 giây ở môi trường test [QS]. Nên dùng game này làm game "chủ soái" của mùa đông và cho cả nhóm cùng dọn một hành tinh [SĐ].
- **AI:** Chip có các lựa chọn nhanh "Cho bé chơi" và "Hai người một máy", hướng đi này hợp lý [QS]. Với trẻ em, nên để AI chỉ **gợi ý game**, không trò chuyện tự do, và không dùng AI để tạo nội dung hiển thị cho trẻ khi chưa có người duyệt [SĐ]. "Theo trend AI" không phải điều khiến Hùng hào hứng; điều khiến anh hào hứng là chơi cùng bạn và cùng con [SĐ].

---

## 6. Những gì không kiểm được

- Mọi tính năng cần đăng nhập: tạo hoặc vào nhóm, bảng nhóm, "Cho ba mẹ đồng hành", gửi game cho con, giới hạn 60/180 phút, khóa game quá tuổi, link thách đấu, hành tinh và `/universe/<id>` (không tìm thấy link công khai nào).
- Quảng cáo bên trong game nhà phát hành: proxy của môi trường test chặn `api.gamepix.com`, `games.assets.gamepix.com`, `games.builds.gamepix.com`, `www.htmlgames.com`, `images.igdb.com`, `www.googletagmanager.com`, `cdn.iubenda.com`, `cs.iubenda.com`, `www.sketchupbox.com` và `khanh-campus-3d.vercel.app`. Vì vậy không thấy được game GamePix chạy thật, cũng không biết màn chờ "TenTrix" có phải lỗi thật hay không.
- Hiệu năng 3D thật: máy test không có GPU. Cần đo lại trên điện thoại tầm trung.
- Gửi câu hỏi cho Chip, tìm kiếm và gửi đánh giá: không làm, theo giới hạn không gửi form.
- Mới quét 2/14 trang của `/pc/upcoming`. Ảnh bìa IGDB không tải được nên chưa xem được ảnh.
