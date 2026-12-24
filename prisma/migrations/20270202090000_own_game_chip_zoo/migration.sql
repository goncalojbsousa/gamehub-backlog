-- Game tự làm "Tìm Chip trong vườn thú" (g9k-chip-zoo, docs/nghiep-vu/132-g-tim-chip-vuon-thu.md).
-- Kỹ năng REFLEX (quét mắt nhanh, nhận ra Chip), phụ MEMORY (nhớ dáng Chip và chỗ đã nhìn).
-- Game báo lượt qua public/g/g9k.js nên bật hasResultSdk. Điểm là số giây tìm đủ năm khu, cộng giờ khi chạm nhầm: THẤP HƠN LÀ TỐT HƠN (ASC).
-- Tuổi ALL: loài có thật, không cảnh săn mồi, không mua bán, không may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-zoo', 'SHELF', 'ALL', 'REFLEX', 'MEMORY', 'ASC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
