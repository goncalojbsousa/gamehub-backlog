# 95 · Góp ý theo từng game, dưới bài hướng dẫn (đề xuất chờ duyệt)

Chủ dự án, 23/12/2026: "Ở mỗi trang hướng dẫn game này đều cho game thủ bình luận ở bên dưới. Các nội dung bình luận bao gồm gợi ý nâng cấp thêm tính năng cho game, nhận xét điều gì chưa được và điều gì tốt ở game. Cho các liên kết khi game này có bản cập nhật mới phù hợp với những gợi ý thay đổi game của game thủ ... Cùng các button chia sẻ những gợi ý tưởng này ra mạng xã hội ... Hãy lên mạng tìm hiểu đề xuất những tính năng này hợp lý nhất và hiệu quả, như các game portal lớn xịn xò khác đã làm."

Nghiên cứu, có nguồn:
- Các cổng lớn làm thế nào: [`docs/research/gop-y-binh-luan-cong-game-2026-12.md`](../research/gop-y-binh-luan-cong-game-2026-12.md).
- Luật và an toàn trẻ em: [`docs/research/binh-luan-an-toan-tre-em-2026-12.md`](../research/binh-luan-an-toan-tre-em-2026-12.md).

## 1. Các cổng lớn làm gì

| Cổng | Có bình luận chữ công khai? | Cách làm |
| --- | --- | --- |
| Poki | Không | Chỉ thích / không thích |
| CrazyGames | Chưa thấy nguồn xác nhận có | Thích / không thích. Ai bấm không thích được hỏi lý do, studio đọc lý do trong trang dành cho nhà phát triển |
| Coolmath Games | Không | Chủ trương không chat, không bắt buộc tài khoản |
| Roblox | Có, chỉ 13+ | Lọc chữ, kiểm tra tuổi, có nút báo cáo |
| Steam | Có (đánh giá) | Đề xuất / Không đề xuất, nút "Hữu ích", nhà phát triển trả lời, tự phát hiện đánh giá dồn dập (review bomb) |
| itch.io, Newgrounds | Có | Tác giả bật và tự kiểm duyệt |
| Canny, Featurebase, Minecraft Feedback | Bảng ý tưởng | Bình chọn, trạng thái Đang xem / Sẽ làm / Đã làm; báo cho người đã bình chọn khi ý tưởng được làm |

Không cổng game nào có nút chia sẻ cho từng bình luận. Cổng cho trẻ em (Poki, Coolmath, Toca Boca) đều không có chữ tự do.

## 2. Luật phải theo

- **Nghị định 147/2024:** muốn bình luận phải xác thực bằng số điện thoại Việt Nam; tài khoản người dưới 16 tuổi do cha mẹ đăng ký. Trang có bình luận công khai có thể bị coi là mạng xã hội và phải xin phép hoặc thông báo, tuỳ lượng truy cập; **cần luật sư trả lời**.
- **Nghị định 330/2026:**
  - Điều 31: phạt nếu không ngăn trẻ tự tạo tài khoản, hoặc không có cách cho cha mẹ tạo tài khoản cho con.
  - Điều 60: phạt nếu thiếu đồng ý. Trẻ dưới 7 tuổi cần cha mẹ đồng ý; từ 7 tuổi cần cả trẻ và cha mẹ đồng ý.
- **COPPA:** cho trẻ dưới 13 đăng chữ công khai bị coi là thu thập dữ liệu cá nhân, trừ khi gỡ hết thông tin cá nhân trước khi hiện.
- **Luật của Game9K:** A7 (không chat giữa người với người, chỉ người với Chip), P15 (lúc đang chơi chỉ hiện game), không dùng mẹo ép bấm.

## 3. Đề xuất: "Góp ý cùng Chip"

Dưới mỗi bài hướng dẫn `/news/[slug]` và ở phần thông tin của game (ngoài khung game).

### 3.1 Ai cũng góp ý được bằng thẻ, kể cả trẻ em và khách

Ba nhóm thẻ đúng như chủ dự án yêu cầu:

- **Điều tốt:** "Hình đẹp", "Dễ hiểu", "Vui khi chơi cùng bạn", "Học được điều mới"…
- **Chưa ổn:** "Khó quá", "Dễ quá", "Chậm / giật", "Không hiểu luật", "Gặp lỗi"…
- **Gợi ý:** "Thêm màn", "Thêm nhân vật", "Thêm chế độ hai người", "Thêm nhạc"… Mỗi game có thể có thẻ riêng do đội Game9K soạn.

Trên trang chỉ hiện **số đếm gộp**: "Điều game thủ thích nhất: Hình đẹp (128)". Không hiện tên, không hiện lời của ai. Không lưu mã thiết bị; mỗi lượt bấm chỉ giới hạn tần suất như `/feedback`.

### 3.2 Chữ chi tiết, riêng tư, cho mọi người

Chủ dự án, 23/12/2026: "Trẻ em thì góp ý cải tiến game bằng các nút chọn có sẵn, cộng với nếu nhập chữ chi tiết thì ở chế độ private và chỉ admin của Game9K xem được ... để các góp ý này cũng có thể đến được với các game studio để họ cải thiện cho các game phiên bản version mới ... Chỉ cần UUID ẩn danh của game thủ nhỏ tuổi."

- **Mọi người chơi**, kể cả trẻ em và khách, ngoài thẻ còn được viết thêm chữ (tuỳ chọn, tối đa 500 ký tự). Mỗi đoạn chữ gắn với một game và một nhóm: Điều tốt, Chưa ổn hoặc Gợi ý.
- **Chữ không bao giờ hiện công khai.** Không ai trả lời công khai, người chơi không thấy chữ của nhau.
- **Ai đọc được:**
  - Admin Game9K đọc tất cả.
  - Studio của game đọc góp ý về game của mình trong khu studio, kèm bản build (version) người chơi đang chơi lúc gửi, để làm bản mới (quy trình bản build ở tài liệu 71).
  - Admin có thể ẩn một góp ý khỏi studio.
  - Game tự làm của Game9K thì chỉ admin đọc.
- **Danh tính:** không tên, không biệt danh, không email.
  - Database chỉ lưu UUID ẩn danh của người chơi.
  - Studio thấy một mã rút gọn băm riêng cho từng studio (vd. "Game thủ #a3f9"), nên hai studio không ghép được cùng một người.
  - Không lưu IP thô.
- **Bộ lọc thông tin cá nhân** chạy trước khi lưu. Bộ lọc che số điện thoại (kể cả số viết bằng chữ), email, đường link, Zalo/Facebook/TikTok, địa chỉ, tên trường và lời hẹn gặp, thay bằng "•••". Người viết được nhắc nhẹ: "Chip đã che thông tin cá nhân để giữ an toàn cho bạn". Không chặn cả góp ý, không phạt.

### 3.3 Bảng ý tưởng của từng game

- Đội Game9K gom các góp ý giống nhau thành **một ý tưởng**, viết lại bằng lời của Game9K. Ví dụ: "Thêm chế độ hai người trên điện thoại — 46 game thủ mong muốn".
- Người chơi bấm **"+1 Mình cũng muốn"**. Bấm bằng thẻ, ai cũng bấm được.
- Trạng thái: Đang xem → Sẽ làm → **Đã làm**, cộng thêm "Đã cân nhắc, chưa làm" kèm lý do (học Minecraft).
- Đây là cách duy nhất chữ của người chơi lên trang công khai: qua tay đội Game9K, không có bình luận qua lại.

### 3.4 Nối với bản cập nhật

- Khi một ý tưởng được làm, đội Game9K gắn nó vào tin trên **Bảng tin thay đổi** (`SiteUpdate`, đã có), hoặc vào bản game mới (kệ "Có bản mới", tài liệu 71).
- Bài hướng dẫn và trang game hiện dải **"Bản mới ngày 05/01: đã làm theo 46 góp ý"**, có liên kết tới tin cập nhật và nút **Chơi bản mới**.
- Người đã gửi góp ý hoặc đã +1 khi đăng nhập thấy chấm xanh ở "Góp ý của tôi" (cơ chế của tài liệu 62). Không email, không thông báo đẩy.

### 3.5 Chia sẻ

- Mỗi ý tưởng có **thẻ chia sẻ** (ảnh 1200×630, Chip cầm tấm bảng): "Game thủ Game9K mong: Thêm chế độ hai người — vào +1 cùng mình!". Ý tưởng đã làm thì ghi: "Game9K đã làm theo góp ý của game thủ!".
- Dùng bảng chia sẻ sẵn có (Zalo, Messenger, Facebook, TikTok, sao chép, QR). Liên kết dẫn về bài hướng dẫn, ngay chỗ ý tưởng đó, cạnh nút Chơi ngay.
- Không bao giờ chia sẻ lời hay tên của một người chơi, chỉ chia sẻ ý tưởng do Game9K viết.

### 3.6 Admin

Bảng quản trị › Góp ý thêm bộ lọc theo game. Từ đó có thể gom góp ý thành ý tưởng, đổi trạng thái, gắn ý tưởng vào tin cập nhật, và xem thẻ nào được bấm nhiều nhất cho mỗi game. Studio của game xem được số đếm thẻ, các ý tưởng và chữ góp ý về game của mình (theo 3.2), chỉ với mã ẩn danh riêng cho studio; không bao giờ thấy danh tính người gửi.

## 4. Làm theo đợt

1. **Đợt 1 (chủ dự án đã duyệt 23/12/2026, đang làm):** thẻ góp ý + số đếm, chữ chi tiết riêng tư cho mọi người (3.2), studio đọc góp ý về game của mình theo bản build, bảng ý tưởng do đội Game9K viết, nút +1, dải "Đã làm theo N góp ý", thẻ chia sẻ ý tưởng. Một migration cho cả đợt.
2. **Để sau, chỉ khi có lý do:** bất cứ chữ nào của người chơi hiện công khai (đánh giá công khai, bình luận). Khi đó mới cần hỏi luật sư về Nghị định 147 (mạng xã hội, xác thực số điện thoại).

## 5. Không làm

- Bình luận chữ tự do hiện ngay cho mọi người, hoặc trả lời qua lại giữa người chơi.
- Hồ sơ hay tên người chơi cạnh góp ý công khai.
- Nút chia sẻ trên từng bình luận, hoặc thẻ chia sẻ chứa chữ chưa duyệt.
- Ghi "làm theo góp ý" khi không đúng.
- Số đỏ, đếm ngược, "Còn 3 suất +1", hay bất kỳ mẹo ép bấm nào.

## 6. Câu hỏi cho luật sư (gửi cùng tài liệu 47)

- LS-1: Trang có góp ý công khai đã duyệt có bị coi là mạng xã hội theo Nghị định 147/2024 không?
- LS-2: Cách trẻ dưới 16 tự đăng nhập Google rồi tự khai năm sinh hiện nay có trái Luật An ninh mạng 116/2025 và Điều 31 Nghị định 330/2026 không? Câu hỏi này đặt ra cả khi không có bình luận.
- LS-7: Nếu là mạng xã hội, người lớn viết góp ý có bắt buộc xác thực số điện thoại Việt Nam không? Người chơi nước ngoài thì sao?

Đủ 8 câu (LS-1 đến LS-8) ở cuối tài liệu nghiên cứu an toàn.
