-- Chip Trồng Vườn Đậu (g9k-pea-garden, public/g/pea-garden/index.html), game Game9K tự làm: docs/nghiep-vu/84-pea-garden.md.
-- Vườn đậu Hà Lan: lai giống, đoán tỉ lệ, đọc ô Punnett. Kỹ năng LOGIC (suy ra kiểu gene), phụ MATH (tỉ lệ, xác suất).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một vụ; điểm là số sao của các yêu cầu làm xong trong vụ (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán; không phần thưởng nào phụ thuộc may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-pea-garden', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
