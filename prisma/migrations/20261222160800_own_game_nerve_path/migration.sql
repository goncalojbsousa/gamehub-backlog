-- Chip Nối Đường Thần Kinh (g9k-nerve-path, public/g/nerve-path/index.html), game Game9K tự làm: docs/nghiep-vu/88-nerve-path.md.
-- Câu đố nối đường tín hiệu từ giác quan tới não, tuỷ sống rồi tới cơ. Kỹ năng LOGIC, phụ MATH (chia bao myelin để đủ nhịp).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một ngày mười tình huống; điểm là tổng sao của ngày (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không may rủi, không mua bán, không tính tốc độ phản xạ của người chơi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-nerve-path', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
