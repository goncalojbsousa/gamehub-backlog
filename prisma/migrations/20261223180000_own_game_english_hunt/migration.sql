-- Chip Tìm Đồ Bằng Tiếng Anh (g9k-english-hunt, public/g/english-hunt/index.html), game từ vựng tiếng Anh Game9K tự làm: docs/nghiep-vu/111-chip-tim-do-tieng-anh.md.
-- Kỹ năng LANGUAGE (nghe, đọc, từ vựng), phụ MEMORY (nhớ từ đã gặp).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Tìm đúng ngay lần đầu và nhanh thì điểm cao hơn, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-english-hunt', 'SHELF', 'ALL', 'LANGUAGE', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
