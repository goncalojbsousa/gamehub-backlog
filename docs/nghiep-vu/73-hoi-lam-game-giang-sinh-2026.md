# 73 · Hội làm game Giáng Sinh 2026

Lập ngày 22/12/2026. Chủ dự án yêu cầu (22/12/2026): "làm mùa Game Giáng Sinh bắt đầu từ 23/12/2026 như run.world/jams/winterjam". Các mốc ngày và chủ đề dưới đây là **đề xuất mặc định của phiên cha**; chủ dự án đã duyệt trước SQL và ảnh của các trang jam ("Duyệt tất cả", 22/12/2026).

Dùng chung toàn bộ luật, cách chấm, giải và kỹ thuật của [tài liệu 70](70-game-jam-tet-2027.md) (Hội làm game Tết 2027). Tài liệu này chỉ ghi phần khác.

## 1. Tên, đường dẫn, chủ đề

- Tên hiện cho người chơi: **"Hội làm game Giáng Sinh 2026"**. Tên phụ cho studio: "Game Jam Giáng Sinh 2026". Tiếng Anh: "Christmas 2026 Game Jam".
- Đường dẫn: `/jams/christmas-2026`.
- Chủ đề: **"Món quà trao tay"**. Một món quà cho người khác, một việc tốt bất ngờ, mang ấm áp tới ai đó trong đêm đông. Hợp thông điệp mùa lễ "thương yêu nhau" và tuyên ngôn Game9K ("thế giới con người được trao tặng"). Studio diễn giải tự do; không chép chủ đề "Snow Surprise" của RUN.

## 2. Lịch (giờ Việt Nam)

| Ngày | Việc |
| --- | --- |
| 23/12/2026, 08:00 | Công bố chủ đề, mở nhận bài; thẻ đầu trang chủ "Đang nhận bài" |
| 23/12 – 04/01/2027, 23:59 | Studio làm game (13 ngày); cập nhật không mất suất |
| 05/01 – 07/01 | QA 4 cam kết; bài bị trả về có 1 lần sửa, hạn 06/01 |
| 08/01 – 18/01 | Bài đạt lên kệ; người chơi chơi và bình chọn "Người chơi chọn" |
| 19/01 – 22/01 | Tính điểm, giám khảo chấm |
| 23/01/2027 | Công bố kết quả; thẻ "Kết quả" 14 ngày |

D7 chỉ tính cho người chơi lần đầu tới hết 11/01. Lịch không chồng QA với Hội làm game Tết (QA Tết 25–29/01); hai hội chỉ chồng nhau ở phần nhận bài (Tết mở 05/01). Mỗi studio được dự **cả hai hội**, mỗi hội 1 bài, và không dùng cùng một bài cho hai hội.

## 3. Luật nội dung riêng cho Giáng Sinh

Ngoài §4 của tài liệu 70 (không cờ bạc, không hộp quà ngẫu nhiên, không ma quỷ, không người ngoài hành tinh…), áp dụng A6 của [`docs/quy-tac/02-noi-dung-an-toan.md`](../quy-tac/02-noi-dung-an-toan.md):
- Mùa lễ **mời mọi người**: ai cũng chơi được, không cần theo đạo nào.
- **Không** câu hỏi hay chấm điểm về đức tin, **không** thưởng cho việc đạo (đi lễ, cầu nguyện), không chê đạo khác, không trích nguyên văn Kinh Thánh. Game đố Kinh Thánh (như một bài trong Winter Jam của RUN) **không nhận**.
- Ông già Noel, tuần lộc, cây thông, tuyết, quà, đèn là hình ảnh mùa lễ chung, dùng được.
- Quà trong game phải cố định, biết trước. Không "mở quà trúng thưởng".

## 3a. Ban giám khảo

Theo §7a tài liệu 70: chủ dự án, 1 giáo sư hoặc tiến sĩ, 1 người làm game. Giáo sư hoặc tiến sĩ kiểm chứng kiến thức (đạt/trượt) trong đợt QA 05–07/01, nên ban phải mời xong **trước 05/01/2027**.

## 3b. Huy hiệu người chơi

"Đi chợ Jam9K Giáng Sinh" (chủ dự án chọn 22/12/2026): chơi xong một lượt ở 5 game khác nhau của hội, từ 08/01 đến 18/01/2027. Không chuỗi ngày, không đếm ngược, không đổi quà.

## 4. Bản đầu phải chạy trước 23/12, 08:00

Vì hội mở ngay ngày mai, phiên Jam làm theo hai đợt:
- **Đợt A (trước 23/12, 08:00):**
  - migration duy nhất của tính năng jam: `GameJam`, `JamEntry`, `JamVote`, seed **cả hai** jam `christmas-2026` và `lunar-new-year-2027`;
  - trang `/jams/[slug]` (giới thiệu, chủ đề, lịch, luật, liên kết bộ mẫu khởi đầu);
  - ô "Dự Hội làm game Giáng Sinh 2026" trong `/studio/submit`, chặn sau hạn chót và khi đủ 40 bài;
  - thẻ đầu trang chủ tự bật theo ngày; liên kết trong menu Sự kiện.
- **Đợt B (trước 05/01/2027):** lưới bài dự thi, bình chọn, ô chấm của giám khảo, tính điểm, huy hiệu người chơi.

Phiên cha gộp đợt A khi CI xanh và áp migration lên Supabase **một lần** (đã được duyệt trước), rồi chạy kiểm tra trên trang thật.

## 5. GitHub của RUN (để tham khảo)

- Tổ chức: [github.com/series-ai](https://github.com/series-ai) (Series Entertainment, công ty làm RUN), 28 kho công khai. Gồm mẫu game (`run-template-2d-phaser`, `run-template-3d-react`…), bộ cho từng jam (`stay-awhile-jam-kit`, `idle-game-jam-kit`…), `run-workshop`, công cụ dòng lệnh `rundot-cli-releases`, và thư viện hình miễn phí `jam-ready-assets` (435 gói).
- **Giấy phép:** mã của RUN dùng "RUN Repository Supplemental License v1.0". Giấy phép này **cấm dùng mã hay tài nguyên ngoài nền tảng RUN tới 01/01/2028**, nên Game9K **không lấy mã** từ các kho này (luật giấy phép: chỉ MIT, Apache, BSD, zlib, CC0). Chỉ học cách tổ chức (mẫu theo jam, bộ cho từng jam, tệp chỉ dẫn cho AI).
- `jam-ready-assets` gom gói hình của nhiều tác giả, mỗi gói có `License.txt` riêng. Nếu cần hình, hãy lấy **từ nguồn gốc của tác giả**, gói nào ghi rõ CC0 mới dùng; không lấy qua kho của RUN.
