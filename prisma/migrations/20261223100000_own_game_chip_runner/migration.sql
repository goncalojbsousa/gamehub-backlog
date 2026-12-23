-- Chip Khám Phá Cơ Thể (g9k-chip-runner, public/g/chip-runner/index.html), game Game9K viết mới, lấy ý từ một trang của chủ dự án: docs/nghiep-vu/93-chip-runner.md.
-- Đi cảnh cuộn ngang, vừa chạy vừa bắn kháng thể qua sáu cơ quan. Kỹ năng REFLEX, phụ LOGIC (chọn lúc né, lúc bắn, loại kháng thể).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Chỉ chế độ một người gửi điểm; CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không máu me, không cờ bạc, không mua bán, không có gì ngẫu nhiên.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-chip-runner', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
