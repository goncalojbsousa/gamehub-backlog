-- Chip Khoan Lòng Đất (g9k-chip-drill, public/g/chip-drill/index.html), game Game9K tự làm: docs/nghiep-vu/148-chip-khoan-long-dat.md.
-- Kỹ năng LOGIC (chọn đường cho đủ pin), phụ MATH (tính pin và xu).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán bằng tiền thật, bản đồ cố định.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-drill', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
