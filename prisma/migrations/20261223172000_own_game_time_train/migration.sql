-- Game tự làm "Đoàn Tàu Thời Gian" (g9k-time-train, docs/nghiep-vu/110-doan-tau-thoi-gian.md).
-- Kỹ năng LOGIC (so trước sau), phụ MEMORY (nhớ mốc thời gian).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Đặt đúng nhiều toa liên tiếp thì điểm cao hơn, nên CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không tả bạo lực, không cờ bạc, không mua bán. Nội dung hợp nhất từ 10 tuổi; đó là độ khó, không phải giới hạn tuổi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-time-train', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
