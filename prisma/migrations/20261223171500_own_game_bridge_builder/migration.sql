-- Chip Bắc Cầu (g9k-bridge-builder, public/g/bridge-builder/index.html), game xây cầu Game9K tự làm: docs/nghiep-vu/112-chip-bac-cau.md.
-- Kỹ năng LOGIC (tìm đường cho lực đi), phụ CREATIVITY (mỗi màn có nhiều cây cầu đúng).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm tính từ số màn, tiền còn lại và sức còn dư của cầu, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán. Kiến thức hợp nhất từ 9 tuổi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-bridge-builder', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
