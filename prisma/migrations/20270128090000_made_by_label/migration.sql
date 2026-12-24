-- Nhãn "Ai làm game này" (docs/nghiep-vu/115-nhan-nguoi-lam-hay-ai.md).
--
-- Studio khai từng phần của game do người làm, có AI hỗ trợ hay do AI tạo. JSON một tầng:
--   {"art": "HUMAN", "audio": "ASSISTED", "text": "HUMAN", "voice": "NONE", "code": "AI"}
--   HUMAN    người làm
--   ASSISTED người làm, có AI hỗ trợ
--   AI       AI tạo, người chọn và sửa
--   NONE     game không có phần này (chỉ âm thanh, chữ, giọng đọc)
--
-- 1. GameSubmission."madeBy", GameBuild."madeBy": lời khai studio gửi kèm bài nộp hoặc bản mới, đủ 5 phần.
--    Trống ở bài gửi trước tính năng này. Lời khai của một bản build không đổi sau khi gửi (trigger cũ, thêm cột).
-- 2. GameCuration."madeBy": lời khai của bản đang chạy, được phép thiếu phần (phần thiếu hiện "Chưa khai báo").
--    "madeByConfirmedAt": lúc admin xác nhận ở tab "Duyệt game"; trống thì trang game chưa hiện từng mức.
--
-- Chỉ thêm cột cho phép trống: mã cũ vẫn chạy. ÁP TRƯỚC khi triển khai mã mới.

ALTER TABLE "GameSubmission" ADD COLUMN "madeBy" JSONB;
ALTER TABLE "GameBuild" ADD COLUMN "madeBy" JSONB;
ALTER TABLE "GameCuration" ADD COLUMN "madeBy" JSONB;
ALTER TABLE "GameCuration" ADD COLUMN "madeByConfirmedAt" TIMESTAMPTZ;

-- Bất biến, chỉ đọc tham số của nó: dùng được trong CHECK.
CREATE OR REPLACE FUNCTION app_private.made_by_ok(v JSONB, complete BOOLEAN)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
    SELECT CASE WHEN jsonb_typeof(v) <> 'object' THEN false ELSE
        v <> '{}'::jsonb
        AND (v - ARRAY['art', 'audio', 'text', 'voice', 'code']) = '{}'::jsonb
        AND (NOT complete OR v ?& ARRAY['art', 'audio', 'text', 'voice', 'code'])
        AND NOT EXISTS (
            SELECT 1 FROM jsonb_each(v) AS e(part, level)
             WHERE NOT (
                 e.level IN ('"HUMAN"'::jsonb, '"ASSISTED"'::jsonb, '"AI"'::jsonb)
                 OR (e.level = '"NONE"'::jsonb AND e.part IN ('audio', 'text', 'voice'))
             )
        )
    END;
$$;
REVOKE ALL ON FUNCTION app_private.made_by_ok(JSONB, BOOLEAN) FROM PUBLIC;

ALTER TABLE "GameSubmission" ADD CONSTRAINT "GameSubmission_madeBy_check"
    CHECK ("madeBy" IS NULL OR app_private.made_by_ok("madeBy", true));
ALTER TABLE "GameBuild" ADD CONSTRAINT "GameBuild_madeBy_check"
    CHECK ("madeBy" IS NULL OR app_private.made_by_ok("madeBy", true));
ALTER TABLE "GameCuration" ADD CONSTRAINT "GameCuration_madeBy_check"
    CHECK ("madeBy" IS NULL OR app_private.made_by_ok("madeBy", false));
-- Không có lời khai thì không có gì để xác nhận.
ALTER TABLE "GameCuration" ADD CONSTRAINT "GameCuration_madeByConfirmedAt_check"
    CHECK ("madeByConfirmedAt" IS NULL OR "madeBy" IS NOT NULL);

-- Hàm canh của 20270120100000, giữ nguyên mọi luật, thêm "madeBy" vào các trường không đổi sau khi gửi.
CREATE OR REPLACE FUNCTION app_private.game_build_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF NEW."submissionId" IS DISTINCT FROM OLD."submissionId"
       OR NEW."number" IS DISTINCT FROM OLD."number"
       OR NEW."version" IS DISTINCT FROM OLD."version"
       OR NEW."changeNote" IS DISTINCT FROM OLD."changeNote"
       OR NEW."playUrl" IS DISTINCT FROM OLD."playUrl"
       OR NEW."imageUrl" IS DISTINCT FROM OLD."imageUrl"
       OR NEW."orientation" IS DISTINCT FROM OLD."orientation"
       OR NEW."usesSdk" IS DISTINCT FROM OLD."usesSdk"
       OR NEW."madeBy" IS DISTINCT FROM OLD."madeBy"
       OR NEW."createdAt" IS DISTINCT FROM OLD."createdAt"
       -- Người gửi chỉ được về trống (tài khoản bị xoá, ON DELETE SET NULL).
       OR (NEW."submittedById" IS DISTINCT FROM OLD."submittedById" AND NEW."submittedById" IS NOT NULL) THEN
        RAISE EXCEPTION 'game build %: a sent build never changes, send a new one', OLD."number"
            USING ERRCODE = 'check_violation';
    END IF;

    IF NEW."status" IS DISTINCT FROM OLD."status" AND NOT (
           (OLD."status" = 'SUBMITTED' AND NEW."status" IN ('IN_QA', 'TESTING', 'CHANGES', 'REJECTED', 'CANCELLED'))
        OR (OLD."status" = 'IN_QA'     AND NEW."status" IN ('TESTING', 'CHANGES', 'REJECTED', 'CANCELLED'))
        OR (OLD."status" = 'TESTING'   AND NEW."status" IN ('LIVE', 'CHANGES', 'REJECTED', 'CANCELLED'))
        OR (OLD."status" = 'LIVE'      AND NEW."status" IN ('RETIRED', 'ROLLED_BACK'))
        OR (OLD."status" = 'RETIRED'   AND NEW."status" = 'LIVE')
    ) THEN
        RAISE EXCEPTION 'game build %: % -> % is not allowed', OLD."number", OLD."status", NEW."status"
            USING ERRCODE = 'check_violation';
    END IF;

    -- Từ thử nghiệm lên kệ: studio phải đã chơi thử trong khung Game9K.
    IF OLD."status" = 'TESTING' AND NEW."status" = 'LIVE' AND NEW."studioOkAt" IS NULL THEN
        RAISE EXCEPTION 'game build %: the studio has not played it in the Game9K frame yet', OLD."number"
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.game_build_guard() FROM PUBLIC;

-- Game Game9K tự làm: chỉ ghi điều đã có nguồn trong kho mã. Giọng đọc của "Chip Tìm Đồ Tiếng Anh" là giọng
-- tổng hợp Piper en_GB-cori-medium, CC BY 4.0 (tài liệu 111b). Chưa xác nhận: admin xem và bấm ở "Duyệt game".
UPDATE "GameCuration" SET "madeBy" = '{"voice": "AI"}'::jsonb WHERE "gameSlug" = 'g9k-english-hunt';

DO $$
DECLARE
    v_roles TEXT;
BEGIN
    SELECT string_agg(quote_ident(rolname), ', ' ORDER BY rolname) INTO v_roles
      FROM pg_roles WHERE rolname IN ('anon', 'authenticated');
    IF v_roles IS NOT NULL THEN
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.made_by_ok(JSONB, BOOLEAN) FROM %s', v_roles);
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.game_build_guard() FROM %s', v_roles);
    END IF;
END $$;
