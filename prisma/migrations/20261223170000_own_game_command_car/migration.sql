-- Chip Ra Lệnh (g9k-command-car, public/g/command-car/index.html), game ghép khối lệnh Game9K tự làm: docs/nghiep-vu/109-chip-ra-lenh.md.
-- Kỹ năng LOGIC, phụ MATH (đếm ô, đếm vòng lặp).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm quy đổi từ số khối: ít khối hơn thì điểm cao hơn, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán. Game viết cho trẻ từ 7 tuổi (đọc được chữ ngắn).
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-command-car', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
