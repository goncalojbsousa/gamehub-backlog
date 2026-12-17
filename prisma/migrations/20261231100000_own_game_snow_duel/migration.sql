-- Game Noel "Đấu pháo tuyết" (g9k-dau-phao-tuyet, public/g/snow-duel.html,
-- docs/nghiep-vu/24-game-ban-tuyet-noel.md). Báo lượt và điểm qua public/g/g9k.js;
-- điểm cao hơn là tốt hơn (thắng máy ở mức khó hơn được nhiều điểm hơn). Ván hai
-- người chung máy gửi lượt không kèm điểm. Tuổi ALL: bóng tuyết, không vũ khí,
-- không máu me, không cờ bạc. Kỹ năng: canh góc, lực và gió.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-dau-phao-tuyet', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
