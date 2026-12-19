-- Cờ vua Thang Đấu (g9k-co-vua-thang-dau): thang 8 đối thủ cờ vua có tính cách, Game9K tự làm
-- (public/g/co-vua-thang-dau.html, docs/nghiep-vu/40-co-vua-thang-dau.md). Game báo lượt
-- và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm cao hơn là tốt hơn (DESC):
-- thắng được 2 lần Elo đối thủ cộng 10 cho mỗi nước nhanh hơn 60, hoà được nửa Elo.
-- Tuổi ALL: không bạo lực, không cờ bạc, không phần thưởng may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-co-vua-thang-dau', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
