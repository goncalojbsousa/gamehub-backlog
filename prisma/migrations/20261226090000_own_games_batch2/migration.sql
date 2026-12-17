-- S10: chín game nhà làm đợt 2 (src/data/own-games.ts, public/g/*.html,
-- docs/nghiep-vu/21-game-tu-lam-dot-2.md). Mỗi game báo lượt và điểm qua
-- public/g/g9k.js nên bật hasResultSdk như các game nhà làm trước.
-- scoreOrder: ASC cho ba game tính bằng thời gian (giây, ít hơn là tốt hơn):
-- Sudoku, Dò mìn, Nối số 1→25; lượt thua của chúng gửi không kèm điểm.
-- Các game còn lại: điểm cao hơn là tốt hơn (DESC).
-- Tuổi ALL: không bạo lực máu me, không cờ bạc. "Đập bong bóng"
-- (public/g/bubble-pop.html) chỉ là ví dụ SDK cho studio, không lên kệ.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-xay-thap',      'SHELF', 'ALL', 'REFLEX', NULL,   'DESC', true),
    ('g9k-ban-sao',       'SHELF', 'ALL', 'REFLEX', NULL,   'DESC', true),
    ('g9k-sudoku',        'SHELF', 'ALL', 'LOGIC',  'MATH', 'ASC',  true),
    ('g9k-o-an-quan',     'SHELF', 'ALL', 'LOGIC',  'MATH', 'DESC', true),
    ('g9k-co-caro',       'SHELF', 'ALL', 'LOGIC',  NULL,   'DESC', true),
    ('g9k-xep-bi',        'SHELF', 'ALL', 'LOGIC',  NULL,   'DESC', true),
    ('g9k-ran-san-moi',   'SHELF', 'ALL', 'REFLEX', NULL,   'DESC', true),
    ('g9k-do-min',        'SHELF', 'ALL', 'LOGIC',  NULL,   'ASC',  true),
    ('g9k-noi-so',        'SHELF', 'ALL', 'REFLEX', 'MATH', 'ASC',  true)
ON CONFLICT ("gameSlug") DO NOTHING;
