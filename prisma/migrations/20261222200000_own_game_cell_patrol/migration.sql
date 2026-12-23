-- Chip Tuần Tra Tế Bào (g9k-cell-patrol, public/g/cell-patrol/index.html), game Game9K theo ý chủ dự án: docs/nghiep-vu/90-cell-patrol.md.
-- Đánh boss: ăn virus để gọi đội, cử đúng loại bạch cầu đi dọn khối tế bào lạ. Kỹ năng REFLEX, phụ LOGIC (đọc thẻ, chọn tế bào T hay NK, lúc nào dán kháng thể).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Chỉ chế độ một người gửi điểm; CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không có gì ngẫu nhiên.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-cell-patrol', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
