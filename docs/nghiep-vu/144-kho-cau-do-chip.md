# Kho "Chip đố bạn" tại /chip/quiz

Ngày: 27/12/2026. Chủ dự án: tham khảo https://ethereum.org/quizzes/ để nâng cấp phần quiz.

- Lấy: trang tổng hợp nhiều bộ câu đố theo nhóm, mỗi bộ một địa chỉ (`/chip/quiz/<slug>`), tiến độ cá nhân, chia sẻ.
- **Chấm điểm** (chủ dự án đổi luật P8 ngày 27/12/2026, chỉ cho `/chip/quiz`):
  - Điểm một lượt = số câu đúng ngay lần chọn đầu (0–3). Vẫn được chọn lại đến khi đúng.
  - Điểm số = tổng điểm cao nhất của từng bộ.
  - Huy hiệu: tính từ kết quả trên máy (số bộ đã giải, số bộ đúng cả 3, xong cả một nhóm). Không chuỗi ngày, không may rủi, không mất đi.
  - Điểm trung bình và số lượt làm: tính chung mọi người, mỗi lần làm xong một bộ là một lượt. Bảng `QuizStat` chỉ có id game, số lượt, tổng điểm; không lưu người chơi.
  - API `/api/quiz/stats`: GET đọc, POST cộng một lượt (có giới hạn tần suất; vì không cần đăng nhập nên số liệu vẫn có thể bị bơm, chỉ để tham khảo).
  - Không bảng xếp hạng.
- Tiến độ và điểm cá nhân lưu ở `localStorage` (`g9k-quiz-solved`, `g9k-quiz-scores`), không gắn tài khoản.
- Câu hỏi chỉ có tiếng Việt và tiếng Anh nên sitemap và hreflang chỉ khai hai bản đó.
- Không chép mã của ethereum-org-website.
