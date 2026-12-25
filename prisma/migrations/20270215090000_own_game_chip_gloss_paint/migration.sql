-- Game tự làm "Chip Tô Màu Giữ Bóng" (g9k-chip-gloss-paint, docs/nghiep-vu/137-g-chip-to-mau-giu-bong.md).
-- CHƯA ÁP: mới là bản thử một tranh. Chỉ áp khi game đã được duyệt và có mặt trong src/data/own-games.ts.
-- Kỹ năng LOGIC (suy ra mặt nào sáng, mặt nào tối), phụ CREATIVITY (tự chọn màu).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Tô đúng nhiều mặt hơn thì điểm cao hơn: CAO HƠN LÀ TỐT HƠN (DESC).
-- Kệ SHELF như mọi game tự làm (selected_games.test.sql, S5), nên áp là lên kệ. Tuổi ALL: rùa biển và thùng gỗ, không mua bán, không may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-gloss-paint', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
