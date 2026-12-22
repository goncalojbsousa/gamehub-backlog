-- Chip Du Lịch Trong Bụng (g9k-meal-journey, public/g/meal-journey/index.html), game Game9K tự làm: docs/nghiep-vu/86-meal-journey.md.
-- Idle quản lý hệ tiêu hoá. Kỹ năng LOGIC (enzyme đúng chất, đúng chỗ, giữ đủ năm nhóm chất), phụ REFLEX (nhỏ enzyme đúng lúc).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một bữa ăn; điểm là số sao của các yêu cầu làm xong trong bữa (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: hình sơ đồ, không máu me, không may rủi, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-meal-journey', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
