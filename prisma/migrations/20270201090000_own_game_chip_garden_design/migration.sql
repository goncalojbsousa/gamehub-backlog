-- Chip thiết kế vườn (g9k-chip-garden-design, public/g/chip-garden-design/index.html), game Game9K tự làm: docs/nghiep-vu/125-chip-thiet-ke-vuon.md.
-- Kỹ năng LOGIC (đọc đất, chọn cây chịu nắng, ngập, mặn, hạn), phụ CREATIVITY (tự sắp đặt vườn).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm một năm của vườn, tối đa 1.000: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán; "công" chỉ là điểm trong game.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-garden-design', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
