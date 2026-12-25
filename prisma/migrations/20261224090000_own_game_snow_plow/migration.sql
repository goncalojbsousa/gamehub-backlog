-- S6: game "Xe ủi tuyết" (3D, một người chơi) vào kho game nhà làm
-- (src/data/own-games.ts, public/g/snow-plow.html). Game gửi điểm mỗi lượt
-- 3 phút qua public/g/g9k.js, nên bật hasResultSdk như 4 game nhà làm trước.
-- Kỹ năng: REFLEX (lái, né trùm) + LOGIC (đường cày, tiêu sao nâng cấp).
-- Tuổi ALL: đánh trùm bằng bóng tuyết kiểu hoạt hình, không máu, không vũ khí.
-- Chỉ thêm một hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-xe-ui-tuyet', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
