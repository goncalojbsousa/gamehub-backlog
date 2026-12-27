-- Ngọc lục giác (g9k-hex-gems, public/g/hex-gems/index.html), game Game9K tự làm, docs/nghiep-vu/145.
-- Kỹ năng LOGIC (tính hướng nổ, đặt cụm ngọc), phụ CREATIVITY (dựng combo, xế ngọc theo màu).
-- Game báo lượt qua public/g/g9k.js nên bật hasResultSdk. Điểm càng cao càng tốt (DESC).
-- Tuổi ALL: xếp khối, không may rủi, không mua bán, không bạo lực.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-hex-gems', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
