-- Chip Rung Chuông Đêm Đông (g9k-winter-bells, public/g/winter-bells/index.html), game Game9K viết mới: docs/nghiep-vu/105-winter-bells.md.
-- Game nhịp điệu với dàn chuông tay. Kỹ năng REFLEX (bắt nhịp), phụ CREATIVITY (âm nhạc).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Chỉ chế độ một người gửi điểm; CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán, không có gì ngẫu nhiên.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-winter-bells', 'SHELF', 'ALL', 'REFLEX', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
