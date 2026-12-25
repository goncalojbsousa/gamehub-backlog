-- Game tự làm "Chip tập gọi tên gia phả 18 đời" (g9k-chip-family-tree-18, docs/nghiep-vu/119-chip-family-tree-18.md).
-- Kỹ năng MEMORY (nhớ tên 18 đời), phụ LOGIC (đếm bậc lên xuống trên cây).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Đúng nhiều câu liên tiếp thì điểm cao hơn, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: kiến thức xưng hô, không hỏi tên ai, không nghi lễ, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-family-tree-18', 'SHELF', 'ALL', 'MEMORY', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
