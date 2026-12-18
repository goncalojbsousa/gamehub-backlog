-- Cờ vua 3D (g9k-co-vua-3d): cờ vua đấu máy ba mức, Game9K tự làm
-- (public/g/co-vua-3d.html, docs/nghiep-vu/32-co-vua-3d.md). Game báo lượt
-- và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm cao hơn là tốt hơn
-- (DESC): thắng được 1000/2000/3000 theo mức cộng 15 cho mỗi nước nhanh hơn 80,
-- hoà được một phần năm. Tuổi ALL: không bạo lực, không cờ bạc, không phần thưởng may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-co-vua-3d', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
