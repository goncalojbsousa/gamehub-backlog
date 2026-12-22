-- Chip Ghép Phân Tử (g9k-molecule-lab, public/g/molecule-lab/index.html), game Game9K tự làm: docs/nghiep-vu/81-molecule-lab.md.
-- Ghép phân tử theo hoá trị, cân bằng 13 phản ứng có thật, nuôi các bình cấp nguyên liệu cho nhau. Kỹ năng LOGIC, phụ MATH (hệ số, tỉ lệ).
-- Game báo lượt và điểm qua public/g/g9k.js nên bật hasResultSdk. Một lượt là một buổi thí nghiệm; điểm là số sao của các yêu cầu làm xong (0-30), CAO HƠN LÀ TỐT HƠN (DESC).
-- Tuổi ALL: không chất nổ, không khí độc, không may rủi, không mua bán; phản ứng có acid, base hay lửa đều kèm câu "chỉ người lớn được dùng".
-- Chỉ thêm hàng; chỉnh sửa sau này của admin không bao giờ bị đè.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-molecule-lab', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
