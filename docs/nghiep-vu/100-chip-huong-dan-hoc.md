# 100 · Chip hướng dẫn học ở /search và Game Plan

Ngày 23/12/2026. **Trạng thái: xong trên nhánh `claude/chip-search-learning-plan`, chờ chủ dự án duyệt ảnh.** Không có migration. Dựa trên [nghiên cứu chuẩn học tập](../research/game-plan-chuan-hoc-tap-2026-12.md) và [Sổ tay học tập](101-chip-goi-y-va-so-tay-hoc-tap.md) (PR #364).

**Chủ dự án (23/12/2026):** "Phần tìm kiếm và tạo ra game plan thì phải có chip đứng ở đây hướng dẫn. Hãy tìm các open source code trên thế giới để tạo game plan cho đúng chuẩn học tập và kết hợp với sổ tay học tập với Chip"

## 1. Lỗi đã sửa

| Gõ | Trước | Sau |
| --- | --- | --- |
| "học anh văn", có hoặc không dấu cách cuối | "chưa có game nào khớp" | "Bạn muốn học tiếng Anh. Chip gợi ý mấy game này nhé." và 6 game |
| "game học anh" | 14 game không liên quan (chỉ vì tên có chữ "Game"), "Mình chưa rõ ý bạn" | Như trên |
| Biểu tượng | Ô "9K", "Trợ lý tìm game" | Chip, ở cả 12 ngôn ngữ |

## 2. Hiểu môn học

12 môn: tiếng Anh, toán, vật lý, hoá học, sinh học, cơ thể người, địa lý, lịch sử, lập trình, âm nhạc, thiên văn, năng lượng. Từ đồng nghĩa ở `src/lib/search/ask.ts`, danh sách game ở `src/lib/learn/subjects.ts`.

- Không phân biệt dấu, hoa thường, dấu cách. Từ một chữ như "lý", "sử", "địa" chỉ nhận khi gõ đủ dấu, vì "su" còn là Sudoku.
- "học sinh", "Giáng Sinh", "sử dụng", "quản lý", "an toàn" không bị đọc thành môn học.
- "toán lớp 3" hiểu là bé 8 tuổi. "6–8 tuổi" lọc game từ 6 tuổi.
- "game học" không nói môn: Chip chỉ hỏi đúng một câu, môn nào.
- Đã rõ môn: chỉ gợi ý thêm khoảng tuổi và thời gian, không bắt buộc. Không hỏi tuổi chính xác (tài liệu 38).

Game nào được xếp vào một môn ở trang Game giáo dục (`src/data/education.ts`) thì Chip cũng biết ngay, có test giữ hai nơi khớp nhau.

| Môn | Kho lúc 24/12/2026 |
| --- | --- |
| Tiếng Anh, toán, vật lý, hoá học, sinh học, cơ thể người, địa lý, âm nhạc, năng lượng | Có game đúng môn. Địa lý mới có hai game lá cờ, vật lý và năng lượng mới có Chip Thắp Sáng Thành Phố |
| Lịch sử, lập trình, thiên văn | Chưa có. Chip nói thật và đưa game gần nhất, ghi "Gần với môn này" |

**"Sắp có"** chỉ hiện khi mã game chưa nằm trong kho. Ngày game lên kệ, dòng này tự mất và game tự đứng đầu môn: đã thấy thật khi Chip Chia Phần và Chip Đoán Con Gì vào `main` (#369). Không ghi ngày ra mắt.

## 3. Game Plan

- Mỗi lộ trình hiểu được có **một mục tiêu tự kiểm được**. Ví dụ: "Sau 20 phút, bạn tự nói được nghĩa của 5 từ tiếng Anh vừa gặp mà không nhìn lại." Dòng sau ghi rõ "Bạn tự kiểm, không ai chấm điểm."
- Lộ trình theo môn: **Làm quen** 5 phút, **Luyện** 10 phút, **Tự nhớ lại** 5 phút. Chỉ dùng game đúng môn. Môn ít game thì chặng cuối quay lại game đầu.
- Môn chưa có game thì không dựng lộ trình.
- Chip đứng cạnh lộ trình với một câu nhẹ. Đi hết ba chặng thì trang gợi ý bốn ngày nên chơi lại.

## 4. Ôn cùng Chip

Thẻ ở lộ trình và ở đầu `/me/notebook`. Người chơi tự kể trước, bấm "Mở ra xem", rồi chọn "Nhớ rồi" hoặc "Cần xem thêm".

- Các mốc: 1, 3, 7, 16, 35 ngày. "Cần xem thêm" đưa về mốc đầu. Mã: `src/lib/learn/review.ts`.
- Mỗi lần tối đa ba mục, mục của game trong lộ trình lên trước.
- "Chip mách" lấy từ chữ đã duyệt, bỏ qua mục đang chờ ôn để không lộ đáp án.
- Không đếm số mục trễ, không chấm đỏ, không thông báo đẩy, không XP.

## 5. Dữ liệu

- Trên máy: kho `meta` của IndexedDB, khoá `review:<playerId>`, đi theo sổ khi đăng nhập và xoá cùng sổ khi đăng xuất.
- Lên tài khoản: sự kiện mới `learn_review` `{ gameSlug, note, step }` qua outbox vào `TrackEvent` sẵn có, giống `learn_note`. `step` là mốc ôn hiện tại. **Không cần migration.**
- Không gửi câu trả lời hay điểm. Từ `step` có thể suy ra mục nào vừa được đưa về mốc đầu.
- **Quyết định 23/12/2026:** chủ dự án chọn đồng bộ lịch ôn (phiên điều phối chuyển lời). `learn_review` gửi qua outbox cho mọi người chơi, kể cả khách và trẻ em, như `learn_note`; không bao giờ gửi câu trả lời hay điểm.

## 6. Test

`tests/player/chip-study-guide.test.ts`, `tests/mobile/chip-study-guide.test.mjs`, `tools/db-test/study_review.test.sql`. Chụp lại ảnh: `STUDY_SHOTS=<thư mục> MOBILE_BASE=http://localhost:<cổng> node --test tests/mobile/chip-study-guide.test.mjs`.

## 7. Còn lại

1. Mới có bốn game có mục sổ tay (Ghép Phân Tử, Hoà Nhạc, Tìm Đồ Bằng Tiếng Anh, Thắp Sáng Thành Phố), nên các game khác chưa có gì để ôn. Game mới có `notes.js` thì phải chạy `node --import tsx tools/learn/build-notes.mts`.
2. Mười bản dịch ngoài Việt và Anh chưa có người bản ngữ đọc lại.
3. Tám câu mục tiêu chưa có giáo viên xem.
