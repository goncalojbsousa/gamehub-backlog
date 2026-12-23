-- Chip Thám Tử Qua Sông (g9k-river-detective, public/g/river-detective/index.html), câu đố qua sông Game9K tự làm: docs/nghiep-vu/92-river-detective.md.
-- Kỹ năng LOGIC, phụ MATH (cộng cân nặng, so số phút).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm gửi đi là điểm quy đổi từ số lượt: đi ít lượt hơn thì điểm cao hơn, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-river-detective', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
