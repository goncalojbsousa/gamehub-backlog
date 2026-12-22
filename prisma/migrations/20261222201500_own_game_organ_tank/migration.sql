-- Chip Và Xe Tăng Tí Hon (g9k-organ-tank, public/g/organ-tank/index.html), game Game9K viết lại từ hai trang "tank" của chủ dự án: docs/nghiep-vu/90-organ-tank.md.
-- Lái xe tăng tưởng tượng, bắn vi khuẩn và dựng khiên giữ đường tới sáu cơ quan. Kỹ năng REFLEX, phụ LOGIC (chọn đường để chặn).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Chỉ chế độ một người gửi điểm; CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không có gì ngẫu nhiên.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-organ-tank', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
