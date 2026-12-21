-- Hai game tô hiện hình Game9K tự làm (docs/nghiep-vu/65-game-to-hien-hinh.md), một migration cho cả đợt:
-- * Chip Tô Rừng (g9k-forest-reveal, public/g/forest-reveal.html): tô vùng có chấm để hiện hình con vật,
--   rồi tìm 2 trái tim. 28 tranh. Kỹ năng CREATIVITY, phụ REFLEX.
-- * Chip Tranh Ô Số (g9k-grid-reveal, public/g/grid-reveal.html): giải đố tranh theo gợi ý số hàng/cột,
--   36 màn, mỗi màn đúng một lời giải. Kỹ năng LOGIC.
-- Cả hai báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm CAO HƠN LÀ TỐT HƠN (DESC):
-- tranh lớn hơn cho nhiều điểm hơn, cộng điểm thưởng tốc độ; lỗi cộng thêm giây.
-- Tuổi ALL: không bạo lực, không cờ bạc, không phần thưởng may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-forest-reveal', 'SHELF', 'ALL', 'CREATIVITY', 'REFLEX', 'DESC', true),
    ('g9k-grid-reveal', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
