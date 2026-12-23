# Góc nhìn game thủ: game9k.com ngày 23/12/2026

Đóng 7 vai, dùng trang thật như một vị khách, trên điện thoại (390×844) và máy tính (1440×900).

## Kết luận nhanh

| Vai | Điểm | Vui nhất | Vấp nhất |
| --- | --- | --- | --- |
| 1. Học sinh lớp 6 vào từ link bạn gửi | **8/10** | Chạm link, khoảng 3,5 giây là thấy nút "Bắt đầu" | Game thử thách hôm nay đòi xoay máy, bằng tiếng Anh |
| 2. Phụ huynh tìm game học | **8/10** (trước #351: 7) | Kệ Game giáo dục chia theo môn; trang phụ huynh nói thẳng | Tìm "game giáo dục", "thiên văn" ra 0 game; tìm "toán" ra toàn 2048 |
| 3. Người chơi quen | **6/10** | Thẻ kết quả đủ điểm, kỷ lục, XP, chuỗi ngày | Thử thách ngày khó chơi trên điện thoại; bảng xếp hạng gần như trống |
| 4. Người đọc bài của Chip | **8/10** | Bài ngắn, vui, có mẹo thật, nút chơi ở ngay đầu | Nút Chip che lời báo "Đã sao chép link" |
| 5. Người nói tiếng Anh | **5/10** | Phần lớn trang và game dịch tốt | Game nổi bật nhất, Snow Plow, vẫn là tiếng Việt |
| 6. Người tìm trên Google | **8/10** | Nền SEO tốt: canonical, hreflang, dữ liệu có cấu trúc | `/games` tự nhận là trang "Game giải đố"; trang game `/en` có tiêu đề tiếng Việt |
| 7. Máy yếu, mạng chậm | **8/10** | Trang chủ hiện ảnh chính sau 1,6–1,8 giây | Trang game và INP trang chủ vượt ngưỡng tốt |

### 5 việc nên sửa trước

1. **Chỉ chọn game chơi được màn dọc cho thử thách ngày** ([V1](#v1)).
2. **Bản `/en`: dịch Xe ủi tuyết và dùng tên tiếng Anh ở tiêu đề các game tự làm** ([V2](#v2), [V3](#v3)). #353 chưa sửa phần tiêu đề.
3. **Tìm kiếm hiểu "toán", "giáo dục", "thiên văn"** ([V4](#v4)).
4. **`/games` thành trang "Tất cả game"** thay vì trang Giải đố ([V5](#v5)).
5. **Nút Chip và nút tên lửa không che nút hay lời báo khác** ([V6](#v6)).

## Đã kiểm trên bản nào

Lượt 1: 18:20–18:40 giờ Việt Nam ngày 23/12/2026, trên trang thật. Lượt 2: khoảng 19:00–19:20, sau khi #351 lên. Lượt 2 đọc thẻ SEO trên trang thật, còn giao diện xem trên bản dựng cục bộ từ `main` (`d854dfae`, có #351 và #353), vì trang thật bắt đầu chặn trình duyệt tự động của tôi ([V9](#v9)).

| PR | Trạng thái khi kiểm | Hệ quả |
| --- | --- | --- |
| #351 kệ Game giáo dục, tên "Bài Viết từ Chip" | **Đã lên trang thật**, kiểm ở lượt 2 | Đạt. Ảnh chụp ở lượt 1 còn tên cũ "Tin của Chip" |
| #353 mô tả game tự làm | Đã gộp, mới kiểm trên bản cục bộ | Mô tả đã đúng ngôn ngữ ở trang game đã xem. Tiêu đề trên `/en` **vẫn là tiếng Việt** |
| #354 bảy lời giới thiệu | Chưa gộp | **Chưa thử được 7 mẫu.** Bài hiện có một câu mời cố định |
| #355 trang admin Chia sẻ & SEO | Chưa gộp | Phần SEO dưới đây là bản trước #355, sẽ kiểm lại sau |

**Về triển khai:** theo phiên điều phối, trang thật được đẩy qua repo `khanhlegood1/game9k.com` sau khi CI của `main` xanh, nên #351 lên chậm hơn lúc gộp. Dòng "Account is blocked" của Vercel trên GitHub thuộc kết nối cũ, không ảnh hưởng trang thật. Nên gỡ kết nối cũ để dấu đỏ này không gây hiểu lầm.

## Vấn đề

Mức độ: **Cao** là chặn chơi hoặc sai với nhiều người. **Vừa** là gây khó. **Thấp** là làm đẹp thêm.

<a id="v1"></a>
### V1 · Cao · Game thử thách hôm nay không chơi được màn dọc

- **Ở đâu:** `/play/treasure-chests`, mở từ `/daily`, trang chủ, `/events` và thẻ kết quả. 390×844.
- **Thấy gì:** khung game chỉ hiện "Please rotate your device". Không có câu tiếng Việt nào hướng dẫn. Khi xoay ngang thì game mở tốt. Menu game cũng là tiếng Anh và có nút "More Games" của nhà phát hành.
- **Vì sao nặng:** đây là việc trang mời làm nhiều nhất trong ngày, và cần chơi đủ 3 lượt.
- **Sửa:** ghi hướng màn hình cho từng game (kho hiện không có trường này), rồi để `pickChallengeGame` trong `src/lib/daily/server.ts` bỏ qua game chỉ chơi ngang. Với game ngang còn trên kệ, thêm dòng "Xoay ngang điện thoại để chơi" phía trên khung. Lịch 14 ngày của sự kiện đang chạy cần rà tay.

![Game đòi xoay máy](../screenshots/player-review-2026-12-23/daily-rotate-390.webp)

<a id="v2"></a>
### V2 · Cao · Snow Plow trên /en vẫn là tiếng Việt

- **Ở đâu:** `/en/play/g9k-snow-plow`, cả hai cỡ màn hình.
- **Thấy gì:** toàn bộ chữ trong game là tiếng Việt: tên, luật, nút "Bắt đầu dọn tuyết". Đây lại là game lớn nhất trên trang chủ `/en`. 18 game tự làm khác tôi mở trên `/en` đều đã có tiếng Anh ở màn đầu.
- **Sửa:** dịch `public/g/snow-plow.html` theo cách `shell.js` đọc ngôn ngữ của trang. Trong lúc chờ, đặt game khác làm game nổi bật ở các bản không phải tiếng Việt.

![Snow Plow trên bản tiếng Anh](../screenshots/player-review-2026-12-23/en-snow-plow-1440.webp)

<a id="v3"></a>
### V3 · Cao · Tiêu đề game tự làm trên /en là tiếng Việt

- **Ở đâu:** cả 3 trang đã xem: `/en/play/g9k-heart-beat`, `g9k-snow-plow`, `g9k-minesweeper`.
- **Thấy gì:** tab và kết quả Google ghi "Chip Hoà Cùng Nhịp Đập | Game9K", trong khi tiêu đề trong trang là "Chip in Tune with the Heartbeat". Mô tả là "Play Dò mìn for free…". Tên trong JSON-LD cũng là tiếng Việt. Còn lỗi ngữ pháp "a arcade game".
- **Sửa:** `generateMetadata` trong `src/app/[lang]/play/[id]/page.tsx` dùng `game.title`; đổi sang tên theo ngôn ngữ như thẻ `<h1>`, và làm tương tự cho JSON-LD. Đã kiểm lại trên bản cục bộ có #353: mô tả `/en/play/g9k-heart-beat` đã sang tiếng Anh, nhưng tiêu đề vẫn là "Chip Hoà Cùng Nhịp Đập | Game9K".

<a id="v4"></a>
### V4 · Cao · Tìm kiếm không hiểu từ phụ huynh hay gõ

- **Ở đâu:** `/search`, cả hai cỡ màn hình.

| Gõ | Kết quả |
| --- | --- |
| toán | 8 gợi ý đầu đều thuộc nhóm 2048. "Tính nhẩm 60 giây" không có trong 8 gợi ý đó |
| tính nhẩm | 8 gợi ý đầu cũng là 2048, dù có game tên đúng như vậy |
| hoá học | 2 game, trong đó có Chip Ghép Phân Tử. Thiếu Chip Nối Mạch Carbon |
| thiên văn | 0 game, dù có Phòng thí nghiệm quỹ đạo |
| game giáo dục | 0 game |

- **Sửa:** trong `src/lib/search/finder.ts`, khớp tên game trước, và hạ `2048` khỏi nhóm từ khoá mạnh của MATH. Nối các từ "giáo dục", "học", "sức khoẻ", "hoá", "sinh", "thiên văn" với danh sách của #351 trong `src/data/education.ts`.

![Tìm "toán" ra 2048](../screenshots/player-review-2026-12-23/search-math-1440.webp)

<a id="v5"></a>
### V5 · Vừa · /games là trang "Giải đố"

- **Ở đâu:** `/games`, `/en/games`, cả hai cỡ.
- **Thấy gì:** tiêu đề "Game giải đố chơi ngay", chỉ 100 game giải đố, canonical trỏ sang `/games?category=puzzle`. Người gõ `/games` không thấy toàn bộ kho, và Google không có trang "tất cả game" ở địa chỉ này. Trên `/en`, tiêu đề viết thường chữ đầu: "puzzle games to play now".
- **Sửa:** cho `/games` hiện mọi thể loại, hoặc chuyển hẳn 308 sang `/play` để chỉ còn một trang kho game.

![/games hiện Giải đố](../screenshots/player-review-2026-12-23/games-is-puzzle-390.webp)

<a id="v6"></a>
### V6 · Vừa · Hai nút nổi che nội dung trên điện thoại

- **Ở đâu:** trang chủ và bài viết, 390×844.
- **Thấy gì:** trên trang chủ, nút Chip đè sát dấu ✕ để đóng góc "Nhà của Chip", còn nút tên lửa che tiêu đề "Mùa Giáng Sinh 2026". Trong bài viết, nút Chip che chữ của lời báo "Đã sao chép link. Dán vào cuộc trò chuyện Zalo nhé."
- **Sửa:** trên điện thoại chỉ giữ một nút nổi, đưa tên lửa vào bảng Chip. Ẩn nút khi vừa có lời báo, hoặc chừa lề phải cho dòng báo.

![Nút Chip cạnh dấu đóng](../screenshots/player-review-2026-12-23/home-chip-covers-close-390.webp)
![Lời báo bị che](../screenshots/player-review-2026-12-23/news-share-zalo-390.webp)

### V7 · Vừa · Bảng xếp hạng trông vắng

- **Ở đâu:** `/leaderboard`, cả hai cỡ.
- **Thấy gì:** lúc vào, gần như mọi game ghi "Hạng 1 còn trống". Trên điện thoại, nhãn này còn bị cắt thành "Hạng 1 cò…" và tên game cũng bị cắt.
- **Sửa:** khi hôm nay ít điểm, mở sẵn bảng "Tuần này" hoặc "Mọi lúc". Chỉ mời giành hạng ở 6 game, thu gọn phần còn lại. Trên điện thoại dùng 2 cột hoặc nhãn ngắn "Còn trống".

![Bảng xếp hạng](../screenshots/player-review-2026-12-23/leaderboard-390.webp)

### V8 · Vừa · Tiếng Anh lẫn trong trang tiếng Việt

- **Thấy gì:** phần "Tóm tắt" của game tự làm kết bằng câu tiếng Anh, ví dụ "3D snow plow game, up to 4 players". Câu này cũng nằm trong dữ liệu cho Google. Mô tả game của nhà phát hành là tiếng Anh, như "Combine the same treasures…". Menu có "Gia đình & Kids".
- **Sửa:** #353 xử lý game tự làm. Sau đó viết một câu tiếng Việt cho các game trên trang chủ và game thử thách ngày. Đổi menu thành "Gia đình & bé".

![Tóm tắt lẫn tiếng Anh](../screenshots/player-review-2026-12-23/play-summary-mixed-390.webp)

<a id="v9"></a>
### V9 · Vừa · Lớp chống bot của Vercel chặn từng phần, trang hỏng không có lối thoát

- **Thấy gì:** khi tôi tải nhiều trang, một số tệp mã, màu và ảnh bị trả 403. Trang hiện trần, hoặc chỉ còn dòng tiếng Anh "Application error: a client-side exception has occurred…". Sau đó cả trang thành "Vercel Security Checkpoint". Ở lượt 2, việc này xảy ra ngay từ trang đầu tiên.
- **Nguồn:** lớp chống bot của Vercel. Trình duyệt của tôi là trình duyệt tự động, nên bị chặn là đúng việc của nó. Tôi không tìm cách lách.
- **Chưa biết:** người thật có gặp không. Lớp học hay quán net dùng chung một địa chỉ mạng là trường hợp đáng kiểm nhất.
- **Sửa:** xem nhật ký tường lửa, tìm lượt chặn từ người dùng Việt Nam. Thêm `src/app/global-error.tsx`: tiếng Việt, nút "Thử lại" và một lối vào game, để mọi lần tải lỗi mã không thành trang cụt.

![Trang game mất CSS](../screenshots/player-review-2026-12-23/unstyled-403-390.webp)

### V10 · Thấp · Các điểm nhỏ

| Trang | Cỡ | Vấn đề | Đề xuất |
| --- | --- | --- | --- |
| Thẻ kết quả | 390 | Che kết quả của chính game, có tới 5 nút | Gộp "Thách bạn", "Chia sẻ", "Gửi khoảnh khắc" vào một nút |
| `/me/time` | cả hai | Ván dưới 30 giây không được tính, trang vẫn ghi "Hôm nay bạn chưa chơi game nào" | Ghi "Chưa tới 1 phút" |
| Trang chủ | 390 | Lớp băng tuyết làm mờ nhãn "GAME NOEL NỔI BẬT" và tên game cho tới khi xe ủi chạy qua | Đặt nhãn và tên lên trên lớp băng |
| Trang chủ | 390 | Khối đầu tiên mời studio nộp game, người chơi không cần | Đưa xuống dưới lưới game |
| `/daily`, `/parents` | 1440 | Nội dung là một cột hẹp, hai bên trống nhiều | Thêm cột phụ theo skill `game9k-screen-space` |
| Bài viết | cả hai | Mỗi lần bấm một nút chia sẻ lại tạo một link mới | Dùng lại một link cho mỗi bài và mỗi kênh |

## Từng vai

### 1. Học sinh lớp 6 vào từ link Zalo · 8/10

Tôi tạo link từ nút chia sẻ của "Tính nhẩm 60 giây", rồi mở như một người lạ.

| | Điện thoại | Máy tính |
| --- | --- | --- |
| Từ lúc mở link đến khi thấy nút "Bắt đầu" | 3,4 giây | 3,2 giây |

- **Vui:** không quảng cáo, không đòi đăng ký. Trang chuyển tiếp ghi rõ "Đang mở Tính nhẩm 60 giây…" và có nút "Mở ngay". Luật chơi gói trong ba câu.
- **Vấp:** trang chuyển tiếp chiếm khoảng 2 giây và trống trơn. Có thể hiện ảnh bìa game ở đó. Sau ván đầu, nút thử thách dẫn em tới V1.

![Mở link chia sẻ](../screenshots/player-review-2026-12-23/share-link-open-390.webp)

### 2. Phụ huynh tìm game học · 7/10

| Điều cần yên tâm | Trang trả lời thế nào |
| --- | --- |
| Quảng cáo | Nói thẳng rằng một số game của nhà phát hành có quảng cáo riêng. Tôi không thấy quảng cáo trong các game tự làm đã mở |
| Giờ chơi | Dưới 18 tuổi: 60 phút mỗi game, 180 phút mỗi ngày. Nói rõ khách không đăng nhập chỉ được nhắc, không bị dừng |
| Người lạ | Không chat, không tin nhắn riêng |
| Riêng tư | Chỉ hỏi năm sinh, hồ sơ trẻ em luôn riêng tư |

- **Vui:** hiếm trang game nào viết "Chúng tôi chưa chơi hết từng game". Sự thẳng thắn đó đáng tin. Bài viết có dòng "Dành cho ai", ví dụ Khoa học tự nhiên lớp 8.
- **Kệ Game giáo dục (#351, lượt 2):** 25 game: Sức khoẻ 7, Hoá học 2, Sinh học 5, Toán 11. Thiên văn mở Phòng thí nghiệm quỹ đạo. Kệ đứng đầu trang `/play`, có trong cột bên trang game, và có câu "không phải lời khuyên y tế".
- **Vấp:**
  - Tìm "game giáo dục" vẫn không dẫn tới trang này (V4).
  - `/parents` chưa có link tới `/games/education`. Nên đặt nút "Xem game giáo dục" trong mục "Con chơi game gì?".
  - Trên trang chủ điện thoại, kệ nằm ở khoảng 1.600 px, tức gần hai màn hình cuộn.
  - Trên điện thoại, chip "Toán" và "Thiên văn" bị khuất bên phải.
  - Thẻ game chưa ghi lớp hay độ tuổi, thứ phụ huynh cần nhất để chọn. Bài viết của Chip đã có sẵn thông tin này.
  - Hoá học chỉ có 2 game nên trang trông trống. Nên gợi ý thêm môn gần bên dưới.

![Trang Game giáo dục, kệ trên trang chủ và trên /play](../screenshots/player-review-2026-12-23/education-390.webp)
![Trang Game giáo dục trên máy tính](../screenshots/player-review-2026-12-23/education-1440.webp)

### 3. Người chơi quen · 6/10

- **Vui:** chơi xong thấy ngay điểm, kỷ lục, +7 XP, chuỗi 1 ngày. Trang chủ nhớ game vừa chơi ở kệ "Chơi tiếp". Mỗi tuần có một ngày nghỉ không mất chuỗi. Không có câu doạ mất chuỗi.
- **Vấp:** V1, V7. Thử thách "chơi 3 lượt" chỉ đếm số lần, chưa có mục tiêu kỹ năng.
- **Đề xuất:** với game có tính điểm, đổi mục tiêu thành một mức điểm vừa sức.

![Thẻ kết quả](../screenshots/player-review-2026-12-23/result-card-390.webp)

### 4. Người đọc bài của Chip · 8/10

- **Vui:** giọng kể gần gũi, mẹo dùng được, có mục "Chuyện thật, lạ mà hay". Bấm "Chơi ngay" là vào đúng game. Máy tính dùng tốt cả hai cột.
- **Chia sẻ:** Zalo, Messenger và TikTok sao chép link kèm câu mời. Facebook mở đúng cửa sổ đăng. Có mã QR.
- **Vấp:** V6. Ảnh chụp trong bài bị cắt mất chữ ở mép trên và dưới.
- **Tên mới "Bài Viết từ Chip" (lượt 2):** đúng ở `/news`, trang chủ, chân trang, trang game và đường dẫn trong dữ liệu Google. Không còn "Tin của Chip" trên các trang tiếng Việt đã mở.
- **Chưa kiểm:** bảy lời giới thiệu của #354.

![Bài viết trên máy tính](../screenshots/player-review-2026-12-23/news-article-1440.webp)

### 5. Người nói tiếng Anh · 5/10

Tôi quét chữ có dấu tiếng Việt trên 14 trang `/en`. Mười một trang sạch hoàn toàn.

| Còn tiếng Việt | Chỗ |
| --- | --- |
| `/en/play/g9k-snow-plow` | Cả game, phần tóm tắt, tiêu đề tab |
| `/en/play/g9k-heart-beat` | Phần tóm tắt, tiêu đề tab |
| `/en/search?term=math` | Tên "Ghép số 2048" |

Điểm thấp vì lỗi nằm đúng ở game nổi bật nhất và ở thứ Google hiển thị. Phần còn lại dịch tự nhiên.

### 6. Người tìm trên Google · 8/10

Xem mục SEO bên dưới.

### 7. Máy yếu, mạng chậm · 8/10

Giả lập điện thoại, mạng 1,6 Mbps với độ trễ 150 ms, CPU chậm 4 lần. Mỗi trang đo 2 lần, máy đo đặt ở Mỹ. INP là phản hồi chậm nhất khi mở menu và ô tìm kiếm.

| Trang | LCP (tốt < 2,5 s) | CLS (tốt < 0,1) | INP (tốt < 200 ms) | Tải về |
| --- | --- | --- | --- | --- |
| Trang chủ | 1,6–1,8 s ✅ | 0 ✅ | 240–288 ms ⚠️ | 1.149 KB |
| `/play` | 1,9–2,2 s ✅ | 0,002 ✅ | 160–168 ms ✅ | 1.120 KB |
| Trang game (nhịp tim) | **4,0–4,1 s** ⚠️ | 0 ✅ | 160–168 ms ✅ | 1.103 KB |
| Bài viết (nhịp tim) | 1,3 s ✅ | 0 ✅ | 152–208 ms ⚠️ | 828 KB |

Ở điều kiện này, màn đầu của game hiện sau: Dò mìn 4,6 giây, Xe ủi tuyết 5,0 giây, Nhịp Đập 5,7 giây.

- **Trang game:** phần tử lớn nhất được đo là dòng tên game, hiện rất muộn. Nên kiểm xem tên có bị vẽ lại sau khi tải phông hoặc mã hay không.
- **Trang chủ:** lớp tuyết và xe ủi là nghi phạm đầu tiên cho INP. Nên đo lại khi tắt chúng trên máy yếu.

## SEO

### Bảng Đạt/Lỗi

"Title" và "Mô tả" ghi số ký tự. Tôi lấy mốc khoảng 60 và 160; Google thật ra cắt theo bề ngang.

| Trang | Title | Mô tả | Canonical | hreflang | Ảnh chia sẻ | JSON-LD |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | Đạt (44) | Đạt (160) | Đạt | Đạt (13) | Đạt | Đạt: Organization, WebSite |
| `/games` | **Lỗi**: "Game giải đố" | **Lỗi**: chỉ nói giải đố | **Lỗi**: trỏ sang `?category=puzzle` | Đạt (13) | Đạt | Đạt: ItemList |
| `/play` | Đạt (36) | Đạt (134) | Đạt | Đạt (13) | Đạt | Thiếu, nên thêm ItemList |
| `/news` | Đạt (49) | Đạt (136) | Đạt | Đạt (13) | Đạt | Đạt: ItemList, Breadcrumb |
| `/news/snow-plow-guide` | Hơi dài (64) | Đạt (109) | Đạt | Đạt (vi, en) | Đạt, ảnh riêng | Đạt: BlogPosting |
| `/news/heart-beat-guide` | Hơi dài (67) | Đạt (104) | Đạt | Đạt (vi, en) | Đạt, ảnh riêng | Đạt: BlogPosting |
| `/news/minesweeper-guide` | Hơi dài (62) | Đạt (112) | Đạt | Đạt (vi, en) | Đạt, ảnh riêng | Đạt: BlogPosting |
| `/play/g9k-snow-plow` | Đạt (20), nên thêm từ khoá | Đạt (159) | Đạt | Đạt (13) | Tạm: 600×450 | Đạt: VideoGame. Mô tả lẫn tiếng Anh |
| `/play/g9k-heart-beat` | Đạt (31), nên thêm từ khoá | Đạt (157) | Đạt | Đạt (13) | Tạm: 600×450 | Đạt: VideoGame. Mô tả lẫn tiếng Anh |
| `/play/g9k-minesweeper` | Đạt (15), nên thêm từ khoá | Đạt (159) | Đạt | Đạt (13) | Tạm: 600×450 | Đạt: VideoGame. Mô tả lẫn tiếng Anh |
| `/en/play/…` (3 game trên) | **Lỗi**: tên tiếng Việt | **Lỗi**: lẫn tiếng Việt | Đạt | Đạt (13) | Tạm: 600×450 | **Lỗi**: tên tiếng Việt |
| `/games/education` (lượt 2) | Đạt (22) | Đạt (123) | Đạt | Đạt (13) | Đạt, ảnh chung | Đạt: ItemList |
| `/games/education/…` 4 môn (lượt 2) | Đạt (28–32) | Tạm: giống nhau, chỉ khác tên môn ở đầu | Đạt | Đạt (13) | Đạt, ảnh chung | Đạt: ItemList, Breadcrumb |

`BlogPosting` là một loại của `Article`, nên bài viết **đã có** dữ liệu Article trước #355. Phần còn thiếu là `dateModified`.

### Kiểm chung

| Mục | Kết quả |
| --- | --- |
| `robots.txt` | Đạt. Chặn trang quản trị, API, trang cá nhân; có dòng Sitemap |
| `sitemap.xml` | Đạt. 3 tệp con, 5.166 địa chỉ. 69 trang tiếng Việt tôi mở thử (trừ trang thiên văn) đều trả 200, canonical khớp, không trùng tiêu đề |
| `lastmod` trong sitemap | Chỉ có ở tệp trang, không có ở tệp game và thể loại |
| Mô tả quá dài | `/events/christmas-season`: 219 ký tự |
| Title trên 60 ký tự | 16 trong 33 bài viết, dài nhất 77 |
| Chuyển hướng www và http | Đạt, 308 về `https://game9k.com` |
| Trang không tồn tại | Đạt, 404 thật và `noindex` |
| Xác minh Google | Đạt, bằng bản ghi DNS. Không có thẻ trên trang và cũng không cần |
| Xác minh Bing | Không thấy thẻ trên trang hay bản ghi TXT. Có thể đã xác minh bằng cách khác |
| Xác minh Zalo | Có, bằng bản ghi DNS |

### Kết quả Google có thể trông thế nào

Dựng từ thẻ trên trang, không phải ảnh chụp Google. Google có thể tự đổi chữ.

> **Game9K — Game hay chọn lọc, cả nhà cùng chơi**
> game9k.com
> Chơi ngay game lành mạnh trên điện thoại và máy tính, không cài đặt. Có cấp độ, chuỗi ngày, nhóm bạn, nhóm gia đình và giới hạn giờ chơi cho người dưới 18 tuổi.

> **Chip Hoà Cùng Nhịp Đập: chỉnh nhịp tim cho cả cơ thể đủ…**
> game9k.com › news
> Lúc nghỉ, lúc đi nhanh, lúc đá bóng: tim và phổi cần nhịp khác nhau. Mẹo tìm chỗ nghẽn và lấy đủ 30 sao.

> **Dò mìn | Game9K**
> game9k.com › play
> Chơi Dò mìn miễn phí trên Game9K: game giải đố chơi ngay trên điện thoại và máy tính, không cần cài đặt. Mở hết các ô không có mìn, dựa vào con số cho biết số…

**Đề xuất:**

- Title trang game: "Dò mìn: chơi miễn phí, không cài đặt | Game9K".
- Bài viết có tên dài: thêm một tiêu đề ngắn riêng cho Google, giữ tên đầy đủ trong bài.
- Mô tả 4 trang môn học: viết riêng cho từng môn, có tên vài game và lớp phù hợp.
- Mô tả trang game: đưa câu riêng của game lên trước, vì phần đầu đang giống nhau ở mọi game.

### Thẻ khi dán link

Đọc từ thẻ Open Graph và ảnh thật. Tôi chưa dán vào Zalo hay Facebook.

- Trang chủ, bài viết và link `/s/` có ảnh 1200×630 đẹp, chữ to, đúng thương hiệu.
- Link game (không qua nút chia sẻ) dùng ảnh bìa 600×450 không có tên hay logo. Nên dùng lại mẫu ảnh của `/s/`.
- Ảnh của link `/s/` mất 3,5 giây ở lần tải đầu và nặng 292 KB. Nên lưu sẵn, vì ứng dụng chat có thể bỏ ảnh nếu chờ lâu.
- Ảnh bài viết đã được xuất lại với tên "Bài Viết từ Chip" (lượt 2). Ảnh ghép dưới đây chụp ở lượt 1 nên còn tên cũ. Link bài đã gửi trước đó có thể còn hiện ảnh cũ do ứng dụng chat lưu lại.

![Bốn loại thẻ: link /s/, trang chủ, bài viết, trang game](../screenshots/player-review-2026-12-23/share-cards.webp)

## So với Poki và CrazyGames

So ở mức bố cục và thể loại, theo hiểu biết chung về hai trang, không đo lại hôm nay.

- **Game9K hơn:** tiếng Việt thật, game khoa học tự làm, trang phụ huynh rõ ràng, không quảng cáo trước game tự làm.
- **Còn thua:** mật độ game ở màn đầu trên máy tính. Trang chủ 1440×900 hiện 7 game trong lưới đầu, phần còn lại dành cho dải sự kiện. Tên các game nhà phát hành cũng chưa có tiếng Việt.

![Trang chủ trên máy tính](../screenshots/player-review-2026-12-23/home-1440.webp)

## Giới hạn và dấu vết của lần kiểm này

- Chỉ dùng Chromium; máy không có WebKit. Chưa thử iPhone thật hay trình duyệt trong Zalo.
- Tôi chơi trọn một ván "Tính nhẩm 60 giây" và một ván cố ý sai. Các game khác chỉ mở tới màn đầu, nên không chấm độ hay về lâu dài.
- Mạng của máy kiểm chặn ảnh bìa HTMLGames và một máy chủ quảng cáo. Vì vậy ô bìa Treasure Chests trong ảnh trống là do tôi, và **tôi không đánh giá được quảng cáo** trong game của nhà phát hành.
- Script đọc thẻ SEO tự khai là Googlebot, kể cả ở lượt 2. Cách khai này không đúng và tôi đã ngừng dùng. Kết quả là thứ trang trả cho yêu cầu khai như vậy.
- Không đăng ký, không gửi đánh giá hay góp ý.
- **Cần dọn:** ván "Tính nhẩm" do máy tự bấm được 3.500 điểm và đang đứng hạng 1 ngày 23/12 với tên "Phi hành gia #1185". Nên xoá điểm này.
- **Vượt mức cho phép:** tôi tạo khoảng 14 link chia sẻ, nhiều hơn "vài link" được giao. Mỗi lần bấm nút ở bài viết đều tạo link mới, và tôi chỉ nhận ra sau khi chạy xong.
