# 140 · Góp ý dưới "Bài Viết từ Chip"

Chủ dự án, 25/12/2026: "Ô góp ý dưới bài của Chip: làm, trong một PR mới".

Nhánh `claude/news-comments`. Migration `20270203090000_news_comments` (chờ chủ dự án duyệt, chưa áp lên Supabase). Các mục dưới là **thiết kế mặc định**, chủ dự án có thể đổi.

## 1. Ai làm được gì

| Người | Đọc | Chọn câu có sẵn | Viết chữ tự do (2–500 ký tự) | Báo cáo |
| --- | --- | --- | --- | --- |
| Khách | Có | Không | Không | Không |
| Đã đăng nhập, dưới 18 tuổi hoặc chưa khai năm sinh | Có | Có | **Không** | Có |
| Đã đăng nhập, chắc chắn từ 18 tuổi | Có | Có | Có | Có |

- "Chắc chắn từ 18 tuổi" tính như phần còn lại của trang (`isMinor` trong `src/lib/player/age.ts`): chỉ biết năm sinh nên coi như chưa tới sinh nhật.
- Tuổi được kiểm ở **máy chủ** và kiểm lần nữa trong **database**. Trang không nói vì sao một người không có ô viết, để không gợi ý khai sai tuổi.
- **Mọi góp ý, cả câu có sẵn, chỉ hiện công khai sau khi admin duyệt.** Trong lúc chờ, chỉ người gửi thấy góp ý của mình với chữ "Đang chờ duyệt".
- Người gửi gỡ được góp ý của mình bất cứ lúc nào; chữ đã viết bị xoá khỏi database ngay.

## 2. Câu có sẵn

"Bài này dễ hiểu" · "Mình học được điều mới" · "Mình đã chơi thử theo bài" · "Có đoạn mình chưa hiểu" · "Mình muốn Chip viết thêm về: …" (chọn một trong 7 chủ đề của mục /news). Database chỉ lưu mã câu, nên mỗi người đọc thấy câu bằng ngôn ngữ của trang mình mở (12 ngôn ngữ).

## 3. Tên hiện ra

- Mặc định là **"Một bạn chơi"**.
- Biệt danh chỉ hiện khi đủ ba điều: người gửi chắc chắn từ 18 tuổi, đã tự đặt biệt danh (không phải tên tạo từ tên thật hay email, `shareNickname`), và admin đánh dấu "Cho hiện biệt danh" lúc duyệt.
- Đổi biệt danh sau đó thì góp ý cũ quay về "Một bạn chơi", vì biệt danh mới chưa ai duyệt.
- API công khai không trả mã tài khoản, email, tuổi hay tên thật.

## 4. Giữ an toàn

- **Lọc trước khi lưu** (chỉ chữ tự do). Có thông tin cá nhân hoặc link (`maskPersonal`, tài liệu 95) thì không nhận, và nhắc người viết bỏ đi. Có từ cấm thì không nhận: cờ bạc, tiền mã hoá, nội dung người lớn, tôn giáo, chuyện kỳ bí (`FORBIDDEN` của Hỏi Chip), từ chửi tục, tên trang game khác. Bộ lọc luôn sót, vì vậy vẫn cần admin duyệt.
- **Giới hạn:** 3 góp ý mỗi tài khoản mỗi ngày (giờ Việt Nam), góp ý đã gỡ hay không được đăng vẫn tính. 10 báo cáo mỗi ngày. Database tự chặn.
- **Báo cáo:** Spam, Lời khó nghe, Lộ thông tin riêng, Lý do khác. Mỗi người báo một góp ý một lần. Đủ 3 người báo thì góp ý tạm ẩn và quay lại hàng chờ.
- Tài khoản bị khoá: không gửi, không báo cáo được, và góp ý cũ không hiện nữa.

## 5. Không có những thứ này

Không nút "thích", không đếm, không xếp hạng người viết, không trả lời qua lại giữa người chơi, không chuỗi ngày, không XP. Không thông báo đẩy, không email, không chấm báo về góp ý (P6). Danh sách xếp theo ngày, mới nhất trước.

## 6. Admin (Bảng quản trị › Góp ý › Góp ý dưới bài viết)

- Hàng chờ xếp cũ nhất trước; góp ý bị báo cáo có ghi số người báo và lý do.
- Duyệt (chọn có hiện biệt danh hay không), Không đăng, Gỡ xuống.
- Trả lời: dùng lại ô trả lời của tài liệu 62, một lời cho mỗi góp ý, ký "Đội Game9K". Khác tài liệu 62: lời trả lời này **hiện công khai** dưới góp ý.

## 7. Kỹ thuật

| Việc | Chỗ |
| --- | --- |
| Luật, bộ lọc, câu chữ | `src/lib/news-comments/rules.ts`, `screen.ts`, `copy.ts` |
| Đọc, ghi | `src/lib/news-comments/db.ts`; bản có cache cho trang công khai: `server.ts` |
| API | `GET, POST /api/news/comments`, `GET /api/news/comments/mine`, `DELETE /api/news/comments/[id]`, `POST /api/news/comments/[id]/report`, `GET, PATCH /api/admin/news-comments` |
| Giao diện | `src/components/news-comments/`; mã chỉ tải khi người đọc cuộn gần tới, bài viết vẫn là trang tĩnh |
| Quản trị | `src/components/admin/news-comments-admin.tsx` |

- Bảng `NewsComment`, `NewsCommentReport`: RLS bật, không policy, không cấp quyền cho `anon`, `authenticated`. Đọc và ghi chỉ qua máy chủ.
- Xoá tài khoản thì góp ý và báo cáo của tài khoản đó bị xoá theo. Góp ý không được đăng hoặc đã gỡ bị xoá hẳn sau 90 ngày (`/api/cron/nightly`).
- Gỡ một góp ý có hiệu lực trên trang công khai trong khoảng 1 phút.
- Test: `tools/db-test/news-comments.test.sql`, `tests/player/news-comments.test.ts`, `tests/mobile/news-comments.test.mjs`.

**Thứ tự ra mắt:** áp migration lên Supabase trước, rồi mới gộp PR.

## 8. Câu hỏi còn mở cho chủ dự án

1. Câu có sẵn có cần admin duyệt không? Mặc định: có, như mọi góp ý. Bỏ bước này thì đỡ việc cho admin, vì câu có sẵn không chứa chữ của người chơi.
2. 3 góp ý mỗi ngày và 3 báo cáo thì tạm ẩn: hai con số này có hợp không?
3. Khách có được báo cáo không? Mặc định: không, vì khách chỉ đọc.
4. Có thêm một câu về góp ý công khai vào luật A7 (`docs/quy-tac/02-noi-dung-an-toan.md`) không? PR này chưa sửa bộ luật.

## 9. Ảnh duyệt

Dữ liệu trong ảnh là dữ liệu mẫu, không phải góp ý thật.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Người từ 18 tuổi | ![](anh/140-tu-18-390.webp) | ![](anh/140-tu-18-1440.webp) |
| Dưới 18 hoặc chưa khai năm sinh | ![](anh/140-cau-co-san-390.webp) | ![](anh/140-cau-co-san-1440.webp) |
| Khách | ![](anh/140-khach-390.webp) | ![](anh/140-khach-1440.webp) |
| Quản trị | ![](anh/140-quan-tri-390.webp) | ![](anh/140-quan-tri-1440.webp) |
