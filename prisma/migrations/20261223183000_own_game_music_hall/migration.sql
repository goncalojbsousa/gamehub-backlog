-- Chip Hoà Nhạc (g9k-music-hall, public/g/music-hall/index.html), game âm nhạc Game9K tự làm: docs/nghiep-vu/107-chip-hoa-nhac.md.
-- Kỹ năng REFLEX (chạm đúng nhịp), phụ MEMORY (nhớ giai điệu). Báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk.
-- Điểm từ 0 tới 1.000, CAO HƠN LÀ TỐT HƠN (DESC). Nghe mẫu không tính là lượt; chế độ hai bạn không gửi điểm.
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-music-hall', 'SHELF', 'ALL', 'REFLEX', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
