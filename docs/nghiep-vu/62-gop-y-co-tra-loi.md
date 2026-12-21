# 62 · Góp ý có trả lời và Bảng tin thay đổi

Chủ dự án, 21/12/2026: "https://game9k.com/feedback : làm tính năng feedback của game thủ. Họ cũng sẽ nhận được tin nhắn từ admin của Game9K về những lỗi và những nâng cấp của trang web để họ có thể theo dõi các lời nhận xét, các feedback của chính mình và sự thay đổi của Game9K."

Nhánh `claude/feedback-replies`. Migration `20270121130000_feedback_replies` (chờ chủ dự án duyệt, chưa áp lên Supabase).

## 1. Người chơi

- **`/feedback`** vẫn như cũ: ai cũng gửi được, không cần tài khoản (P3), không hỏi email hay số điện thoại.
- **Góp ý của tôi** (`/feedback#mine`, cạnh form trên máy tính, dưới form trên điện thoại): người đã đăng nhập thấy các góp ý mình gửi khi đã đăng nhập, trạng thái và câu trả lời của đội Game9K. Khách thấy lời mời đăng nhập; không đăng nhập vẫn gửi được, chỉ không có lịch sử (không có cách nhận ra khách lần sau).
- **Trạng thái:** Đã nhận → Đang xem → Sẽ làm → Đã làm.
- **Chấm báo:** khi có trả lời, khi góp ý chuyển sang "Sẽ làm"/"Đã làm", hoặc được gắn vào một tin trên Bảng tin, ảnh đại diện có chấm xanh và mục "Góp ý của tôi" trong menu người dùng có số. Mở "Góp ý của tôi" là hết chấm. Chuyển sang "Đang xem" không báo (tránh làm phiền). Không email, không thông báo đẩy, không gửi gì ra dịch vụ ngoài (A7). Trình duyệt hỏi máy chủ tối đa 5 phút một lần, phần mã này chỉ tải sau trang (P5).
- **Bảng tin thay đổi** (`/feedback/updates`, công khai, 12 ngôn ngữ cho nhãn): đội Game9K đăng "Đã sửa", "Mới", "Tốt hơn". Tin nào đến từ góp ý thì ghi "Từ N góp ý của game thủ"; không bao giờ ghi ai gửi. Người gửi thấy "Góp ý của bạn đã được làm: <tin>" ở mục của mình.

## 2. Không phải chat (A7, trẻ em)

- Chỉ đội Game9K trả lời, mỗi góp ý **một** lời trả lời, ký tên "Đội Game9K", không hiện tên hay email admin.
- Người chơi không nhắn lại trong luồng; muốn nói thêm thì gửi góp ý mới (vẫn giới hạn 5 góp ý một giờ).
- Không ai thấy góp ý hay trả lời của người khác. API `GET /api/feedback/mine` chỉ đọc theo tài khoản trong phiên.
- Khách gửi khi chưa đăng nhập: admin thấy dòng "không nhận được trả lời", ô trả lời bị ẩn.

## 3. Admin (Bảng quản trị › Góp ý)

- Đổi trạng thái, viết hoặc sửa lời trả lời (xoá hết là gỡ trả lời), thấy "Người gửi đã đọc".
- Gắn góp ý vào một tin có sẵn, hoặc đánh dấu "Gắn vào tin sắp đăng" rồi đăng tin mới: các góp ý đó chuyển sang "Đã làm" và người gửi được báo.
- Gỡ tin: góp ý ở lại, chỉ mất liên kết. Tin viết bằng một ngôn ngữ (thường tiếng Việt); nhãn trên trang đổi theo ngôn ngữ.

## 4. Database

- `Feedback` thêm `reply`, `repliedAt`, `updateId`, `changedAt`, `seenAt`; trạng thái thêm `PLANNED`. Database tự đặt `repliedAt`, `changedAt`, `seenAt` (admin hay client không đặt giờ được); nội dung người gửi vẫn không sửa được.
- Bảng mới `SiteUpdate` (kind FIX | NEW | BETTER, title 4–120, body 10–2000). RLS bật, không cấp quyền cho `anon`, `authenticated`.
- Test: `tools/db-test/feedback-replies.test.sql`, `tests/player/feedback-replies.test.ts`.

## 5. Ảnh duyệt

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Góp ý của tôi (đã đăng nhập) | ![](anh/62-gop-y-cua-toi-390.webp) | ![](anh/62-gop-y-cua-toi-1440.webp) |
| Khách | ![](anh/62-gop-y-khach-390.webp) | ![](anh/62-gop-y-khach-1440.webp) |
| Bảng tin | ![](anh/62-bang-tin-390.webp) | ![](anh/62-bang-tin-1440.webp) |
| Menu, chấm báo | ![](anh/62-menu-cham-bao-390.webp) | ![](anh/62-menu-cham-bao-1440.webp) |
| Admin | ![](anh/62-admin-gop-y-390.webp) | ![](anh/62-admin-gop-y-1440.webp) |

Bảng tin tiếng Anh: ![](anh/62-bang-tin-en-1440.webp). Dữ liệu trong ảnh là dữ liệu mẫu trên Postgres cục bộ.
