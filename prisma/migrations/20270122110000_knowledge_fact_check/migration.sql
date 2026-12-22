-- Nhãn "Đã kiểm chứng kiến thức" (luật P7, docs/nghiep-vu/76-nhan-kiem-chung-kien-thuc.md).
--
-- 1. "ExpertKnowledgeCheck": phiếu kiểm chứng kiến thức của MỘT bản build. Tiến sĩ ghi số câu
--    Đúng / Nên rõ / Sai / Chưa có nguồn, danh sách nguồn (tên + link), ghi chú và kết luận
--    PASS | FAIL | NOT_NEEDED (cùng bộ giá trị với JamEntry."factCheck").
--      DRAFT ─▶ SIGNED ─▶ SUPERSEDED (phiếu mới hơn được ký, hoặc admin báo có bản mới)
-- 2. Ký bằng mã 6 số có sẵn: "ExpertSignCode" nay trỏ tới MỘT trong hai loại phiếu. Mã của phiếu
--    này không ký được phiếu kia (hai hàm canh cũ viết lại để không lọt qua giá trị NULL).
-- 3. Chỉ tiến sĩ thật, còn hiệu lực, không thuộc studio của game, dùng mã gửi tới email của chính
--    mình mới ký được. Admin, công cụ hay bản rà soát do AI làm không có đường nào trao nhãn.
-- 4. PASS chỉ ký được khi không còn câu Sai, có ít nhất 1 câu và 1 nguồn.
--
-- RLS bật, không policy: app đọc ghi qua máy chủ bằng Prisma. search_path rỗng cho mọi hàm.
-- Không thêm phiếu nào sẵn: không game nào có nhãn sau migration này.

-- ── Nguồn: mảng {name, url}, tối đa 60, link https ──────────────────────────
CREATE OR REPLACE FUNCTION app_private.knowledge_sources_ok(p_sources jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT CASE WHEN jsonb_typeof(p_sources) IS DISTINCT FROM 'array' THEN false
                WHEN jsonb_array_length(p_sources) > 60 THEN false
                ELSE NOT EXISTS (
                    SELECT 1 FROM jsonb_array_elements(p_sources) s
                     WHERE jsonb_typeof(s) <> 'object'
                        OR jsonb_typeof(s -> 'name') IS DISTINCT FROM 'string'
                        OR jsonb_typeof(s -> 'url') IS DISTINCT FROM 'string'
                        OR char_length(btrim(s ->> 'name')) NOT BETWEEN 2 AND 160
                        OR char_length(s ->> 'url') > 500
                        OR (s ->> 'url') !~ '^https://[^[:space:]/]+\.[^[:space:]]+$'
                        OR (s - 'name' - 'url') <> '{}'::jsonb)
           END;
$$;
REVOKE ALL ON FUNCTION app_private.knowledge_sources_ok(jsonb) FROM PUBLIC;

CREATE TABLE "ExpertKnowledgeCheck" (
    "id"            UUID          NOT NULL DEFAULT gen_random_uuid(),
    "gameSlug"      VARCHAR(64)   NOT NULL,
    "buildVersion"  VARCHAR(20)   NOT NULL,
    "buildHash"     VARCHAR(64)   NOT NULL,
    "correctCount"  SMALLINT      NOT NULL DEFAULT 0,
    "clarifyCount"  SMALLINT      NOT NULL DEFAULT 0,
    "wrongCount"    SMALLINT      NOT NULL DEFAULT 0,
    "unsourcedCount" SMALLINT     NOT NULL DEFAULT 0,
    "sources"       JSONB         NOT NULL DEFAULT '[]',
    "note"          VARCHAR(1000) NOT NULL DEFAULT '',
    "verdict"       VARCHAR(10)   NOT NULL DEFAULT 'PENDING',
    "status"        VARCHAR(10)   NOT NULL DEFAULT 'DRAFT',
    "createdById"   UUID,
    "signedById"    UUID,
    "signCodeId"    UUID,
    "signedAt"      TIMESTAMPTZ,
    "supersededAt"  TIMESTAMPTZ,
    "createdAt"     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    "updatedAt"     TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT "ExpertKnowledgeCheck_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExpertKnowledgeCheck_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExpertKnowledgeCheck_signedById_fkey" FOREIGN KEY ("signedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExpertKnowledgeCheck_signCodeId_fkey" FOREIGN KEY ("signCodeId") REFERENCES "ExpertSignCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExpertKnowledgeCheck_signCodeId_key" UNIQUE ("signCodeId"),
    CONSTRAINT "ExpertKnowledgeCheck_version_check" CHECK ("buildVersion" ~ '^[0-9A-Za-z][0-9A-Za-z._+-]{0,19}$'),
    CONSTRAINT "ExpertKnowledgeCheck_hash_check" CHECK ("buildHash" ~ '^[0-9a-f]{7,64}$'),
    CONSTRAINT "ExpertKnowledgeCheck_counts_check" CHECK (
        "correctCount" BETWEEN 0 AND 2000 AND "clarifyCount" BETWEEN 0 AND 2000
        AND "wrongCount" BETWEEN 0 AND 2000 AND "unsourcedCount" BETWEEN 0 AND 2000
    ),
    CONSTRAINT "ExpertKnowledgeCheck_sources_check" CHECK (app_private.knowledge_sources_ok("sources")),
    CONSTRAINT "ExpertKnowledgeCheck_verdict_check" CHECK ("verdict" IN ('PENDING', 'PASS', 'FAIL', 'NOT_NEEDED')),
    CONSTRAINT "ExpertKnowledgeCheck_status_check" CHECK ("status" IN ('DRAFT', 'SIGNED', 'SUPERSEDED')),
    -- Phiếu đã ký luôn biết ai ký, lúc nào, bằng mã nào; bản nháp thì không có gì trong số đó.
    CONSTRAINT "ExpertKnowledgeCheck_signed_check" CHECK (
        CASE WHEN "status" = 'DRAFT' THEN num_nonnulls("signedById", "signCodeId", "signedAt") = 0
             ELSE num_nonnulls("signedById", "signCodeId", "signedAt") = 3 END
    ),
    CONSTRAINT "ExpertKnowledgeCheck_superseded_check" CHECK (("status" = 'SUPERSEDED') = ("supersededAt" IS NOT NULL)),
    -- Kết luận phải khớp số đếm. Còn một câu Sai thì không thể PASS.
    CONSTRAINT "ExpertKnowledgeCheck_result_check" CHECK (
        "status" = 'DRAFT'
        OR ("verdict" = 'PASS' AND "wrongCount" = 0
            AND "correctCount" + "clarifyCount" + "unsourcedCount" > 0 AND jsonb_array_length("sources") > 0)
        OR ("verdict" = 'FAIL' AND char_length(btrim("note")) >= 10)
        OR ("verdict" = 'NOT_NEEDED' AND "correctCount" + "clarifyCount" + "wrongCount" + "unsourcedCount" = 0)
    )
);
CREATE INDEX "idx_expert_knowledge_game" ON "ExpertKnowledgeCheck"("gameSlug", "createdAt" DESC);
CREATE INDEX "idx_expert_knowledge_creator" ON "ExpertKnowledgeCheck"("createdById");
CREATE INDEX "idx_expert_knowledge_signer" ON "ExpertKnowledgeCheck"("signedById");
-- Mỗi game tối đa một phiếu đã ký còn hiệu lực.
CREATE UNIQUE INDEX "ExpertKnowledgeCheck_live_key" ON "ExpertKnowledgeCheck"("gameSlug") WHERE "status" = 'SIGNED';
ALTER TABLE "ExpertKnowledgeCheck" ENABLE ROW LEVEL SECURITY;

-- ── Mã ký dùng chung cho hai loại phiếu ─────────────────────────────────────
ALTER TABLE "ExpertSignCode" ALTER COLUMN "verificationId" DROP NOT NULL;
ALTER TABLE "ExpertSignCode" ADD COLUMN "knowledgeCheckId" UUID;
ALTER TABLE "ExpertSignCode"
    ADD CONSTRAINT "ExpertSignCode_knowledgeCheckId_fkey" FOREIGN KEY ("knowledgeCheckId") REFERENCES "ExpertKnowledgeCheck"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "ExpertSignCode_target_check" CHECK (num_nonnulls("verificationId", "knowledgeCheckId") = 1);
CREATE INDEX "idx_expert_sign_code_knowledge" ON "ExpertSignCode"("knowledgeCheckId", "userId", "createdAt" DESC);

-- Như 20261223090000, thêm "knowledgeCheckId" vào những cột không được sửa.
CREATE OR REPLACE FUNCTION app_private.expert_code_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF OLD."usedAt" IS NOT NULL AND NEW."usedAt" IS DISTINCT FROM OLD."usedAt" THEN
        RAISE EXCEPTION 'a sign code is used once' USING ERRCODE = 'check_violation';
    END IF;
    IF (NEW."codeHash", NEW."userId", NEW."verificationId", NEW."knowledgeCheckId", NEW."expiresAt", NEW."createdAt")
        IS DISTINCT FROM (OLD."codeHash", OLD."userId", OLD."verificationId", OLD."knowledgeCheckId", OLD."expiresAt", OLD."createdAt") THEN
        RAISE EXCEPTION 'a sign code is not edited' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_code_guard() FROM PUBLIC;

-- Như 20261223090000, so sánh bằng IS DISTINCT FROM: mã của phiếu kiến thức có "verificationId"
-- là NULL, và "<>" với NULL sẽ cho qua.
CREATE OR REPLACE FUNCTION app_private.expert_signature_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v public."ExpertVerification";
    c public."ExpertSignCode";
BEGIN
    IF TG_OP = 'UPDATE' THEN
        RAISE EXCEPTION 'a signature is never changed' USING ERRCODE = 'check_violation';
    END IF;
    IF TG_OP = 'DELETE' THEN
        IF EXISTS (SELECT 1 FROM public."ExpertVerification" x WHERE x."id" = OLD."verificationId" AND x."status" IN ('VERIFIED', 'SUPERSEDED')) THEN
            RAISE EXCEPTION 'signatures of a verified form stay' USING ERRCODE = 'check_violation';
        END IF;
        RETURN OLD;
    END IF;
    SELECT * INTO v FROM public."ExpertVerification" x WHERE x."id" = NEW."verificationId";
    SELECT * INTO c FROM public."ExpertSignCode" s WHERE s."id" = NEW."codeId";
    IF NOT app_private.expert_active(NEW."expertId") THEN
        RAISE EXCEPTION 'only an active expert signs' USING ERRCODE = 'check_violation';
    END IF;
    IF c."userId" IS DISTINCT FROM NEW."expertId" OR c."verificationId" IS DISTINCT FROM NEW."verificationId" THEN
        RAISE EXCEPTION 'the code belongs to someone or something else' USING ERRCODE = 'check_violation';
    END IF;
    IF c."usedAt" IS NULL OR c."usedAt" > c."expiresAt" THEN
        RAISE EXCEPTION 'the code was not used in time' USING ERRCODE = 'check_violation';
    END IF;
    IF v."status" NOT IN ('DRAFT', 'CHANGES') THEN
        RAISE EXCEPTION 'the form is closed' USING ERRCODE = 'check_violation';
    END IF;
    IF NOT app_private.expert_form_passes(v) THEN
        RAISE EXCEPTION 'the form does not pass: nothing to sign' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.expert_signature_guard() FROM PUBLIC;

-- ── Canh phiếu kiểm chứng kiến thức ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION app_private.knowledge_check_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    c public."ExpertSignCode";
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'a signed knowledge check is kept' USING ERRCODE = 'check_violation';
        END IF;
        RETURN OLD;
    END IF;
    IF TG_OP = 'INSERT' THEN
        IF NEW."status" <> 'DRAFT' THEN
            RAISE EXCEPTION 'a knowledge check starts as a draft' USING ERRCODE = 'check_violation';
        END IF;
        -- Người mở phiếu là tiến sĩ còn hiệu lực (có thể về trống khi tài khoản bị xoá).
        IF NEW."createdById" IS NULL OR NOT app_private.expert_active(NEW."createdById") THEN
            RAISE EXCEPTION 'only an active expert opens a knowledge check' USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
    END IF;

    IF NEW."status" IS DISTINCT FROM OLD."status" AND NOT (
           (OLD."status" = 'DRAFT' AND NEW."status" = 'SIGNED')
        OR (OLD."status" = 'SIGNED' AND NEW."status" = 'SUPERSEDED')) THEN
        RAISE EXCEPTION 'knowledge check: % -> % is not allowed', OLD."status", NEW."status" USING ERRCODE = 'check_violation';
    END IF;
    IF (NEW."gameSlug", NEW."buildVersion", NEW."buildHash") IS DISTINCT FROM (OLD."gameSlug", OLD."buildVersion", OLD."buildHash") THEN
        RAISE EXCEPTION 'a knowledge check stays with its build: open a new one' USING ERRCODE = 'check_violation';
    END IF;
    IF OLD."status" <> 'DRAFT' AND
       (NEW."correctCount", NEW."clarifyCount", NEW."wrongCount", NEW."unsourcedCount", NEW."sources", NEW."note", NEW."verdict",
        NEW."signedById", NEW."signCodeId", NEW."signedAt")
       IS DISTINCT FROM
       (OLD."correctCount", OLD."clarifyCount", OLD."wrongCount", OLD."unsourcedCount", OLD."sources", OLD."note", OLD."verdict",
        OLD."signedById", OLD."signCodeId", OLD."signedAt") THEN
        RAISE EXCEPTION 'a signed knowledge check is not edited' USING ERRCODE = 'check_violation';
    END IF;

    IF OLD."status" = 'DRAFT' AND NEW."status" = 'SIGNED' THEN
        IF NEW."signedById" IS NULL OR NOT app_private.expert_active(NEW."signedById") THEN
            RAISE EXCEPTION 'only an active expert signs a knowledge check' USING ERRCODE = 'check_violation';
        END IF;
        IF EXISTS (
            SELECT 1 FROM public."CatalogGame" g
              JOIN public."StudioMember" m ON m."studioId" = g."studioId"
             WHERE g."slug" = NEW."gameSlug" AND m."userId" = NEW."signedById") THEN
            RAISE EXCEPTION 'an expert does not check a game of their own studio' USING ERRCODE = 'check_violation';
        END IF;
        SELECT * INTO c FROM public."ExpertSignCode" s WHERE s."id" = NEW."signCodeId";
        IF c."userId" IS DISTINCT FROM NEW."signedById" OR c."knowledgeCheckId" IS DISTINCT FROM NEW."id" THEN
            RAISE EXCEPTION 'the code belongs to someone or something else' USING ERRCODE = 'check_violation';
        END IF;
        IF c."usedAt" IS NULL OR c."usedAt" > c."expiresAt" THEN
            RAISE EXCEPTION 'the code was not used in time' USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION app_private.knowledge_check_guard() FROM PUBLIC;
CREATE TRIGGER "ExpertKnowledgeCheck_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ExpertKnowledgeCheck"
    FOR EACH ROW EXECUTE FUNCTION app_private.knowledge_check_guard();

-- ── Quyền ───────────────────────────────────────────────────────────────────
DO $$
DECLARE
    v_roles TEXT;
BEGIN
    SELECT string_agg(quote_ident(rolname), ', ' ORDER BY rolname) INTO v_roles
      FROM pg_roles WHERE rolname IN ('anon', 'authenticated');
    IF v_roles IS NOT NULL THEN
        EXECUTE format('REVOKE ALL ON TABLE public."ExpertKnowledgeCheck" FROM %s', v_roles);
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.knowledge_sources_ok(jsonb) FROM %s', v_roles);
        EXECUTE format('REVOKE ALL ON FUNCTION app_private.knowledge_check_guard() FROM %s', v_roles);
    END IF;
END $$;
