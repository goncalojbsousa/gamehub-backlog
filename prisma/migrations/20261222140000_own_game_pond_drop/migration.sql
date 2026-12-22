-- Giọt Nước Ao (g9k-pond-drop, public/g/pond-drop/index.html), game Game9K tự làm: docs/nghiep-vu/74-pond-drop.md.
-- Idle nuôi mười loài vi sinh vật trong một giọt nước. Kỹ năng LOGIC (giữ cân bằng lưới thức ăn), phụ MATH.
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một giọt nước; điểm là số sao của các yêu cầu làm xong trong giọt (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, xác suất đột biến hiện rõ.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-pond-drop', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
