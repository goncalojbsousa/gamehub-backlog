# 13. Mạng lưới tiến sĩ: xác nhận game và định hướng game

> Viết lại ngày 16/12/2026 theo hướng mới của chủ dự án. Bản cũ (quy trình 5 bước kiểu AnatoBase, duyệt thẻ Sổ tay, kệ "Nhà khoa học chọn", nhiệm vụ khoa học, "Hỏi nhà khoa học", cố vấn và đo học tập) **đã bỏ**.
>
> Hướng của chủ dự án: *"Đây là game Portal. Đang chơi game thì chỉ tập trung vào game thôi. Các tiến sĩ hỗ trợ về phần xác nhận game và định hướng cho game, chứ không phải về các cái học tập khác ở bên ngoài."*
>
> Đặc tả màn: X1–X5 trong [docs/design/v5](../design/v5/README.md). Nghiệp vụ và kỹ thuật chi tiết: tài liệu [17](17-tien-si-xac-nhan-game.md).

---

## 0. Tóm tắt một trang

1. **Bối cảnh**: chủ dự án có **27 tiến sĩ thân cận (F1)** và cộng đồng tiến sĩ **F2** qua quan hệ của họ.
2. **Tiến sĩ làm đúng hai việc**:
   - **Định hướng game**: viết đề bài để Game9K đặt hàng game (người chơi, thiết bị, động từ chơi, vòng chơi 60–90 giây, yêu cầu có mã, điều kiện loại ngay, ngưỡng mở rộng), duyệt từng cổng G0–G4, đọc số liệu thử nghiệm mềm.
   - **Xác nhận game**: chơi thật, xem ít nhất 5 người chơi thử, chấm 4 cam kết, điều kiện loại ngay và thang trải nghiệm 8 mục, rồi ký bằng mã gửi email.
3. **Không làm**: lớp học tập, thẻ kiến thức, bài giảng, cố vấn ngoài game, đo "học được gì", duyệt văn hoá hành tinh của người chơi.
4. **Người chơi thấy**: huy hiệu "Tiến sĩ xác nhận" trên trang game, nói rõ đã xác nhận điều gì, lĩnh vực của người ký, ngày, bản. Khi chơi thì chỉ có game.
5. **Khác biệt của Game9K**: các cổng game khác chọn game bằng số liệu; Game9K có thêm **chữ ký của người có chuyên môn cho đúng một bản game**. Tài liệu 09 đang ghi "chưa ai chơi hết từng game": mục tiêu là 305 game tuyển chọn có xác nhận trước 31/3/2027.

---

## 1. Quy trình kiểu PRD/SOW

| Nguyên tắc | Áp vào Game9K |
|---|---|
| Mỗi yêu cầu có mã riêng | `G9-GAME-…`, `G9-SAFE-…`, `G9-TECH-…` trong đề bài; ticket, bản build, lỗi và yêu cầu thay đổi đều ghi mã |
| 5 cổng có người duyệt và bằng chứng | G0 chốt đề bài → G1 bản chơi được đầu tiên → G2 chốt vòng chơi → G3 sẵn sàng thử nghiệm mềm → G4 ra mắt; mỗi cổng một tiến sĩ + một ADMIN |
| Chỉ bản chạy trên thiết bị thật mới tính | G1 phải chạy trên 2 điện thoại thật; video, slide chỉ tham khảo |
| Điều kiện loại ngay và ngưỡng mở rộng viết từ đầu | Ghi trong đề bài, chốt ở G0; studio biết trước mình được chấm thế nào |
| Trả tiền theo cổng đạt | Game đặt hàng: mỗi cổng đạt mở một đợt thanh toán |
| Luật dừng | G1 không đạt thì sửa thiết kế hoặc đổi studio, không mở thêm việc |

Game studio tự nộp không qua đủ 5 cổng: đi luồng nộp hiện có (nộp, 4 cam kết, kiểm tra) rồi vào G3 và G4.

## 2. Hai tầng

| Tầng | Ai | Làm gì | Thời gian |
|---|---|---|---|
| **F1 · Hội đồng chuyên môn** (27 người) | Tiến sĩ thân cận | Viết và chốt đề bài (cùng ADMIN); ký cổng; ký phiếu xác nhận; đọc số liệu thử nghiệm mềm | khoảng 2 giờ mỗi tháng |
| **F2 · Người xác nhận** | Tiến sĩ, giảng viên do F1 giới thiệu | Chơi thử, chấm và ký phiếu xác nhận | 1–3 giờ mỗi tháng |

- Mỗi F1 giới thiệu 3–5 F2 cùng lĩnh vực; ADMIN mời vào hệ thống (bảng `Expert`).
- Không có tầng F3 góp ý công khai: chơi thử có giám sát do studio và Game9K tổ chức (ít nhất 5 người chơi thử cho mỗi phiếu); trẻ em chơi thử cần đồng ý của phụ huynh.

## 3. Lĩnh vực và việc tương ứng

| Lĩnh vực | Đóng góp vào game |
|---|---|
| Thiết kế game, khoa học máy tính | Động từ chơi, vòng chơi, độ khó; G1, G2 |
| Tâm lý học, nhi khoa | Hợp lứa tuổi, thua không nản, không mồi chài; game rủi ro cao |
| Giáo dục, sư phạm | Hiểu cách chơi không cần đọc; mức chữ theo tuổi |
| Kỹ thuật, tin học | Tải dưới 5 giây trên máy tầm trung, không SDK theo dõi khi chưa đồng ý |
| Luật | Cam kết pháp lý, bản quyền hình, nhạc, nhân vật |
| Thống kê | Đọc số liệu thử nghiệm mềm (X4), chỉnh ngưỡng quay lại sau 2 tháng |
| Vật lý, sinh học… | Khi game mô phỏng điều có thật: yêu cầu có mã về **cảm giác chơi**, không thêm chữ giải thích |

## 4. Mức rủi ro

| Mức | Khi nào | Số chữ ký |
|---|---|---|
| **Cao** | Game nhắm trẻ dưới 13 tuổi; có nội dung người chơi tự tạo hay chơi cùng người khác; có mua trong game; hoặc tiến sĩ thấy cần | **2 tiến sĩ khác nhau** |
| **Thường** | Còn lại | 1 tiến sĩ |

## 5. Luật làm việc

- **Ký là chịu trách nhiệm cho đúng một bản** (số bản + mã bản). Game đổi bản thì xác nhận lại; huy hiệu tắt cho tới khi có phiếu mới.
- **Xung đột lợi ích**: không xác nhận game của studio mình là thành viên (hệ thống chặn).
- **Ghi công**: nơi công khai chỉ hiện lĩnh vực ("TS. Thiết kế game"), không hiện tên thật hay email. Muốn hiện tên thì cần đồng ý bằng văn bản (chưa làm).
- **Bất đồng**: hai tiến sĩ khác ý về một phiếu thì phiếu chưa đạt; F1 cùng lĩnh vực quyết, ghi lý do vào ghi chú phiếu.
- **Ranh giới**: tiến sĩ không quyết thay ADMIN về kệ, giá hay hợp đồng; ADMIN không ký thay tiến sĩ.

## 6. Giữ chân người giỏi

- Nhẹ: mỗi phiếu khoảng 20–30 phút, làm được trên điện thoại; trang `/expert` liệt kê việc của mình.
- Có ý nghĩa: đứng tên (theo lĩnh vực) trên game mình xác nhận; định hướng game Việt từ đề bài.
- Thù lao: chủ dự án quyết (theo phiếu, theo đề bài, hay danh dự).

## 7. Kỹ thuật

Đã làm ở luồng S4, xem tài liệu [17](17-tien-si-xac-nhan-game.md):

- Bảng `Expert` riêng (không đổi `AuthRole`), đề bài có mã và phiên bản, yêu cầu thay đổi, cổng và bằng chứng, phiếu xác nhận và chữ ký, mã ký email, quyết định thử nghiệm mềm. Một migration `20261223090000_expert_verification`.
- Trang `/admin/expert` (ADMIN) và `/expert` (tiến sĩ).
- Hợp đồng chỉ đọc `isExpertVerified()`, `expertVerifiedSlugs()` cho trang chủ và thẻ game.

## 8. Lộ trình

| Thời gian | Việc | Kết quả |
|---|---|---|
| Tuần 1–2 (1/2027) | Mời 27 F1; mỗi người chọn lĩnh vực; ADMIN thêm vào `/admin/expert` | Danh sách F1 |
| Tuần 2–10 | **Xác nhận 305 game tuyển chọn**: mỗi F1, F2 nhận 3–10 game | 305/305 trước 31/3/2027 |
| Tuần 3–4 | Đề bài đặt hàng đầu tiên, chốt G0 | 1 đề bài LOCKED |
| Sau G0 | Theo cổng G1–G4 | Game đặt hàng đầu tiên ra mắt |

## 9. Đo xem có đáng không

| Chỉ số | Mục tiêu |
|---|---|
| Game tuyển chọn có xác nhận | 305/305 trước 31/3/2027 |
| Thời gian từ tạo phiếu đến ký | ≤ 7 ngày |
| Game đặt hàng qua G1 ngay lần đầu | Theo dõi |
| Game có huy hiệu so với không: tỉ lệ thích, quay lại ngày 7 | Theo dõi, không dùng để giấu game chưa xác nhận |
| Tiến sĩ còn hoạt động sau 6 tháng | ≥ 70% F1 |

## 10. Việc cần chủ dự án quyết

1. Hình thức ghi nhận cho F1, F2 (thù lao theo phiếu, theo đề bài, hay danh dự).
2. Danh sách lĩnh vực của 27 F1.
3. Cho phép hiện tên thật trên huy hiệu khi tiến sĩ đồng ý bằng văn bản hay không.
