-- Chip Thắp Sáng Thành Phố (g9k-light-city, public/g/light-city/index.html), game lưới điện Game9K tự làm: docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md.
-- Kỹ năng LOGIC (sắp nguồn và dây), phụ MATH (cân điện làm ra với điện cần dùng).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm là giờ có điện ổn định, nguồn ít phát thải được giữ nhiều điểm hơn: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán. Nội dung hợp nhất từ 10 tuổi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-light-city', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
