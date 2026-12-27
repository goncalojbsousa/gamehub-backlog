-- Ngọc Lục Giác (g9k-hex-gems, public/g/hex-gems/index.html), game xếp khối lục giác Game9K chuyển từ mẫu MIT: docs/nghiep-vu/145-ngoc-luc-giac.md.
-- Kỹ năng LOGIC (chọn chỗ đặt khối để đầy đường).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-hex-gems', 'SHELF', 'ALL', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
