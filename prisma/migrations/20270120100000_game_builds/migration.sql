-- G1 · Cập nhật bản mới cho game studio đã lên kệ (docs/nghiep-vu/54-cap-nhat-ban-moi-game-studio.md).
--
-- Trước đây game đã duyệt (APPROVED) không gửi được bản mới: muốn sửa thì phải rút game, mất slug,
-- số liệu, điểm Q/P và luồng Phản hồi. Bảng "GameBuild" giữ từng bản build của một game:
--
--   SUBMITTED ─▶ IN_QA ─▶ TESTING ─▶ LIVE ─▶ RETIRED  (bản mới hơn lên kệ thay)
--        │          │        │         └──▶ ROLLED_BACK (admin quay về bản trước)
--        └──────────┴────────┴──▶ CHANGES | REJECTED | CANCELLED
--   RETIRED ─▶ LIVE  (chỉ khi quay về bản trước)
--
-- 1. Mỗi bản build bất biến: số thứ tự, nhãn phiên bản, ghi chú thay đổi, link chơi, ảnh bìa,
--    hướng màn hình, có SDK hay không không bao giờ đổi sau khi gửi (trigger). Sửa thì gửi bản mới.
-- 2. Mỗi game có tối đa một bản LIVE và tối đa một bản đang xét (SUBMITTED, IN_QA, TESTING).
--    Bản LIVE là bản người chơi thấy; CatalogGame.url luôn trỏ tới nó (app cập nhật trong cùng
--    giao dịch). Slug, số liệu, điểm, bình luận và luồng Phản hồi gắn với slug nên giữ nguyên.
-- 3. TESTING trở đi cần đủ 4 cam kết đạt. CHANGES/REJECTED cần ghi chú và số quy tắc G9K.
--    Lên kệ (LIVE) từ TESTING cần studio đã chơi thử trong khung Game9K ("studioOkAt").
-- 4. Chuyển trạng thái chỉ theo sơ đồ trên (trigger).
-- 5. Mọi game đang APPROVED có sẵn bản #1 LIVE lấy từ CatalogGame hiện tại, để quay về được.
--
-- Không cấp quyền cho anon/authenticated (app đọc ghi qua máy chủ bằng Prisma), bật RLS.
-- Hàm nằm trong app_private, search_path rỗng, thu hồi EXECUTE của PUBLIC.

CREATE TABLE "GameBuild" (
    "id"            UUID          NOT NULL DEFAULT gen_random_uuid(),
    "submissionId"  UUID          NOT NULL,
    "number"        SMALLINT      NOT NULL,
    "version"       VARCHAR(20)   NOT NULL,
    "changeNote"    VARCHAR(2000) NOT NULL,
    "playUrl"       VARCHAR(500)  NOT NULL,
    "imageUrl"      VARCHAR(500),
    "orientation"   VARCHAR(10)   NOT NULL DEFAULT 'BOTH',
    "usesSdk"       BOOLEAN       NOT NULL DEFAULT false,
    "status"        VARCHAR(12)   NOT NULL DEFAULT 'SUBMITTED',
    "qaGates"       JSONB         NOT NULL DEFAULT '{}',
    "ruleCodes"     VARCHAR(8)[]  NOT NULL DEFAULT '{}',
    "reviewerNote"  VARCHAR(1000),
    "submittedById" UUID,
    "reviewedById"  UUID,
    "studioOkAt"    TIMESTAMPTZ,
    "createdAt"     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    "reviewedAt"    TIMESTAMPTZ,
    "liveAt"        TIMESTAMPTZ,
    "endedAt"       TIMESTAMPTZ,
    "updatedAt"     TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT "GameBuild_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameBuild_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "GameSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameBuild_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameBuild_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameBuild_number_key" UNIQUE ("submissionId", "number"),
    CONSTRAINT "GameBuild_number_check" CHECK ("number" BETWEEN 1 AND 9999),
    -- Nhãn do studio đặt: 1.2.0, 2025-12b, v3… chữ Latin, số và . _ + -
    CONSTRAINT "GameBuild_version_check" CHECK ("version" ~ '^[0-9A-Za-z][0-9A-Za-z._+-]{0,19}$'),
    CONSTRAINT "GameBuild_note_check" CHECK (char_length(btrim("changeNote")) BETWEEN 1 AND 2000),
    CONSTRAINT "GameBuild_url_check" CHECK ("playUrl" LIKE 'https://%'),
    CONSTRAINT "GameBuild_image_check" CHECK ("imageUrl" IS NULL OR "imageUrl" LIKE 'https://%'),
    CONSTRAINT "GameBuild_orientation_check" CHECK ("orientation" IN ('PORTRAIT', 'LANDSCAPE', 'BOTH')),
    CONSTRAINT "GameBuild_status_check" CHECK ("status" IN ('SUBMITTED', 'IN_QA', 'TESTING', 'LIVE', 'RETIRED', 'ROLLED_BACK', 'CHANGES', 'REJECTED', 'CANCELLED')),
    CONSTRAINT "GameBuild_qaGates_check" CHECK (
        jsonb_typeof("qaGates") = 'object'
        AND ("qaGates" - ARRAY['legal', 'safety', 'fair', 'tech']) = '{}'::jsonb
        AND coalesce("qaGates" ->> 'legal',  'pass') IN ('pass', 'fail')
        AND coalesce("qaGates" ->> 'safety', 'pass') IN ('pass', 'fail')
        AND coalesce("qaGates" ->> 'fair',   'pass') IN ('pass', 'fail')
        AND coalesce("qaGates" ->> 'tech',   'pass') IN ('pass', 'fail')
    ),
    -- Qua QA rồi (thử nghiệm, lên kệ, đã thay, đã quay lui) thì 4 cam kết đều đạt.
    CONSTRAINT "GameBuild_passed_gates_check" CHECK (
        "status" NOT IN ('TESTING', 'LIVE', 'RETIRED', 'ROLLED_BACK')
        OR "qaGates" @> '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}'::jsonb
    ),
    CONSTRAINT "GameBuild_ruleCodes_check" CHECK (
        cardinality("ruleCodes") <= 12
        AND array_to_string("ruleCodes", ',') ~ '^(G9K-[1-9][0-9]?(,G9K-[1-9][0-9]?)*)?$'
    ),
    -- Trả bản về hoặc từ chối luôn có lý do và số quy tắc; quay lui luôn có lý do.
    CONSTRAINT "GameBuild_verdict_check" CHECK (
        "status" NOT IN ('CHANGES', 'REJECTED')
        OR (char_length(btrim(coalesce("reviewerNote", ''))) > 0 AND cardinality("ruleCodes") > 0)
    ),
    CONSTRAINT "GameBuild_rollback_note_check" CHECK (
        "status" <> 'ROLLED_BACK' OR char_length(btrim(coalesce("reviewerNote", ''))) >= 10
    ),
    CONSTRAINT "GameBuild_live_check" CHECK ("status" NOT IN ('LIVE', 'RETIRED', 'ROLLED_BACK') OR "liveAt" IS NOT NULL)
);

-- Một bản đang chạy và một bản đang xét cho mỗi game.
CREATE UNIQUE INDEX "GameBuild_one_live" ON "GameBuild"("submissionId") WHERE "status" = 'LIVE';
CREATE UNIQUE INDEX "GameBuild_one_open" ON "GameBuild"("submissionId") WHERE "status" IN ('SUBMITTED', 'IN_QA', 'TESTING');
-- Hàng chờ của đội kiểm tra.
CREATE INDEX "idx_game_build_queue" ON "GameBuild"("status", "createdAt");
CREATE INDEX "idx_game_build_submitter" ON "GameBuild"("submittedById");
CREATE INDEX "idx_game_build_reviewer" ON "GameBuild"("reviewedById");

ALTER TABLE "GameBuild" ENABLE ROW LEVEL SECURITY;

-- ── Bất biến và sơ đồ trạng thái ────────────────────────────────────────────
CREATE SCHEMA IF NOT EXISTS app_private;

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

DROP TRIGGER IF EXISTS "GameBuild_guard" ON "GameBuild";
CREATE TRIGGER "GameBuild_guard"
    BEFORE UPDATE ON "GameBuild"
    FOR EACH ROW EXECUTE FUNCTION app_private.game_build_guard();

-- Bản mới chỉ cho game đã duyệt, và bắt đầu ở hàng chờ (trừ bản #1 tạo lúc duyệt game).
CREATE OR REPLACE FUNCTION app_private.game_build_insert_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_status TEXT;
BEGIN
    SELECT s."status" INTO v_status FROM public."GameSubmission" s WHERE s."id" = NEW."submissionId";
    IF v_status IS DISTINCT FROM 'APPROVED' THEN
        RAISE EXCEPTION 'game build: only an approved game takes new builds' USING ERRCODE = 'check_violation';
    END IF;
    IF NOT (NEW."status" = 'SUBMITTED' OR (NEW."status" = 'LIVE' AND NEW."number" = 1)) THEN
        RAISE EXCEPTION 'game build: a new build starts in the queue' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.game_build_insert_guard() FROM PUBLIC;

DROP TRIGGER IF EXISTS "GameBuild_insert_guard" ON "GameBuild";
CREATE TRIGGER "GameBuild_insert_guard"
    BEFORE INSERT ON "GameBuild"
    FOR EACH ROW EXECUTE FUNCTION app_private.game_build_insert_guard();

-- Rút game: bản đang xét bị huỷ, không còn gì chờ duyệt cho một game đã rút.
CREATE OR REPLACE FUNCTION app_private.game_build_cancel_on_withdraw()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    UPDATE public."GameBuild"
       SET "status" = 'CANCELLED', "endedAt" = now(), "updatedAt" = now()
     WHERE "submissionId" = NEW."id" AND "status" IN ('SUBMITTED', 'IN_QA', 'TESTING');
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.game_build_cancel_on_withdraw() FROM PUBLIC;

DROP TRIGGER IF EXISTS "GameSubmission_withdraw_builds" ON "GameSubmission";
CREATE TRIGGER "GameSubmission_withdraw_builds"
    AFTER UPDATE OF "status" ON "GameSubmission"
    FOR EACH ROW WHEN (NEW."status" = 'WITHDRAWN' AND OLD."status" IS DISTINCT FROM 'WITHDRAWN')
    EXECUTE FUNCTION app_private.game_build_cancel_on_withdraw();

-- ── Bản #1 cho game đang trên kệ ────────────────────────────────────────────
-- Lấy đúng bản người chơi đang thấy (CatalogGame). Ghi chú "-": trang hiện "Bản đầu tiên".
INSERT INTO "GameBuild" ("submissionId", "number", "version", "changeNote", "playUrl", "imageUrl", "orientation",
                         "usesSdk", "status", "qaGates", "submittedById", "reviewedById", "studioOkAt",
                         "createdAt", "reviewedAt", "liveAt", "updatedAt")
SELECT s."id", 1, '1.0', '-', c."url", NULLIF(c."image", ''), c."orientation",
       s."usesSdk", 'LIVE', s."qaGates", s."submittedById", s."reviewedById", c."trialStartedAt",
       s."submittedAt", s."reviewedAt", c."trialStartedAt", now()
  FROM "GameSubmission" s
  JOIN "CatalogGame" c ON c."submissionId" = s."id"
 WHERE s."status" = 'APPROVED'
   AND c."url" LIKE 'https://%'
   AND (c."image" = '' OR c."image" LIKE 'https://%')
   AND NOT EXISTS (SELECT 1 FROM "GameBuild" b WHERE b."submissionId" = s."id");

-- ── Quyền ───────────────────────────────────────────────────────────────────
DO $$
DECLARE
    v_roles TEXT;
BEGIN
    SELECT string_agg(quote_ident(rolname), ', ' ORDER BY rolname) INTO v_roles
      FROM pg_roles WHERE rolname IN ('anon', 'authenticated');
    IF v_roles IS NOT NULL THEN
        EXECUTE format('REVOKE ALL ON TABLE public."GameBuild" FROM %s', v_roles);
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.game_build_guard() FROM %s', v_roles);
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.game_build_insert_guard() FROM %s', v_roles);
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.game_build_cancel_on_withdraw() FROM %s', v_roles);
    END IF;
END $$;
