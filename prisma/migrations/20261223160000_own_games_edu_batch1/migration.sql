-- Hai game giáo dục đợt 1, Game9K tự làm: docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md.
--   Chip Chia Phần   (g9k-fair-slice,   public/g/fair-slice/index.html):   cắt đúng phân số. Kỹ năng MATH, phụ REFLEX (canh tay).
--   Chip Đoán Con Gì (g9k-animal-guess, public/g/animal-guess/index.html): hỏi có/không về 24 loài có thật. Kỹ năng LOGIC, phụ MEMORY.
-- Cả hai báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm từ 0 tới 1.000, CAO HƠN LÀ TỐT HƠN (DESC). Chế độ hai người không gửi điểm.
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-fair-slice', 'SHELF', 'ALL', 'MATH', 'REFLEX', 'DESC', true),
    ('g9k-animal-guess', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
