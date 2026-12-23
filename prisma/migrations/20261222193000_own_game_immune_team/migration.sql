-- Chip Và Đội Bạch Cầu (g9k-immune-team, public/g/immune-team/index.html), game Game9K gộp từ các game "Bảo vệ cơ thể" của chủ dự án: docs/nghiep-vu/89-bao-ve-co-the.md.
-- Hành động bảo vệ: kháng thể dán nhãn vi khuẩn, đại thực bào ăn. Kỹ năng REFLEX, phụ LOGIC (chọn con nào ăn trước, lúc nào tung lưới).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Chỉ chế độ một người gửi điểm; CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không có gì ngẫu nhiên.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-immune-team', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
