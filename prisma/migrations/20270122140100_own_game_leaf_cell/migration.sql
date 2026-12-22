-- Chip Thăm Tế Bào Lá (g9k-leaf-cell, public/g/leaf-cell/index.html), game Game9K tự làm: docs/nghiep-vu/82-leaf-cell.md.
-- Idle bên trong một tế bào lá Arabidopsis: đường, ATP, protein, ngày đêm, nguyên phân. Kỹ năng LOGIC (tìm và nới chỗ nghẽn), phụ MATH.
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một tế bào; điểm là số sao của các yêu cầu làm xong (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không có gì ngẫu nhiên.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-leaf-cell', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
