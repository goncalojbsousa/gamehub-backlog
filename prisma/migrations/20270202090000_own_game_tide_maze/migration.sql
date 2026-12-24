-- Chip Và Con Nước (g9k-tide-maze, public/g/tide-maze/index.html), game mê cung nước triều Game9K tự làm: docs/nghiep-vu/130-g-chip-me-cung.md.
-- Kỹ năng LOGIC (tính đường về kịp), phụ REFLEX.
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm tính từ rác đã dọn, cây đã trồng và số lần ở chỗ cao, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-tide-maze', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
