-- Phòng màu của Chip (g9k-color-lab, public/g/color-lab/index.html), game pha màu Game9K tự làm: docs/nghiep-vu/133-phong-mau-cua-chip.md.
-- Kỹ năng LOGIC (đoán công thức từ độ gần đúng), phụ CREATIVITY (pha màu).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm tối đa 800, CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-color-lab', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
