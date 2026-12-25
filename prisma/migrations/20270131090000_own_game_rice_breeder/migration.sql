-- Chip Lai Giống Lúa (g9k-rice-breeder, public/g/rice-breeder/index.html), game lai giống Game9K tự làm: docs/nghiep-vu/123-chip-lai-giong-lua.md.
-- Kỹ năng LOGIC (chọn giống theo mùa, lai để gộp đặc tính), phụ MATH (so nền, tỉ lệ DNA của bố mẹ).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm là tổng số giạ lúa, CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-rice-breeder', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
