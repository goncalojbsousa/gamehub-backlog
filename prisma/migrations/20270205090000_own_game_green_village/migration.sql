-- Chip Xây Làng Xanh (g9k-green-village, public/g/green-village/index.html), game Game9K tự làm: docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md.
-- Kỹ năng LOGIC (sắp chỗ nhà, xưởng, cây, đường), phụ CREATIVITY (tự xây làng của mình).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm là tổng số dân sống ở chỗ không khí sạch, cộng qua 30 ngày: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán; "gạch" chỉ là điểm trong ván.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-green-village', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
