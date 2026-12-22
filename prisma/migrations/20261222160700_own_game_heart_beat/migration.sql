-- Chip Hoà Cùng Nhịp Đập (g9k-heart-beat, public/g/heart-beat/index.html), game Game9K tự làm: docs/nghiep-vu/87-heart-beat.md.
-- Quản lý mạng lưới đưa O₂ từ phổi tới sáu cơ quan. Kỹ năng LOGIC (tìm chỗ nghẽn), phụ MATH.
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một ngày của cơ thể; điểm là số sao của các yêu cầu làm xong (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không có gì phụ thuộc may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-heart-beat', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
