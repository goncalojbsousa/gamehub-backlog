-- Gấp chuỗi (g9k-gap-chuoi): game gấp chuỗi 2D theo mô hình HP, Game9K tự làm
-- (public/g/gap-chuoi.html, docs/nghiep-vu/29-game-gap-chuoi.md). Game báo lượt
-- và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm cao hơn là tốt hơn
-- (DESC): 100 cho mỗi cặp hạt kỵ nước chạm nhau, thêm 300 khi đạt năng lượng
-- tốt nhất của màn. Tuổi ALL: không bạo lực, không cờ bạc, không phần thưởng may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-gap-chuoi', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
