-- Chip Nối Mạch Carbon (g9k-carbon-chain, public/g/carbon-chain/index.html), game Game9K tự làm: docs/nghiep-vu/83-carbon-chain.md.
-- Nối carbon và nhóm chức thành chất hữu cơ có thật, xâu thành polymer. Kỹ năng LOGIC (đủ bốn liên kết), phụ MEMORY (nhớ cấu tạo).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một mẻ; điểm là số sao của các yêu cầu làm xong trong mẻ (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không cờ bạc, không mua bán, không may rủi, không cách pha chế; chất nguy hiểm có câu an toàn.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-carbon-chain', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
