-- Chip Chăm Ruộng Lúa (g9k-rice-field, public/g/rice-field/index.html), game Game9K tự làm: docs/nghiep-vu/85-rice-field.md.
-- Idle nuôi một khóm lúa qua 120 ngày. Kỹ năng LOGIC (tìm khâu yếu, đọc dấu hiệu trên lá), phụ MATH.
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một vụ lúa; điểm là số sao của các yêu cầu làm xong trong vụ (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-rice-field', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
