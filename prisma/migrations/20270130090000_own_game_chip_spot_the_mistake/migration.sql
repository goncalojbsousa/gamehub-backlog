-- Game tự làm "Chip soi chỗ sai" (g9k-chip-spot-the-mistake, docs/nghiep-vu/121-chip-soi-cho-sai.md).
-- Kỹ năng LOGIC (so mô hình với điều đã biết), phụ MEMORY (nhớ đặc điểm từng nhóm loài).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Tìm đúng nhiều, chạm sai ít thì điểm cao hơn: CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: loài có thật, không máu me, không cảnh mổ xẻ, không mua bán.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-spot-the-mistake', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
