-- Mê cung Giáng Sinh (g9k-me-cung-giang-sinh): mê cung tuyết nhặt chữ thành từ, Game9K tự làm
-- (public/g/snow-maze.html, docs/nghiep-vu/36-me-cung-giang-sinh.md). Game báo lượt và điểm
-- qua public/g/g9k.js nên bật hasResultSdk. Điểm cao hơn là tốt hơn (DESC): tổng 6 màn,
-- mỗi màn 400 cộng thưởng thời gian và bông tuyết, trừ nhặt nhầm và gợi ý, ít nhất 50.
-- Tuổi ALL: không bạo lực, không cờ bạc, không phần thưởng may rủi, không giftcode.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-me-cung-giang-sinh', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
