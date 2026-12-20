-- Chip Giao Hàng (g9k-chip-courier): game giao hàng 3D Game9K tự làm, chuyển từ repo
-- khanhlegood11/CourierFieldGiaoHang (public/g/chip-courier/, docs/nghiep-vu/59-chip-giao-hang.md).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Điểm cao hơn là tốt hơn (DESC):
-- điểm của một màn gồm điểm giao hàng, ném trúng tâm, combo và thưởng thời gian còn lại.
-- Kỹ năng: phản xạ (lái, tránh xe) và tính toán (thứ tự giao, đường đi).
-- Tuổi ALL: xe đồ chơi va chạm nhẹ, không máu me, không cờ bạc, không phần thưởng may rủi.
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-courier', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
