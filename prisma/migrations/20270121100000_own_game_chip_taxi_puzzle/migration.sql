-- Chip Taxi Xếp Xe (g9k-chip-taxi-puzzle): câu đố trượt xe 6x6, 40 màn, Game9K tự làm
-- (public/g/chip-taxi-puzzle.html, docs/nghiep-vu/60-chip-taxi-xep-xe.md). Game báo lượt
-- và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm cao hơn là tốt hơn (DESC):
-- 100 x số màn x (số nước tối thiểu / số nước đã đi), x0,75 nếu dùng gợi ý.
-- Tuổi ALL: không bạo lực, không cờ bạc, không phần thưởng may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-taxi-puzzle', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
