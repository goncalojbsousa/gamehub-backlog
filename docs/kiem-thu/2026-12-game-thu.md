# Báo cáo Đội Game thủ, 19/12/2026

Người viết: Đội Game thủ (phiên con của phiên PM). Đội Kỹ thuật lo lỗi mã, hiệu năng, bảo mật; báo cáo này nhìn Game9K bằng mắt người chơi.

## Cách thử

- Bản build trên máy (`next build` + `next start`, nhánh `main` tại `23c5635`), Playwright giả lập iPhone 13, Galaxy (Android) và laptop 1440×900. Ảnh trong báo cáo chụp ở `deviceScaleFactor` 2, lưu ở [`anh/`](anh/).
- Không có database: các phần cần dữ liệu (thử thách ngày, Bản đồ 9K, studio đã đăng nhập) hiện trạng thái lỗi có nút "Thử lại". Đó là do máy thử, không tính là lỗi.
- Trang thật https://game9k.com chỉ được xem: 4 lượt tải trang, không đăng ký, không gửi form.
- Chơi bằng thao tác thật trong khung game (chạm, vuốt, phím), đọc tin nhắn SDK `g9k:round_start` / `round_end` mà game gửi lên trang.
- **Giới hạn:** máy thử không tải được bản build game từ GamePix (`games.builds.gamepix.com` bị chặn), nên 10 game studio chỉ tới được màn chờ của GamePix. Phần chấm game studio dưới đây dựa trên trang chơi bao quanh game, không phải bản thân game. Cần chơi lại trên điện thoại thật.

## Tóm tắt

- **Không thấy vi phạm luật cấm (P0).** Kho đang hiện 339 game; quét tên và mô tả không có game bài, cờ bạc, hộp quà ngẫu nhiên, người ngoài hành tinh hay ma quỷ. Chỉ có Ludo và Rắn và thang (xúc xắc, được phép, không lên trang chủ theo A2). Câu chữ tiếng Việt không có "sắp mất chuỗi", "đừng bỏ lỡ", "chỉ còn".
- **Lỗi nặng nhất: nút 🎲 "Chơi ngẫu nhiên" dưới mọi game và nút "Chơi game cùng Chip" ra trang 404**, cả trên game9k.com. Đã sửa.
- Đã sửa thêm 7 lỗi nhỏ (gợi ý game đã gỡ, "Kỷ lục 0", câu tìm kiếm tự mâu thuẫn, nhãn "5 phút", tên game chưa dịch, "1 results", công cụ chụp ảnh giả sai trạng thái đăng nhập).
- Điểm mạnh so với Poki/CrazyGames: game tự làm có Chip, chạy offline, không quảng cáo; trang chơi có kỷ lục, Thách bạn, "Chơi tiếp" không tự chạy; Ô ăn quan, Cờ caro mà hai trang kia không có.
- Điểm yếu: chữ nhỏ (42% chữ trên trang chủ điện thoại dưới 14px), thẻ kết quả bật lên sau mọi ván, game tự làm chỉ có tiếng Việt và tiếng Anh.

## Hành trình từng nhân vật

### 1. Minh, 10 tuổi: iPhone, lần đầu, chưa đăng nhập

![Trang chủ trên iPhone](anh/home-phone-first-minute.jpg)

- **10 giây đầu:** hiểu ngay đây là chỗ chơi game: tiêu đề "Kho game chơi ngay", hàng thể loại, thẻ lớn "Xe ủi tuyết" với nút vàng **Chơi ngay**. Một chạm là vào trang game, khung game nằm trọn màn đầu (cao 461/658 px).
- **Vui:** Chip ở góc, đèn Giáng Sinh trên thanh đầu, Mê cung Giáng Sinh và Xây tháp hiểu trong 5 giây.
- **Vấp:**
  - Bấm 🎲 dưới game hoặc "Chơi game cùng Chip" ở Nhà của Chip thì ra **"Không tìm thấy trang"** (đã sửa).
  - Thua một ván Cờ caro thì thẻ ghi "Kỷ lục cá nhân **0**" và mời "Thách bạn" vượt 0 điểm (đã sửa, ảnh dưới).
  - Thẻ kết quả bật lên che game sau **mỗi** ván, kể cả ván Xây tháp 5 giây. Với bé 10 tuổi, mỗi lần thua lại phải tìm nút "Chơi lại" giữa 5 nút.
  - **Khai năm sinh:** khách không có chỗ khai. Bảng "Bạn sinh năm nào?" chỉ hiện sau lần đăng nhập đầu. Vậy Minh chơi khách thì không có giới hạn 60 phút/game, 180 phút/ngày. Đúng với luật hiện tại ("chỉ áp dụng khi Game9K biết con dưới 18") nhưng là khoảng trống lớn: trẻ em thường chơi không tài khoản. Xem đề xuất 6.

| Trước | Sau khi sửa |
|---|---|
| ![](anh/result-card-zero-before.jpg) | ![](anh/result-card-zero-after.jpg) |

### 2. Lan, 16 tuổi: Android tầm trung, mạng chậm, mở link trong Zalo

Giả lập: Galaxy, chuỗi nhận dạng trình duyệt Zalo, mạng 1,6 Mbps, trễ 400 ms, CPU chậm 4 lần.

![Xe ủi tuyết trên Android mạng chậm](anh/snow-plow-start-slow-android.jpg)

- HTML trang chủ hiện sau 1,3 giây, nút vào game bấm được sau **1,6 giây**, trang yên sau 7,2 giây. Bấm "Chơi ngay" thì khung game có sau 0,4 giây.
- **Vấp:** game đầu tiên được mời là **Xe ủi tuyết 3D**, nặng nhất kho (three.js + 430 KB mã game). Trên máy tầm trung mạng chậm, game nhẹ như Mê cung Giáng Sinh hợp làm cú chạm đầu hơn.
- Màn bắt đầu của Xe ủi tuyết khác mọi game khác: nút "Bắt đầu dọn tuyết" xám mờ, chữ thưa; chữ trên thanh trạng thái khi chơi chỉ 9–11 px ("Trùm Sừng Đỏ · 2031 máu", "Phản đòn trùm").
- Không cuộn ngang, không lỗi JavaScript, không ô nhập làm iPhone phóng to (119/119 test điện thoại xanh).

### 3. Anh Tuấn, 32 tuổi: laptop 1440×900, tìm game 10 phút buổi tối rồi rủ gia đình

![Trang chủ laptop](anh/home-laptop-1440.jpg)

- Trang chủ dùng hết bề ngang: thẻ nổi bật bên trái, lưới game bên phải, khối Mùa Giáng Sinh có 6 ô. Trang chơi có cột bên phải (bảng xếp hạng, thông tin game). Tốt, ngang Poki.
- **Tìm game bằng câu tự nhiên** "game hay 10 phút buổi tối":

| Trước | Sau khi sửa |
|---|---|
| ![](anh/search-10-minutes-before.jpg) | ![](anh/search-10-minutes-after.jpg) |

  - Trước: dòng trên cùng nói "Đã tìm xong — **chưa có game nào khớp**" trong khi ngay bên dưới là 8 game hợp ý; nhãn đã hiểu ghi "**Chỉ có 5 phút**" dù anh gõ 10 phút.
  - Sau: "Trợ lý đã chọn sẵn vài game hợp ý bạn ở bên dưới", nhãn "Chơi nhanh vài phút" (đủ 12 ngôn ngữ).
  - Còn lại: chữ "buổi tối" chưa được hiểu, thành nhãn rỗng "“buổi”". Đề xuất 7.
- **Rủ gia đình** (/family): rõ ràng, có ô biệt danh, mã mời, tạo nhóm, ghi chú giới hạn giờ cho người dưới 18 và "Hỏi Chip về game" có công tắc cho phụ huynh. Luồng tạo nhóm cần database nên chưa đi hết.

### 4. Cô Hoa, 55 tuổi: ít dùng công nghệ, cần chữ to

Giả lập cỡ chữ hệ thống 150% trên iPhone.

| Trang chủ ở cỡ chữ 150% | Thử thách hôm nay ở cỡ chữ 150% |
|---|---|
| ![](anh/large-text-home-150.jpg) | ![](anh/large-text-daily-chip-covers-button.jpg) |

- Ở cỡ chữ thường, **168/398 dòng chữ trên trang chủ dưới 14 px** (nhãn thể loại 12 px, "GAME NOEL NỔI BẬT" 11 px). Trang /parents thì không dòng nào dưới 14 px: làm được.
- Ở 150%: không trang nào cuộn ngang (tốt). Nhưng nhãn "GAME NOEL NỔI BẬT" đè lên tên "Xe ủi tuyết", hai nút che kín ảnh; **nút tài khoản biến khỏi thanh trên** (cô không tìm được chỗ đăng nhập); nút tròn của Chip che nút "Chơi một game ngay".
- Câu chữ dễ hiểu, giọng thân thiện; "Mỗi việc vài giây. Không làm cũng không sao." ở Nhà của Chip rất hợp người lớn tuổi.

### 5. Studio indie: nộp game, xem launchpad

![Nộp game khi chưa đăng nhập](anh/studio-submit-signed-out.jpg)

- /studio khi chưa đăng nhập: có lời giới thiệu, hướng dẫn SDK một dòng, nút đăng nhập. /studio/submit: "Đăng nhập để mở studio hoặc nộp game". /launchpad nói rõ "Game9K chưa nhận tiền của người chơi". Rõ ràng, trung thực.
- **Phát hiện khi thử:** công cụ chụp ảnh `tools/screens/shot.cjs` (và 5 chỗ khác, gồm `tests/mobile/helpers.mjs`) giả "chưa đăng nhập" bằng `{}`. NextAuth đọc `{}` là **đã đăng nhập**, nên ảnh chụp và test điện thoại của trang studio, nhóm từ trước tới nay thực ra chụp trạng thái "đã đăng nhập nhưng tải lỗi" ("Chưa tải được studio của bạn"). Đã sửa thành `null`; test điện thoại vẫn 119/119 xanh.

## Chip

![Điện thoại, Nhà, Garage của Chip và Thời gian chơi](anh/chip-pages-phone.jpg)

- Chip luôn là chú cáo tên "Chip" không dấu ở vi, en, ja, ar ("Chip のスマホ", "هاتف Chip"). Giọng thân thiện, không doạ: "Bỏ lỡ hôm nào cũng không mất gì", Chip chỉ "hơi buồn ngủ", không đói hay ốm.
- Họ nhà Cún (/chip/family): 10 nhân vật, mỗi người một tính cách và việc kể ở chặng nào. Dễ thương.
- **Vấp:** nút tròn Chip ở góc phải dưới đè chữ ở nhiều trang (Garage: "Chặng Trái Đất đạt 25…" bị che; Nhà của Chip: đè thẻ "Chip lớn lên").

![Nút Chip đè chữ ở Garage](anh/chip-button-covers-garage-text.jpg)

## Nhóm, Hành trình, Bản đồ 9K

- /journey: "Tàu của bạn", chặng 1/10 Trái Đất, "Chơi xong một lượt là tàu có XP đầu tiên. Không cần tài khoản." Người mới không thấy hàng số 0 khô khan. Tốt.
- /universe cần database (máy thử báo "Có trục trặc nhỏ", có nút Thử lại và lối "Chơi game"): không trang cụt.
- /friends, /family: nêu rõ "Không nhắn tin, không ai thấy thời gian chơi của bạn".

## Đa ngôn ngữ

| Ngôn ngữ | Kết quả |
|---|---|
| vi | Chuẩn, có dấu, ngắn. |
| en | Tốt. Lỗi "**1 results** for …" (đã sửa thành "Results for “…”: 1"). Lẫn hai kiểu dấu nháy "Chip’s phone" / "Chip's Garage". |
| ja | Tự nhiên ("今日は何で遊びたい？"). Lỗi: khối Mùa Giáng Sinh trên trang chủ hiện tên game tiếng Việt "**Đấu pháo tuyết**" (đã sửa, nay "雪玉バトル"). |
| ar | `dir="rtl"`, chữ chạy phải sang trái, "Chip" giữ chữ Latin. |

| Trước (ja) | Sau (ja) | Tiếng Ả Rập |
|---|---|---|
| ![](anh/season-title-ja-before.jpg) | ![](anh/season-title-ja-after.jpg) | ![](anh/home-arabic-rtl.jpg) |

- **Game tự làm chỉ có tiếng Việt và tiếng Anh** (`T('…', '…')` trong `public/g/shell.js`). Người chọn ja, ar, ko… thấy trang tiếng của mình nhưng game tiếng Anh. Đề xuất 5.

## Bảng chấm game tự làm

Thang 1–5. "Dễ hiểu" = hiểu cách chơi sau 10 giây không cần đọc dài. Chơi trên iPhone 13 giả lập; SDK là tin nhắn game gửi lên trang.

### Đang trên kệ (14 game)

| Game | Dễ hiểu | Vui | Muốn chơi lại | Đẹp | Ghi chú |
|---|---|---|---|---|---|
| Mê cung Giáng Sinh | 5 | 4 | 4 | 5 | Đẹp nhất nhóm 2D. Nhặt chữ Đ-È-N, chữ giả khác hẳn chữ thật. SDK `ready` + `round_start`. |
| Xây tháp | 5 | 4 | 4 | 4 | Một chạm, "Hoàn hảo!" bay lên. Thẻ kết quả bật lên sau mỗi ván 5 giây hơi phiền. |
| Cờ caro | 5 | 4 | 4 | 4 | Quen với người Việt, 3 mức. Thua thì từng hiện "Kỷ lục 0" (đã sửa trên trang). |
| Tính nhẩm 60 giây | 5 | 3 | 4 | 4 | Rõ ngay, có nhân điểm ×5. Ít bất ngờ sau vài ván. |
| Ghép số 2048 | 5 | 4 | 4 | 3 | Vuốt mượt. Bàn hơi trơn so với 2048 trên Poki; nút "Kết thúc lượt" chỉ cao 36 px. |
| Cờ vua Thang Đấu | 4 | 4 | 5 | 5 | Đối thủ có tên, có lời ("Bé Su: Em mới thuộc cách đi con mã thôi"), muốn leo tiếp. |
| Cờ vua 3D | 4 | 4 | 3 | 5 | Bàn 3D đẹp, gợi ý ô sáng. Thua bằng "Xin thua" gửi điểm 0. |
| Đấu pháo tuyết | 4 | 4 | 4 | 4 | Có gió, 3 mức máy, 2 người một máy, 5 đồi. Màn chọn khá nhiều lựa chọn trước khi chơi. |
| Xe ủi tuyết | 3 | 4 | 4 | 4 | Chip lái 9KPlow, chơi cùng 4 người. Màn bắt đầu khó tìm nút, chữ trên thanh 9–11 px, nặng cho máy yếu. |
| Bắn sao trong vòng tròn | 3 | 4 | 3 | 4 | Hai ngón (trái bay, phải ngắm) khó cho trẻ nhỏ; có chữ gợi ý ngay trong màn. Nút tắt tiếng 36 px. |
| Sudoku 4 mức | 4 | 3 | 4 | 4 | Có hoàn tác, gợi ý. Đầu Chip lúc tải đè ô "Lỗi" trên thanh trạng thái. |
| Ô ăn quan | 3 | 4 | 4 | 4 | Trò dân gian Poki không có. Nhiều trẻ không biết luật; có nút "Luật chơi" nhưng nhỏ. Đầu Chip đè ô "Máy". |
| Dò mìn | 3 | 3 | 4 | 4 | Có nút chuyển Mở / Cắm cờ cho điện thoại (tốt). Ván thua gửi `round_end` không điểm (đúng). |
| Gấp chuỗi | 2 | 3 | 3 | 4 | Ý tưởng khoa học hay (gấp protein mô hình HP), nhưng "năng lượng −1, càng thấp càng tốt" khó hiểu trong 10 giây. |

### Đã gỡ khỏi kệ nhưng còn mở bằng link (5 game)

| Game | Dễ hiểu | Vui | Muốn chơi lại | Đẹp | Ghi chú |
|---|---|---|---|---|---|
| Lật thẻ trí nhớ | 5 | 3 | 3 | 3 | Vẫn được gợi ý ở /me/skills và /me/challenges (đã bỏ). |
| Chạm nhanh | 5 | 3 | 3 | 3 | Vẫn được mời ở /me/time **trên game9k.com** (đã đổi sang Tính nhẩm 60 giây). |
| Xếp 5 bi cùng màu | 4 | 3 | 3 | 3 | Ô 30 px, nhỏ trên điện thoại. |
| Rắn săn mồi | 5 | 3 | 3 | 2 | |
| Nối số 1→25 | 5 | 3 | 3 | 3 | Ô số 34 px. |

Ngoài ra `public/g/bubble-pop.html` không nằm trong danh sách game: đó là ví dụ SDK cho studio (`/playground/test-game`), không phải lỗi.

### Ảnh game trên iPhone

![](anh/own-games-phone-1.jpg)
![](anh/own-games-phone-2.jpg)
![](anh/own-games-phone-3.jpg)

## So với Poki và CrazyGames

So theo hiểu biết chung (máy thử không mở được poki.com).

| | Game9K hơn | Game9K thua |
|---|---|---|
| Phút đầu | Tiếng Việt, thẻ nổi bật có nút "Chơi ngay" và "Chơi cùng bạn"; không quảng cáo trước lượt đầu. | Poki mở thẳng vào lưới ảnh dày đặc, không chữ nhỏ; Game9K nhiều khối (mùa lễ, hành trình, Chip) trước khi thấy hết kho. |
| Tìm game | Gõ câu tự nhiên, trợ lý nói lý do, hiện nhãn đã hiểu bỏ được. Poki/CrazyGames chỉ tìm theo tên. | Kho nhỏ (339 game hiện so với hàng nghìn); hiểu câu còn hụt ("buổi tối"). |
| Trong lúc chơi | Màn hình không tắt, khoá xoay, chơi offline game nhà làm, hỗ trợ màu, "Chơi tiếp" không tự chạy. | Thẻ kết quả che game sau mọi ván; Poki để game tự lo màn thua. |
| Sau khi chơi | Kỷ lục, Thách bạn qua link, XP, chuỗi ngày có ngày nghỉ, nhóm gia đình. CrazyGames chỉ có tài khoản và bạn bè. | |
| Game riêng | Ô ăn quan, Cờ caro, Cờ vua Thang Đấu có nhân vật; game theo mùa có Chip. | Số lượng ít, chỉ 2 ngôn ngữ trong game. |
| Trẻ em | Không cờ bạc, không chat người lạ, Chip không bao giờ ốm hay bỏ đi. | Khách nhỏ tuổi không có giới hạn giờ (chỉ tài khoản). |

## Danh sách vấn đề

### P0 (vi phạm luật cấm)

Không có. Có một điểm nên cân nhắc: khối Mùa Giáng Sinh đếm từng giây "Game mới mở sau 20:59:59". Giờ là thật (game ngày mai mở lúc 0 giờ), không phải đếm ngược giả, nhưng số giây nhảy liên tục dễ tạo cảm giác hối thúc. **Đã sửa** (22/12/2026): câu tĩnh "Game mới mở lúc 0 giờ", không còn đồng hồ giây ở khối mùa lễ, lịch quà và trang Đêm Giáng Sinh.

### P1

| # | Vấn đề | Nơi | Trạng thái |
|---|---|---|---|
| 1 | `/play/random` trả 404 (cả game9k.com): nút 🎲 dưới mọi game và "Chơi game cùng Chip" dẫn vào trang cụt. Do middleware soft-404 (19/12) coi `random` là mã game lạ. | `src/middleware.ts`, `src/lib/catalog/play-known.ts` | **Đã sửa** + test |
| 2 | Trang Thời gian chơi, Kỹ năng, Thách đấu gợi ý game đã gỡ (Chạm nhanh, Lật thẻ). | `/me/time`, `/me/skills`, `/me/challenges` | **Đã sửa** + test |
| 3 | Thua ván (điểm 0) thì thẻ và dải dưới game ghi "Kỷ lục 0" và mời "Thách bạn" vượt 0 điểm. | thẻ kết quả, dải kỷ lục | **Đã sửa** + test |
| 4 | /search ghi "chưa có game nào khớp" ngay trên 8 game hợp ý; "10 phút" thành nhãn "Chỉ có 5 phút". | `/search` | **Đã sửa** + test |
| 5 | Công cụ chụp ảnh và test điện thoại giả "chưa đăng nhập" bằng `{}`, NextAuth coi là đã đăng nhập: ảnh và test của trang studio, nhóm sai trạng thái. | `tools/screens/*`, `tests/mobile/*` | **Đã sửa** |
| 6 | Ở cỡ chữ lớn, nút tài khoản biến khỏi thanh trên; nhãn đè tên game ở thẻ nổi bật. | thanh trên, thẻ nổi bật trang chủ | Đề xuất 3 |
| 7 | Khách nhỏ tuổi không khai được tuổi nên không có giới hạn giờ. | toàn trang | **Đã làm** 19/12/2026: hỏi tuổi khách, `docs/nghiep-vu/50-hoi-tuoi-khach.md` |
| 8 | Game studio từ GamePix tải thêm Google Tag Manager và iubenda bên trong khung game; trên máy thử, mọi game GamePix hiện màn chờ "TenTrix · OK, PLAY NOW!" thay vì game. Có thể do máy thử chặn build; cần Đội Kỹ thuật kiểm trên trang thật (dữ liệu trẻ em, luật A7). | trang chơi game studio | Chuyển Đội Kỹ thuật |

### P2

| # | Vấn đề | Trạng thái |
|---|---|---|
| 9 | Tên game tự làm chưa dịch ở khối Mùa Giáng Sinh (ja, ar, en…). | **Đã sửa** + test |
| 10 | Tiếng Anh "1 results for". | **Đã sửa** |
| 11 | 42% chữ trên trang chủ điện thoại dưới 14 px. | Đề xuất 3 |
| 12 | Nút tròn Chip đè chữ và nút (Garage, Nhà của Chip, Thử thách hôm nay ở chữ lớn). | Đề xuất 4 |
| 13 | Thẻ kết quả bật lên che game sau mọi ván, kể cả ván 5 giây. Nút "Thách bạn", "Chia sẻ" chỉ cao khoảng 40 px. | **Đã sửa** (thẻ nhẹ, nút 44 px; `docs/nghiep-vu/49-chip-hoa-tieu.md` §3) |
| 14 | Game tự làm chỉ có vi/en. | Đề xuất 5 |
| 15 | Finder không hiểu "buổi tối", để lại nhãn rỗng "“buổi”". | Đề xuất 7 |
| 16 | Xe ủi tuyết: nút bắt đầu xám mờ, chữ 9–11 px; là game đầu tiên được mời dù nặng nhất. | Đề xuất 8 |
| 17 | Đầu Chip lúc tải đè thanh trạng thái (Sudoku, Ô ăn quan). | Đề xuất 8 |
| 18 | Link thách đấu/chia sẻ hết hạn (`/c/…`, `/s/…`): không có `<h1>`, chỉ một nút "Về trang chủ", không có game để chơi tiếp. | Đề xuất 9 |
| 19 | Game cờ (Cờ caro, Ô ăn quan, Cờ vua 3D) gửi điểm 0 khi thua, thay vì kết thúc không điểm như Dò mìn: số 0 vẫn vào bảng xếp hạng và kỷ lục đã lưu. | Đề xuất 10 |
| 20 | Ô 30–34 px ở Xếp 5 bi, Nối số (game đã gỡ). | Để nguyên |

## 10 đề xuất đáng làm nhất (tác động trên công sức, cao xuống thấp)

1. **Thêm test điện thoại bấm thật nút 🎲 và "Chơi game cùng Chip"** (đi theo chuyển hướng, phải tới một `/play/<game>` trả 200). Lỗi 404 hôm nay lọt vì không test nào đi qua middleware. Công sức: 1 giờ.
2. **Thẻ kết quả nhẹ cho ván ngắn:** ván dưới 60 giây hoặc không phá kỷ lục thì chỉ hiện dải nhỏ dưới game ("+7 XP · Chơi lại · Thách bạn"); thẻ lớn để dành cho kỷ lục mới. Game không bị che, bé 10 tuổi chơi lại một chạm. Công sức: nửa ngày.
3. **Chữ tối thiểu 14 px trên điện thoại** cho nhãn thể loại, huy hiệu, chú thích; thẻ nổi bật cao theo nội dung thay vì cố định; giữ nút tài khoản khi chữ to. Một lượt chỉnh lớp CSS chung, rồi chạy lại đo "dòng dưới 14 px". Công sức: 1 ngày.
4. **Chừa chỗ cho nút Chip:** thêm khoảng đệm cuối trang bằng chiều cao nút, hoặc thu nút thành nửa hình khi cuộn. Công sức: 2 giờ.
5. **Game tự làm theo 12 ngôn ngữ:** chuyển `T(vi, en)` sang bảng chữ theo ngôn ngữ (ít nhất tên, hướng dẫn, nút). Bắt đầu với 6 game nhiều lượt chơi nhất. Công sức: 2–3 ngày.
6. **Khách khai tuổi nhẹ:** một câu "Bạn bao nhiêu tuổi? Dưới 13 / 13–17 / 18+" lưu trên máy, hỏi một lần sau ván đầu; khách dưới 18 có cùng giới hạn giờ như tài khoản. Cần chủ dự án duyệt vì đụng luật dữ liệu trẻ em. Công sức: 1 ngày.
7. **Finder hiểu thời gian cụ thể:** "buổi tối", "trước khi ngủ", "10 phút" → nhãn đúng số phút người chơi gõ; bỏ nhãn từ rỗng như "“buổi”". Công sức: nửa ngày.
8. **Chuẩn hoá màn bắt đầu game tự làm:** một nút vàng "Bắt đầu" như các game khác (Xe ủi tuyết), chữ thanh trạng thái ≥ 12 px, đầu Chip lúc tải không đè thanh trạng thái; mời game nhẹ (Mê cung Giáng Sinh) làm cú chạm đầu cho máy yếu, mạng chậm. Công sức: 1 ngày.
9. **Link hết hạn có lối chơi tiếp:** `/c/…`, `/s/…` hết hạn thì hiện tên game của link (nếu còn), nút "Chơi game này" và 4 game gợi ý, có `<h1>`. Công sức: nửa ngày.
10. **Game cờ thua thì kết thúc không điểm:** Cờ caro, Ô ăn quan, Cờ vua 3D gọi `round.end()` không số khi thua, như Dò mìn; bảng xếp hạng và kỷ lục không còn số 0. Công sức: 2 giờ.

## Những gì đã sửa trong PR này

- `/play/random` không còn 404 (`PLAY_STATIC_ROUTES` trong `src/lib/catalog/play-known.ts`; test liệt kê mọi route tĩnh cạnh `/play/[id]`).
- Gợi ý "bắt đầu từ đây" chỉ dùng game còn trên kệ (`src/data/own-game-picks.ts`).
- Thẻ kết quả và dải kỷ lục: điểm 0 không thành kỷ lục, không mời Thách bạn (`canChallengeWith`, `shownBest` trong `src/components/play/play-extras.ts`).
- /search: dòng trạng thái mới `search.finderLine`; nhãn `finder.say.time.short` đổi sang "vài phút" ở 12 ngôn ngữ (câu cũ vẫn đọc được để link cũ không hỏng).
- Tên game tự làm được dịch ở khối Mùa Giáng Sinh.
- Tiếng Anh "Results for “…”: {count}".
- Giả "chưa đăng nhập" bằng `null` trong công cụ chụp ảnh và test điện thoại.
- Test: `tests/player/qa-player-2026-12.test.ts` (9 ca). `npm run test:player` 753/753 xanh, `npm run test:mobile` 119/119 xanh, tsc và lint sạch.
