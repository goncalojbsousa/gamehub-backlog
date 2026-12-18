# Test trải nghiệm người chơi trên game9k.com (18/12/2026)

Đội test thứ hai: chơi thật trên https://www.game9k.com với tư cách khách, đóng 5 vai, mỗi vai một loại máy. Không tạo tài khoản, không gửi form, không gửi lời mời (chỉ mở bảng chia sẻ).

Cách làm: Playwright + Chromium có sẵn trong máy test. Kịch bản chung cho mỗi vai: trang chủ → bấm "Chơi ngay" → tìm game → chơi 4 game (2 nhà làm, 2 đối tác) có bấm vào game và thử toàn màn hình → Game ngẫu nhiên → Thử thách hôm nay → Sự kiện và Mùa Giáng Sinh → Cấp độ → Hành trình Hệ Mặt Trời → mở bảng Chia sẻ → Nhóm bạn → trang 404. Ảnh nằm trong [`anh/`](anh/).

## Giới hạn của lần test này (đọc trước)

- **Máy test chặn một phần mạng.** Các máy chủ `games.assets.gamepix.com`, `games.builds.gamepix.com`, `api.gamepix.com`, `www.htmlgames.com` không vào được. Vì vậy với game đối tác, chỉ kiểm được tới **khung game và màn chờ của nhà phát hành**. Chưa kiểm được game GamePix có chạy hết không, có quảng cáo giữa lượt không. Đã xin mở mạng nhưng chưa ai trả lời. Cần kiểm lại trên điện thoại thật.
- Không mở được Poki và CrazyGames từ máy test, nên phần so sánh dựa trên cách hai trang đó vẫn làm (vào game một chạm, thẻ dày, khung game to), không đo song song.
- "Android rẻ" là Galaxy S9+ giả lập, mạng 400 kbps, trễ 400 ms, CPU chậm 4 lần. iPhone là iPhone 13 giả lập trên Chromium, không phải Safari thật.

## Tóm tắt

Game9K đã làm tốt phần lớn những gì một cổng game cần: vào game nhanh (dưới 2,5 giây trên mạng tốt), khung game to, toàn màn hình chạy được cả khi không có Fullscreen API, chữ ấm và rõ, không lọt game cờ bạc, trang sự kiện ghi rõ "không giải thưởng, không phí, không cá cược". Bốn vấn đề lớn nhất với người chơi là: nút **Đăng nhập** biến mất khỏi màn hình laptop sau khi chơi một game (đã sửa), **game 3D nặng ở vị trí đầu trang chủ** khiến máy yếu mạng chậm phải chờ gần nửa phút, **màn chờ và tường chặn quảng cáo của nhà phát hành** (GamePix hiện tên game khác, HTMLGames hiện "AdBlock detected"), và **tên game nhà làm không được dịch**.

---

## Vai 1 · Học sinh 10 tuổi, Android rẻ, mạng 3G

**Hành trình.** Mở trang chủ → bấm "Chơi ngay" ở thẻ Xe ủi tuyết → chơi Ghép số 2048, Super Watermelon, Xe ủi tuyết, Cut the Rope 2 → Game ngẫu nhiên → Thử thách → Sự kiện.

| Mốc | Thời gian |
| --- | --- |
| Chữ và nút "Chơi ngay" hiện | 5,2 s |
| 6 ảnh thẻ đầu tải xong | 13,2 s |
| Bấm "Chơi ngay" có phản hồi | 16,3 s (bấm sớm hơn thì trang chưa nhận) |
| Xe ủi tuyết hiện nút "Bắt đầu dọn tuyết" | **26,3 s** |
| Khung game 2048 nhà làm hiện | 1,6 s sau khi mở trang game |

Ảnh: [`19-chuoi-android-3g-trang-chu-toi-game.jpg`](anh/19-chuoi-android-3g-trang-chu-toi-game.jpg), [`13-android-3g-xe-ui-tuyet.jpg`](anh/13-android-3g-xe-ui-tuyet.jpg).

- **Phút đầu:** không có chỗ cụt, nhưng 26 giây là quá lâu với một em 10 tuổi. Nguyên nhân chính: game nổi bật đầu trang là game 3D (Xe ủi tuyết). Trên mạng chậm, 2048 hay Tính nhẩm 60 giây vào được ngay.
- **Game:** 2048 nhà làm rất rõ: khung gần kín màn hình, chữ hướng dẫn ngắn, nút Bắt đầu to. Toàn màn hình chạy. Game GamePix: khung hiện sau 1,5 s, phần game không kiểm được (xem Giới hạn).
- **Xe ủi tuyết trên mạng chậm:** phông chữ của menu game tải chậm, chữ "Bắt đầu dọn tuyết" hiện bằng phông dự phòng giãn chữ, rớt xuống hai dòng.
- **Game ngẫu nhiên** đưa tới Mining Rush, rồi Speed Pool King: đúng tuổi, không cụt.
- **Câu chữ:** dễ hiểu với trẻ ("Vuốt hoặc dùng phím mũi tên để dồn ô…").
- **Có muốn quay lại không:** có, nhờ thẻ game to và nhiều màu. Nhưng nếu lần đầu phải chờ nửa phút, em sẽ bỏ sang YouTube.

## Vai 2 · Học sinh cấp 3 mê game hành động, iPhone

**Hành trình.** Trang chủ → Xe ủi tuyết (2,3 s tới khung game) → tìm "bắn súng" → Đấu pháo tuyết, Basketball Stars, Fractal Combat X, Slope Racing 3D → Game ngẫu nhiên → Hành trình.

- **Phút đầu rất tốt:** 2,3 s từ trang chủ tới khung game, khung game 356×465 nằm trọn màn hình đầu.
- **Đấu pháo tuyết (nhà làm): nút "Bắt đầu" nằm dưới mép khung game** khi chơi trong trang. Người chơi thấy chọn độ khó, chọn đồi, nhưng không thấy nút bắt đầu nếu không cuộn trong game hoặc bấm toàn màn hình. Ảnh: [`18-chuoi-iphone-dau-phao-tuyet.jpg`](anh/18-chuoi-iphone-dau-phao-tuyet.jpg) (khung thường → sau khi bấm → toàn màn hình).
- **Toàn màn hình** chạy đúng kiểu "theater" (không cần Fullscreen API), có nút ✕ ở góc.
- **Tìm "bắn súng"** ra 8 game, mỗi game có nhãn "Game bắn, không máu me". Rất hợp phụ huynh, nhưng với một em mê hành động, kệ bắn súng mỏng (17 game ở `/games?category=shooter`), và phần lớn là game bắn tàu vũ trụ có người ngoài hành tinh. Khi gỡ các game này theo luật 18/12, kệ sẽ còn rất ít.
- **Hành trình Hệ Mặt Trời** đẹp, rõ. Nhưng chặng 1 cần 1.500 XP, trong khi một ngày chơi thường kiếm vài chục XP. Em không biết mình cần bao nhiêu ngày. Ảnh trang sự kiện: [`14-iphone-mua-giang-sinh.jpg`](anh/14-iphone-mua-giang-sinh.jpg).
- **Bảng chia sẻ:** Zalo, Messenger, Facebook, TikTok, sao chép link, mã QR. Câu mời "Chơi Đấu pháo tuyết ngay trên Game9K, không cần cài đặt." ngắn và đúng.
- **So với Poki/CrazyGames trên điện thoại:** vào game nhanh ngang, khung game to hơn. Kệ hành động thì kém xa về số lượng.

## Vai 3 · Phụ huynh tìm game an toàn cho con, laptop 1366×768

**Hành trình.** `/parents` → quét các kệ → tìm thử từ khoá nguy hiểm → chơi Ô ăn quan, Funny Rescue Pet, Treasure Chests, Lật thẻ → Nhóm bạn.

- **Trang phụ huynh** rõ: 4 bước, nói thẳng con chơi gì, bao lâu, ai liên lạc được với con.
- **Tìm kiếm an toàn:** gõ casino, poker, bài, tài xỉu, solitaire, mahjong, zombie, giết, blood, girlfriend: **không lọt game nào**. Trang báo nhẹ nhàng "Chưa thấy kết quả" kèm game gợi ý. Ảnh: [`16-tim-casino-khong-lot.jpg`](anh/16-tim-casino-khong-lot.jpg).
- **Nhãn tuổi** 12+ hiện rõ trên thẻ (Demolition Derby Life, Fractal Combat X, 12 MiniBattles). "Cho bé 6 tuổi" trả về 8 game ghi "Không giới hạn độ tuổi".
- **Lỗi lớn: sau khi chơi một game, nút "Đăng nhập" bị đẩy ra ngoài mép phải màn hình.** Thanh cấp độ "Cấp 1 · Hạt Giống ▬ 20 XP" hiện lên và làm hàng trên cùng rộng hơn màn hình. Phụ huynh muốn tạo tài khoản theo hướng dẫn ở `/parents` thì không thấy nút. Gặp ở mọi độ rộng từ 1280 tới 1919 px. **Đã sửa** (xem phần Sửa). Ảnh: [`01-laptop-1440-nut-dang-nhap-bi-cat.jpg`](anh/01-laptop-1440-nut-dang-nhap-bi-cat.jpg), [`02-prod-thanh-dieu-huong-1366.jpg`](anh/02-prod-thanh-dieu-huong-1366.jpg), sau khi sửa [`03-sau-sua-thanh-dieu-huong-1366.jpg`](anh/03-sau-sua-thanh-dieu-huong-1366.jpg).
- **Treasure Chests (HTMLGames) hiện tường "AdBlock detected"** thay vì game. Trong máy test là do máy chủ quảng cáo bị chặn; ngoài đời, ai dùng trình chặn quảng cáo (nhiều phụ huynh dùng) sẽ gặp đúng màn này ở **22 game HTMLGames đang nằm trên kệ** (danh sách ở dưới). Màn này có quảng cáo dịch vụ trả phí "AdFreeGames.com". Ảnh: [`10-htmlgames-adblock.jpg`](anh/10-htmlgames-adblock.jpg).
- **Trò may rủi trên trang chủ:** kệ "Hai người chơi chung một máy" có **Ludo Legend** và **Snakes and Ladders**, hai trò thắng thua chủ yếu nhờ gieo xúc xắc. Không đặt cược, không thưởng, nhưng chủ dự án từng nói "không cờ bạc hay may rủi". Cần chủ dự án quyết.
- **Bảng xếp hạng công khai** ở trang game nhà làm: "Bảng xếp hạng · Toàn Game9K · Hôm nay / Tuần này / Mọi lúc", kèm dòng "10 vùng theo Hành trình: người dẫn đầu ở Mặt Trời". Đây là bảng điểm game, không phải bảng tốc độ hành trình, nhưng câu chữ gắn nó với Hành trình. Cần chủ dự án xem có đúng ý không.
- **Nhóm bạn:** khách chỉ thấy "Đăng nhập để tạo hoặc vào nhóm bạn" và một nút Đăng nhập, không có lối vào game; trong lúc tải còn trắng trơn. **Đã sửa** (thêm "Chơi một game ngay"). Ảnh: [`05-nhom-ban-khach-chi-co-dang-nhap.jpg`](anh/05-nhom-ban-khach-chi-co-dang-nhap.jpg) → [`06-sau-sua-nhom-ban-co-loi-vao-game.jpg`](anh/06-sau-sua-nhom-ban-co-loi-vao-game.jpg).

## Vai 4 · Dân văn phòng chơi 5 phút giờ nghỉ, laptop 1440×900

**Hành trình.** Trang chủ → Xe ủi tuyết (1,9 s) → tìm "sudoku" → Sudoku 4 mức, Tính nhẩm 60 giây, Block Puzzle Jewel, Kobadoo Flags → Game ngẫu nhiên → Thử thách.

- **Nhanh:** game nhà làm hiện khung trong 0,4–0,6 s. Khung game 902×596, nằm trọn màn hình đầu, bên phải có thông tin game và bảng điểm. Bố cục trang chủ dùng hết bề ngang (ảnh [`20-chuoi-laptop-trang-chu.jpg`](anh/20-chuoi-laptop-trang-chu.jpg)).
- **Kệ "Giải trí 5 phút"** đúng nhu cầu, đặt cao trên trang chủ.
- **Link tìm kiếm dạng `/search?q=sudoku` bị bỏ qua**: ô tìm kiếm trống, không có kết quả (trang chỉ đọc `?term=`). Người quen gõ `?q=` hoặc trang khác dẫn link kiểu này sẽ tưởng không có gì. **Đã sửa** (đọc cả `q`). Ảnh: [`07-tim-kiem-q-bi-bo-qua.jpg`](anh/07-tim-kiem-q-bi-bo-qua.jpg).
- **Game GamePix** (Block Puzzle Jewel, Kobadoo Flags) mở bằng màn chờ của GamePix ghi **"TenTrix · OK, PLAY NOW!"**, tức tên một game khác của GamePix, không phải game mình vừa bấm. Người chơi dễ tưởng bấm nhầm. Ảnh: [`09-gamepix-man-cho-tentrix.jpg`](anh/09-gamepix-man-cho-tentrix.jpg). **Đã rõ nguyên nhân (18/12):** trình phát của GamePix (`play.gamepix.com/player/assets/js/app.js`) có sẵn một bộ thông tin dự phòng `gameInfo = { fallback: true, title: "TenTrix", … }`. Nó hiện bộ này khi không lấy được thông tin game từ `api.gamepix.com`, mà máy test lại chặn đúng máy chủ đó. Vậy đây là do máy test, không phải quảng cáo chéo. Người chơi mạng bình thường sẽ thấy đúng tên game. Chỉ người dùng trình chặn hoặc mạng chặn `api.gamepix.com` mới gặp.
- **Ô nhắc "Thử thách hôm nay đang chờ bạn"** bật lên ở góc dưới trang chủ sau khoảng 6 giây, che một phần kệ Top 10. Câu chữ ổn (không doạ mất), có nút Ẩn và Tắt nhắc.
- **Thẻ game lớn của "Giáng Sinh 2026 · Ngày 1/14"** là một ô đen to cho tới khi cuộn tới, vì ảnh tải trễ. Nên có màu nền hoặc ảnh mờ thay ô đen.
- **Lần đầu chơi**, lệnh đồng bộ XP đầu tiên bị máy chủ trả 429 "Too many syncs" (lần sau thì được). Đã chuyển cho phiên test kỹ thuật.

## Vai 5 · Người nước ngoài: English, rồi العربية

**Hành trình.** Trình duyệt tiếng Anh (`en-US`) mở trang chủ → đổi sang English → chơi Cờ caro, Cut the Rope 2, Xe ủi tuyết, Worms Zone → các trang sự kiện, thử thách, hành trình → đổi sang العربية.

- **Trình duyệt tiếng Anh vẫn vào trang tiếng Việt.** Người nước ngoài phải tự tìm nút "🌐 VI" mới đổi được.
- **Giao diện tiếng Anh dịch tốt:** menu, trang tìm kiếm ("What do you feel like playing?"), thử thách, cấp độ, hành trình, phụ huynh đều sạch tiếng Việt.
- **Tên và mô tả game nhà làm không được dịch:** "Ghép số 2048", "Xe ủi tuyết", "Đấu pháo tuyết", "Tính nhẩm 60 giây", "Cờ caro", "Because you played Cờ caro". Trang 2048 bản tiếng Anh có mô tả nửa Việt nửa Anh: "Vuốt để dồn ô, hai ô giống nhau ghép thành một… Classic number merging."
- **Tiếng Ả Rập:** `dir=rtl` đúng, thanh trên cùng, kệ, thẻ, nút đều lật đúng chiều, không tràn ngang (ảnh [`12-arabic-trang-chu.jpg`](anh/12-arabic-trang-chu.jpg)). Tên game nhà làm vẫn là tiếng Việt, chữ trong game là tiếng Anh vì game chỉ có hai thứ tiếng (ảnh [`11-arabic-ten-game-tieng-viet.jpg`](anh/11-arabic-ten-game-tieng-viet.jpg)).
- Mùa Giáng Sinh tiếng Anh ghi giờ là "Việt Nam time": đây là cách viết tên nước của dự án, không phải lỗi.

---

## Thử từng tính năng

| Tính năng | Kết quả |
| --- | --- |
| Game ngẫu nhiên (`/random`, `/play/random`) | Chạy, mỗi lần một game khác, không cụt. Có lúc đưa tới đường dẫn mã (`/play/t2t8k337i`) thay vì tên game: không sao, nhưng link chia sẻ khó đọc. |
| Thử thách hôm nay | Rõ: "Mỗi ngày một game, một mục tiêu nhỏ. Xong là +20 XP". Có "1 ngày nghỉ tự động mỗi tuần". Khách được báo "tiến trình lưu trên máy này". |
| Sự kiện Giáng Sinh | Ghi rõ không giải thưởng, không phí, không cá cược, "Ai cũng tham gia được". Nhưng trên trang chủ có **hai thứ cùng tên** đặt sát nhau: "Giáng Sinh 2026 · Ngày 1/14" (đang chạy từ 18/12) và "Mùa Giáng Sinh, bắt đầu đêm Đông chí 21/12". Trẻ em và người mới dễ không hiểu cái nào đang diễn ra. Thẻ game nổi bật ghi "GAME NOEL NỔI BẬT", chỗ khác ghi "Giáng Sinh". |
| Cấp độ và danh hiệu | "Cấp 1 · Hạt Giống", "Con đường Gieo Sáng: 9 cấp", bảng cách kiếm XP rõ, "Chỉ so với chính bạn". Tốt. |
| Hành trình Hệ Mặt Trời | Đẹp, khoa học thật ("ánh sáng Mặt Trời tới đây mất khoảng 8 phút"). Chặng 1 cần 1.500 XP mà không nói cần khoảng bao lâu. |
| Chia sẻ, mời bạn | Bảng chia sẻ đủ kênh và có mã QR. Nhóm bạn cần đăng nhập (đã thêm lối vào game cho khách). |
| Trang 404 | Có ô tìm game, "Kho game", "Thử thách", "Về trang chủ". Đúng luật không trang cụt. |
| Toàn màn hình | Chạy ở cả 5 máy. |
| Âm thanh | Game nhà làm có nút loa riêng. Game đối tác không kiểm được. |

## Nội dung nhắc người ngoài hành tinh còn thấy (luật mới 18/12)

Phiên cha đang gỡ 35 game. Đây là những game tôi gặp khi chơi; đối chiếu với danh sách đang gỡ:

- Tìm `alien` ra 14 game: `looking-for-aliens-collector-s-edition`, `intergalactic-battleship`, `graffiti-time`, `magic-finger-3d`, `super-billy-boy-1sqdhgh2v`, `star-wing-45swv56gi`, `super-pork-2g8thh0kb`, `space-survivor`, `space-mission-i-6jb3wxbej`, `galaxy-wars`…
- Trên kệ `/games?category=shooter` và kệ khác, mô tả có chữ "alien": `galaxy-wars`, `space-fighter-2099`, `space-defender`, `panda-commander-air-combat`, `combo-galaxy`, `space-survivor`, `space-mission-i-6jb3wxbej`, `star-wing-45swv56gi`, `super-pork-2g8thh0kb`, `super-billy-boy-1sqdhgh2v`, `magic-finger-3d`.
- `galaxy-wars` mới lên kệ ngày 17/12 (đang ở mục "Mới lên kệ").
- Tìm `người ngoài hành tinh` thì công cụ tìm kiếm dựng một "lộ trình 3 chặng" với Boing Bang, Jigsaw Jam Animal… ("Bắt đầu Chặng 1 ngay"): không lộ game xấu nhưng câu trả lời vô nghĩa.
- Liên quan nội dung kỳ bí: `ninja-hero-cats` ("realm infested with demons", đã gắn 12+).

## Danh sách game cho quản trị

Đã kiểm 281 game đang nằm trên trang chủ, `/play`, `/events` và 12 trang thể loại: 11 game nhà làm, 248 GamePix, 22 HTMLGames. **Đường dẫn nhúng của cả 270 game đối tác đều trả 200**, chưa thấy game chết hẳn. Danh sách cần quản trị xem:

| Slug | Vấn đề | Đề xuất |
| --- | --- | --- |
| `daily-nonograms`, `daily-sudoku`, `emoji-pairs`, `fruit-flip`, `pair-zoobies`, `treasure-chests`, `river-diamonds`, `blub-love`, `daily-mini-sudoku`, `daily-kakuro`, `daily-word-search`, `letter-scramble`, `bee-english`, `binairo`, `hashiwokakero`, `tangrams`, `tangram-bird`, `one-line`, `rectangles`, `matchstick-math-puzzle`, `daily-queens`, `picturewords` | HTMLGames: người dùng trình chặn quảng cáo thấy tường "AdBlock detected" + quảng cáo AdFreeGames.com thay vì game | Kiểm trên máy có bật chặn quảng cáo. Nếu đúng, đưa xuống sau game GamePix trên kệ, hoặc bỏ các game có bản thay thế (Sudoku 4 mức nhà làm thay `daily-sudoku`, `daily-mini-sudoku`) |
| Các game "alien" ở mục trên | Luật nội dung 18/12 | Phiên cha đang gỡ, đối chiếu |
| `ludo-legend`, `snakes-and-ladders` | Thuần may rủi xúc xắc, nằm trên trang chủ | Chủ dự án quyết |
| `treasure-chests` | Tên gợi "rương báu" (dễ nhầm hộp quà may rủi), dù thực chất là game trí nhớ | Giữ được, hoặc thôi đưa lên trang chủ |
| `g9k-dau-phao-tuyet` | Trên điện thoại, nút "Bắt đầu" nằm ngoài khung game khi chơi trong trang | Sửa bố cục menu trong `public/g/snow-duel.html` (phiên làm game) |

Game hỏng hẳn hoặc trắng màn hình: **chưa thấy** trong phần kiểm được. Riêng game GamePix cần kiểm trên điện thoại thật vì máy test thiếu tài nguyên GamePix.

---

## Bảng vấn đề xếp theo mức ảnh hưởng tới người chơi

| # | Mức | Vấn đề | Ai gặp | Đề xuất | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| 1 | Cao | Nút Đăng nhập bị đẩy ra ngoài màn hình laptop (1280–1919 px) ngay sau khi khách chơi game đầu tiên | Phụ huynh, dân văn phòng, mọi khách trên laptop | Thanh cấp độ chỉ hiện từ 1360 px, chỉ phần đó được co lại (tên cấp cắt bằng "…"), thanh XP và chuỗi ngày chỉ hiện từ 1920 px | **Đã sửa** |
| 2 | Cao | Game 3D Xe ủi tuyết đứng đầu trang chủ: trên Android rẻ mạng 3G phải 26 giây mới chơi được | Trẻ em, máy yếu, vùng mạng kém | Khi trình duyệt báo mạng chậm hoặc Tiết kiệm dữ liệu (`navigator.connection.effectiveType`, `saveData`), đặt game nhẹ (2048, Tính nhẩm) ở thẻ đầu; Xe ủi tuyết xuống thẻ thứ hai | Đề xuất |
| 3 | Cao | 22 game HTMLGames trên kệ hiện tường "AdBlock detected" với người dùng chặn quảng cáo | Phụ huynh, người dùng laptop | Kiểm trên máy thật; nếu đúng thì hạ thứ tự hoặc thay bằng game tương đương | Đã làm 18/12 (chủ dự án chọn hạ thứ tự): game HTMLGames xếp sau mọi game khác trên kệ trang chủ, sảnh, `/play`, trang thể loại (mặc định); vẫn chơi được, tìm kiếm vẫn theo độ khớp |
| 4 | Trung bình | Màn chờ GamePix ghi "TenTrix · OK, PLAY NOW!" (tên game khác) trước mỗi game GamePix | Mọi người chơi game đối tác | Không cần sửa mã: là màn dự phòng của GamePix khi `api.gamepix.com` bị chặn (máy test chặn máy chủ này). Mở thử một game GamePix trên điện thoại thật để chốt | Do máy test |
| 5 | Trung bình | Tên và mô tả game nhà làm không dịch (EN, AR và 9 ngôn ngữ khác) | Người nước ngoài | Thêm tên/mô tả game nhà làm vào i18n 12 ngôn ngữ (16 game, khoảng 32 khoá) | Đề xuất |
| 6 | Trung bình | Trình duyệt tiếng nước ngoài vẫn vào tiếng Việt | Người nước ngoài | Lần đầu vào (chưa có lựa chọn ngôn ngữ), đọc `Accept-Language`; nếu không phải `vi` thì hiện một dòng nhỏ "View in English?" | Đề xuất |
| 7 | Trung bình | Đấu pháo tuyết: nút Bắt đầu khuất dưới khung game trên điện thoại | Học sinh dùng iPhone/Android | Thu gọn menu chọn đồi hoặc ghim nút Bắt đầu ở đáy khung | Đề xuất (phiên làm game) |
| 8 | Trung bình | Hai sự kiện cùng tên Giáng Sinh trên trang chủ, ngày bắt đầu khác nhau (18/12 và 21/12) | Trẻ em, người mới | Gọi phần 14 ngày là "Game Giáng Sinh mỗi ngày", và dòng mùa lễ là "Mùa Giáng Sinh: 3 chặng việc tốt, mở từ 21/12"; thống nhất "Giáng Sinh" thay "Noel" | Chủ dự án quyết câu chữ |
| 9 | Trung bình | Ludo Legend, Snakes and Ladders (may rủi xúc xắc) trên trang chủ | Phụ huynh | Quyết có giữ không | Chủ dự án quyết |
| 10 | Thấp | Trang Nhóm bạn với khách: chỉ có nút Đăng nhập, không có lối vào game | Khách | Thêm "Chơi một game ngay" | **Đã sửa** |
| 11 | Thấp | `/search?q=…` bị bỏ qua | Người gõ tay, trang khác dẫn link | Đọc `q` như `term` | **Đã sửa** |
| 12 | Thấp | Kệ bắn súng mỏng (17 game), sẽ mỏng thêm khi gỡ game alien | Học sinh mê hành động | Tuyển thêm game hành động không máu me (thể thao đối kháng, đua, né đạn) | Đề xuất |
| 13 | Thấp | Chặng 1 Hành trình cần 1.500 XP, không nói cần khoảng bao lâu | Học sinh | Thêm dòng ước lượng "khoảng N ngày chơi" theo XP trung bình | Đề xuất |
| 14 | Thấp | Ô ảnh game lớn của "Giáng Sinh 2026 · Ngày 1/14" là ô đen tới khi ảnh tải xong | Mọi người | Màu nền hoặc ảnh mờ làm chỗ giữ | Đề xuất |
| 15 | Thấp | Phông chữ menu Xe ủi tuyết tải chậm, nút rớt dòng trên mạng 3G | Máy yếu | `font-display: optional` hoặc phông hệ thống cho nút | Đề xuất |
| 16 | Thấp | Đồng bộ XP lần đầu bị 429 | Khách mới | Chuyển phiên kỹ thuật | Đã báo |
| 17 | Thấp | Tìm "kinh dị", "xì dách", "người ngoài hành tinh" ra kết quả lạc đề (khớp gần "king", "dash"; dựng lộ trình vô nghĩa) | Người tìm kiếm | Không dựng lộ trình khi câu hỏi chạm từ trong danh sách cấm; trả "Chưa thấy kết quả" | Đề xuất |

## Đã sửa trên nhánh `claude/g9k-test-trai-nghiem`

1. `src/components/navbar/navbar.tsx`, `src/components/gamification-hud.tsx`: thanh cấp độ không còn đẩy nút Đăng nhập ra khỏi màn hình. Đã đo trên bản build local ở 1024, 1280, 1366, 1440, 1536, 1920 px: không nút nào vượt mép phải; tên cấp giữ nguyên "Cấp N · Danh hiệu" (chỉ cắt "…" khi thật hẹp).
2. `src/app/friends/friends-shared.tsx`: khách ở trang Nhóm bạn và Gia đình có thêm "Chơi một game ngay" (dùng khoá i18n có sẵn `daily.meanwhile`, đã có 12 ngôn ngữ).
3. `src/app/search/page.tsx`: đọc `?q=` như `?term=`.

Không thêm khoá i18n mới. Đã chạy: `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run perf:budget`, `npm run test:player` (491/491), `npm run test:mobile` (76/76), tất cả qua.

## Cần chủ dự án quyết

1. Ludo Legend và Snakes and Ladders (may rủi xúc xắc, không cược) có được ở trang chủ không.
2. Bảng xếp hạng điểm "Toàn Game9K" ở trang game có gắn chữ "10 vùng theo Hành trình: người dẫn đầu ở Mặt Trời": có đúng ý "không bảng xếp hạng công khai về tốc độ hành trình" không.
3. Câu chữ hai sự kiện Giáng Sinh trên trang chủ (mục 8).
4. Có cho máy test mở các máy chủ GamePix và HTMLGames để kiểm hết game đối tác không.
5. Có tự đổi ngôn ngữ theo trình duyệt cho khách lần đầu không (mục 6).

## Quyết định của chủ dự án (18/12/2026) và việc đã làm

| Câu hỏi | Quyết định | Đã làm |
| --- | --- | --- |
| Ludo Legend, Snakes and Ladders trên trang chủ | Ẩn khỏi trang chủ | `HOME_EXCLUDED` trong `src/lib/shelves/lobby.ts`, lọc cả kệ nhu cầu và hàng game theo mùa ở `src/app/page.tsx`. Game vẫn chơi và tìm được. Có test. Lưu ý: sự kiện Tết 2027 (`src/lib/events/seasonal.ts`) cũng chọn hai game này; trên trang chủ chúng đã bị lọc, còn trang sự kiện Tết vẫn có. |
| Bảng xếp hạng "người dẫn đầu ở Mặt Trời" | Cho phép, nhưng câu tối nghĩa | Viết lại `lb.rules` ở 12 ngôn ngữ: "Người chơi chia thành 10 nhóm theo điểm, mỗi nhóm mang tên một chặng Hành trình: 10% điểm cao nhất là nhóm Mặt Trời, 10% thấp nhất là nhóm Trái Đất." |
| Tên hai sự kiện Giáng Sinh | "Mùa Giáng Sinh 2026" từ 18/12, "Đêm Giáng Sinh" từ 23/12, dời hẳn ngày | Đổi tên ở 12 ngôn ngữ (22 khoá), dời chặng 1 sang 23–27/12 trong code (`campaign.ts`) và trong database bằng migration `20270111090000_dem_giang_sinh_23_12` (đã test PGlite; phiên kỹ thuật áp lên Supabase ngày 18/12/2026 sau khi chủ dự án duyệt, đã kiểm tra hàm lịch trả 23/12). Mốc Đông chí 22/12 rời khỏi sự kiện. Đường dẫn `/events/mua-giang-sinh` giữ nguyên để không gãy link đã chia sẻ. |
| Mở mạng GamePix, HTMLGames cho máy test | Hỏi chi phí | Đã trả lời trong chat |
| Tự đổi ngôn ngữ theo trình duyệt | Có | Khách chưa chọn ngôn ngữ thấy ngôn ngữ trình duyệt (nếu thuộc 12 ngôn ngữ), kèm dòng nhỏ "Showing English to match your browser · Tiếng Việt · Keep English". Không áp cho máy tìm kiếm. Ghi luật P11 ở `docs/quy-tac/01-san-pham.md`. |

Ngân sách dung lượng: `npm run perf:budget` báo `/friends/[id]/planet` 187,3 kB / 187 kB trên nhánh này; `main` hiện cũng vượt (187,7 kB, và `/studio` 233,2 / 233 kB), nên đây là lỗi có sẵn. Đã chuyển cho phiên kỹ thuật.
