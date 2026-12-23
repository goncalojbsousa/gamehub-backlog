-- Chip Thả Ghim Trái Đất (g9k-earth-pin, public/g/earth-pin/index.html), game địa lý Game9K tự làm: docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md.
-- Kỹ năng MEMORY (nhớ nơi chốn trên bản đồ), phụ LOGIC (suy ra nơi từ khí hậu, địa hình, loài vật).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Mỗi lượt năm nơi, tối đa 5.000 điểm, ghim càng gần càng cao: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không bạo lực, không cờ bạc, không mua bán. Nội dung viết cho trẻ từ 9 tuổi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-earth-pin', 'SHELF', 'ALL', 'MEMORY', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
