-- Chip chinh phục tháp cao nhất Thế Giới (g9k-chip-tallest-tower, public/g/chip-tallest-tower/index.html), game Game9K tự làm: docs/nghiep-vu/118-chip-chinh-phuc-thap-cao-nhat.md.
-- Kỹ năng LOGIC (cân ba cánh, chọn hình chống gió, tính lượng đá), phụ REFLEX (khoan, bơm, giữ chóp thẳng).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm là tổng sáu chặng, tối đa 6.000: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán, không cảnh sập đổ hay leo trèo.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-tallest-tower', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
