-- Chip Phóng Tàu (g9k-orbit-launch, public/g/orbit-launch/index.html), game thiên văn Game9K tự làm: docs/nghiep-vu/108-chip-phong-tau.md.
-- Kỹ năng LOGIC (tìm đường bay), phụ MATH (góc, lực, phần trăm nhiên liệu).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Ít nhiên liệu hơn thì điểm cao hơn, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán. Bài học hợp nhất với người chơi từ 9 tuổi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-orbit-launch', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
