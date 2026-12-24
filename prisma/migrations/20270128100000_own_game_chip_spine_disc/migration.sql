-- Chip tìm hiểu Thoát Vị (g9k-chip-spine-disc, public/g/chip-spine-disc/index.html), game đĩa đệm và tư thế Game9K tự làm: docs/nghiep-vu/120-chip-tim-hieu-thoat-vi.md.
-- Kỹ năng LOGIC (so các tư thế, chia đều lúc nghỉ), phụ MEMORY (nhớ tư thế nào nhẹ).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Mỗi ngày là một lượt, lưng càng nhẹ điểm càng cao: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: hình sơ đồ, không máu me, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-spine-disc', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
