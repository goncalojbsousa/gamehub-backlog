-- Gửi game công khai (21/12/2026): the studio says where the game is, as on IGVN's form.
-- PROTOTYPE (bản mẫu chơi được) | TESTING (đang thử nghiệm) | FUNDING (đang gọi vốn) | RELEASED (đã phát hành).
-- Null on rows sent before this field existed; the form requires it from now on.
ALTER TABLE "GameSubmission" ADD COLUMN "stage" VARCHAR(10);
ALTER TABLE "GameSubmission" ADD CONSTRAINT "GameSubmission_stage_check"
  CHECK ("stage" IS NULL OR "stage" IN ('PROTOTYPE', 'TESTING', 'FUNDING', 'RELEASED'));
