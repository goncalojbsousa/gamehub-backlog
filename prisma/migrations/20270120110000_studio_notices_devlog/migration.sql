-- G2 + G7 của docs/nghiep-vu/53-ra-soat-studio-gay-quy-launchpad.md; chi tiết ở
-- docs/nghiep-vu/55-bao-tin-studio-va-devlog.md.
--
-- G2 · Báo cho studio khi trạng thái đổi:
--   "StudioNotice": hộp tin trong /studio, mỗi thành viên một dòng. Chỉ ghi loại tin, trạng thái
--   mới và chỗ cần mở (bài nộp, game). Không chép nội dung tin nhắn hay ghi chú của người kiểm tra.
--   Trigger tự tạo tin khi: bài nộp đổi trạng thái do người kiểm tra (IN_QA, CHANGES, REJECTED,
--   APPROVED); người kiểm tra viết tin mới ở luồng Phản hồi; phiếu tiến sĩ về CHANGES hoặc
--   VERIFIED; devlog được duyệt, bị từ chối hay bị ẩn. Tin nhắn mới chưa đọc của cùng một bài nộp
--   gộp lại làm một. Tin quá 180 ngày tự xoá mỗi khi studio có tin mới.
--   "StudioNotifySetting": chủ studio tự bật email (mặc định tắt), ghi lúc nào, ai, theo câu đồng
--   ý bản nào. Email chỉ báo "có cập nhật", gửi tới email liên hệ của studio.
--   "PushSubscription": thêm "daily" và "studio". Một thiết bị có thể bật nhắc thử thách hằng
--   ngày, tin studio, hoặc cả hai. Dòng cũ giữ nguyên ý nghĩa (daily = true, studio = false).
--
-- G7 · Devlog: "GameDevlog", ghi chú ngắn của studio cho người chơi trên trang game. Văn bản
--   thuần 10–500 ký tự, không link, chờ Game9K duyệt rồi mới hiện. Mỗi game tối đa một ghi chú
--   đang chờ duyệt. Ghi chú phiên bản của từng bản build thuộc G1, không nằm ở đây.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.
-- Hàm SECURITY DEFINER, search_path rỗng, thu hồi EXECUTE của PUBLIC.

-- ─── 1. Thiết bị nhận thông báo đẩy: nhắc hằng ngày, tin studio ───────────────────────
ALTER TABLE "PushSubscription" ADD COLUMN "daily" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "PushSubscription" ADD COLUMN "studio" BOOLEAN NOT NULL DEFAULT false;
-- Thiết bị không nhận gì thì phải xoá dòng, không để lại.
ALTER TABLE "PushSubscription" ADD CONSTRAINT "PushSubscription_purpose_check" CHECK ("daily" OR "studio");
CREATE INDEX "idx_push_subscription_studio" ON "PushSubscription" ("playerId") WHERE "studio";

-- ─── 2. Hộp tin của studio ──────────────────────────────────────────────────────────
CREATE TABLE "StudioNotice" (
    "id"           UUID NOT NULL DEFAULT gen_random_uuid(),
    "studioId"     UUID NOT NULL,
    "userId"       UUID NOT NULL,
    "kind"         VARCHAR(10) NOT NULL,
    "status"       VARCHAR(10),
    "submissionId" UUID,
    "gameSlug"     VARCHAR(64),
    "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
    "readAt"       TIMESTAMPTZ,
    -- Đã xử lý phần thông báo đẩy và email (gửi hoặc bỏ qua), để không gửi hai lần.
    "sentAt"       TIMESTAMPTZ,

    CONSTRAINT "StudioNotice_pkey" PRIMARY KEY ("id"),
    -- Rời studio thì tin của người đó trong studio đi theo.
    CONSTRAINT "StudioNotice_member_fkey" FOREIGN KEY ("studioId", "userId") REFERENCES "StudioMember"("studioId", "userId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioNotice_submission_fkey" FOREIGN KEY ("submissionId") REFERENCES "GameSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioNotice_kind_check" CHECK ("kind" IN ('SUBMISSION', 'MESSAGE', 'EXPERT', 'DEVLOG')),
    CONSTRAINT "StudioNotice_shape_check" CHECK (
        CASE "kind"
            WHEN 'SUBMISSION' THEN "submissionId" IS NOT NULL AND "status" IN ('IN_QA', 'CHANGES', 'REJECTED', 'APPROVED')
            WHEN 'MESSAGE'    THEN "submissionId" IS NOT NULL AND "status" IS NULL
            WHEN 'EXPERT'     THEN "gameSlug" IS NOT NULL AND "status" IN ('CHANGES', 'VERIFIED')
            WHEN 'DEVLOG'     THEN "gameSlug" IS NOT NULL AND "status" IN ('PUBLISHED', 'REJECTED', 'HIDDEN')
        END
    )
);
CREATE INDEX "idx_studio_notice_user" ON "StudioNotice" ("userId", "createdAt" DESC);
CREATE INDEX "idx_studio_notice_member" ON "StudioNotice" ("studioId", "userId", "createdAt");
CREATE INDEX "idx_studio_notice_unsent" ON "StudioNotice" ("studioId") WHERE "sentAt" IS NULL;
CREATE INDEX "idx_studio_notice_submission" ON "StudioNotice" ("submissionId") WHERE "submissionId" IS NOT NULL;
-- Tin nhắn mới chưa đọc của một bài nộp: một dòng cho mỗi người.
CREATE UNIQUE INDEX "uq_studio_notice_unread_message" ON "StudioNotice" ("userId", "submissionId") WHERE "kind" = 'MESSAGE' AND "readAt" IS NULL;

-- ─── 3. Email của studio: tắt cho tới khi chủ studio tự bật ────────────────────────────
CREATE TABLE "StudioNotifySetting" (
    "studioId"       UUID NOT NULL,
    "emailOn"        BOOLEAN NOT NULL DEFAULT false,
    "consentAt"      TIMESTAMPTZ,
    "consentById"    UUID,
    "consentVersion" SMALLINT,
    -- Ngôn ngữ của email, lấy lúc bật.
    "locale"         VARCHAR(5) NOT NULL DEFAULT 'vi',
    "lastMailedAt"   TIMESTAMPTZ,
    "updatedAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "StudioNotifySetting_pkey" PRIMARY KEY ("studioId"),
    CONSTRAINT "StudioNotifySetting_studio_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioNotifySetting_consentBy_fkey" FOREIGN KEY ("consentById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    -- Bật email phải có lần đồng ý được ghi lại.
    CONSTRAINT "StudioNotifySetting_consent_check" CHECK (NOT "emailOn" OR ("consentAt" IS NOT NULL AND "consentVersion" IS NOT NULL))
);
CREATE INDEX "idx_studio_notify_setting_consent_by" ON "StudioNotifySetting" ("consentById") WHERE "consentById" IS NOT NULL;

-- ─── 4. Devlog cho người chơi ───────────────────────────────────────────────────────
CREATE TABLE "GameDevlog" (
    "id"           UUID NOT NULL DEFAULT gen_random_uuid(),
    "gameSlug"     VARCHAR(64) NOT NULL,
    "studioId"     UUID NOT NULL,
    "authorId"     UUID,
    "body"         VARCHAR(500) NOT NULL,
    "status"       VARCHAR(9) NOT NULL DEFAULT 'PENDING',
    "reviewNote"   VARCHAR(300),
    "reviewedById" UUID,
    "reviewedAt"   TIMESTAMPTZ,
    "publishedAt"  TIMESTAMPTZ,
    "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT "GameDevlog_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GameDevlog_game_fkey" FOREIGN KEY ("gameSlug") REFERENCES "CatalogGame"("slug") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameDevlog_studio_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GameDevlog_author_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameDevlog_reviewer_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameDevlog_status_check" CHECK ("status" IN ('PENDING', 'PUBLISHED', 'REJECTED', 'HIDDEN')),
    CONSTRAINT "GameDevlog_body_check" CHECK (
        char_length(btrim("body")) BETWEEN 10 AND 500
        -- Văn bản thuần, không link: máy chủ đã chặn, DB chốt lần nữa.
        AND "body" !~* '(https?:|www\.)'
    ),
    CONSTRAINT "GameDevlog_published_check" CHECK ("status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL),
    CONSTRAINT "GameDevlog_rejected_check" CHECK ("status" <> 'REJECTED' OR char_length(btrim(coalesce("reviewNote", ''))) >= 3)
);
CREATE INDEX "idx_game_devlog_live" ON "GameDevlog" ("gameSlug", "publishedAt" DESC) WHERE "status" = 'PUBLISHED';
CREATE INDEX "idx_game_devlog_queue" ON "GameDevlog" ("createdAt") WHERE "status" = 'PENDING';
CREATE INDEX "idx_game_devlog_game" ON "GameDevlog" ("gameSlug", "createdAt" DESC);
CREATE INDEX "idx_game_devlog_studio" ON "GameDevlog" ("studioId");
CREATE INDEX "idx_game_devlog_author" ON "GameDevlog" ("authorId") WHERE "authorId" IS NOT NULL;
CREATE INDEX "idx_game_devlog_reviewer" ON "GameDevlog" ("reviewedById") WHERE "reviewedById" IS NOT NULL;
-- Một ghi chú chờ duyệt cho mỗi game.
CREATE UNIQUE INDEX "uq_game_devlog_pending" ON "GameDevlog" ("gameSlug") WHERE "status" = 'PENDING';

-- Chỉ studio đang giữ game mới viết devlog cho game đó.
CREATE OR REPLACE FUNCTION app_private.game_devlog_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public."CatalogGame" g WHERE g."slug" = NEW."gameSlug" AND g."studioId" = NEW."studioId"
    ) THEN
        RAISE EXCEPTION 'devlog: the game does not belong to this studio' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "GameDevlog_guard" ON public."GameDevlog";
CREATE TRIGGER "GameDevlog_guard"
    BEFORE INSERT OR UPDATE OF "gameSlug", "studioId" ON public."GameDevlog"
    FOR EACH ROW EXECUTE FUNCTION app_private.game_devlog_guard();

-- ─── 5. Tạo tin cho mọi thành viên của studio ───────────────────────────────────────
CREATE OR REPLACE FUNCTION app_private.studio_notice_add(
    p_studio UUID, p_kind TEXT, p_status TEXT, p_submission UUID, p_slug TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF p_studio IS NULL THEN
        RETURN;
    END IF;
    IF p_kind = 'MESSAGE' THEN
        -- Đã có tin nhắn chưa đọc của bài này: chỉ đưa nó lên đầu, không báo thêm lần nữa.
        INSERT INTO public."StudioNotice" ("studioId", "userId", "kind", "submissionId")
        SELECT m."studioId", m."userId", 'MESSAGE', p_submission
          FROM public."StudioMember" m
         WHERE m."studioId" = p_studio
        ON CONFLICT ("userId", "submissionId") WHERE "kind" = 'MESSAGE' AND "readAt" IS NULL
        DO UPDATE SET "createdAt" = now();
    ELSE
        INSERT INTO public."StudioNotice" ("studioId", "userId", "kind", "status", "submissionId", "gameSlug")
        SELECT m."studioId", m."userId", p_kind, p_status, p_submission, p_slug
          FROM public."StudioMember" m
         WHERE m."studioId" = p_studio;
    END IF;
    DELETE FROM public."StudioNotice" WHERE "studioId" = p_studio AND "createdAt" < now() - interval '180 days';
END;
$$;

-- Bài nộp đổi trạng thái do người kiểm tra. SUBMITTED (studio gửi lại) và WITHDRAWN (studio rút)
-- do chính studio làm, không cần báo.
CREATE OR REPLACE FUNCTION app_private.studio_notice_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM app_private.studio_notice_add(NEW."studioId", 'SUBMISSION', NEW."status", NEW."id", NEW."gameSlug");
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS "GameSubmission_notice" ON public."GameSubmission";
CREATE TRIGGER "GameSubmission_notice"
    AFTER UPDATE OF "status" ON public."GameSubmission"
    FOR EACH ROW
    WHEN (OLD."status" IS DISTINCT FROM NEW."status" AND NEW."status" IN ('IN_QA', 'CHANGES', 'REJECTED', 'APPROVED'))
    EXECUTE FUNCTION app_private.studio_notice_submission();

-- Tin mới của người kiểm tra. Kết luận (VERDICT) đã có tin đổi trạng thái đi kèm.
CREATE OR REPLACE FUNCTION app_private.studio_notice_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM app_private.studio_notice_add(
        (SELECT s."studioId" FROM public."GameSubmission" s WHERE s."id" = NEW."submissionId"),
        'MESSAGE', NULL, NEW."submissionId", NULL);
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS "SubmissionMessage_notice" ON public."SubmissionMessage";
CREATE TRIGGER "SubmissionMessage_notice"
    AFTER INSERT ON public."SubmissionMessage"
    FOR EACH ROW
    WHEN (NEW."side" = 'TEAM' AND NEW."kind" = 'NOTE')
    EXECUTE FUNCTION app_private.studio_notice_message();

-- Phiếu tiến sĩ: cần sửa, hoặc đã xác nhận. Studio là studio đang giữ game.
CREATE OR REPLACE FUNCTION app_private.studio_notice_expert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM app_private.studio_notice_add(
        (SELECT g."studioId" FROM public."CatalogGame" g WHERE g."slug" = NEW."gameSlug"),
        'EXPERT', NEW."status", NULL, NEW."gameSlug");
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS "ExpertVerification_notice" ON public."ExpertVerification";
CREATE TRIGGER "ExpertVerification_notice"
    AFTER UPDATE OF "status" ON public."ExpertVerification"
    FOR EACH ROW
    WHEN (OLD."status" IS DISTINCT FROM NEW."status" AND NEW."status" IN ('CHANGES', 'VERIFIED'))
    EXECUTE FUNCTION app_private.studio_notice_expert();

-- Devlog được duyệt, bị từ chối hoặc bị ẩn.
CREATE OR REPLACE FUNCTION app_private.studio_notice_devlog()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM app_private.studio_notice_add(NEW."studioId", 'DEVLOG', NEW."status", NULL, NEW."gameSlug");
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS "GameDevlog_notice" ON public."GameDevlog";
CREATE TRIGGER "GameDevlog_notice"
    AFTER UPDATE OF "status" ON public."GameDevlog"
    FOR EACH ROW
    WHEN (OLD."status" IS DISTINCT FROM NEW."status" AND NEW."status" IN ('PUBLISHED', 'REJECTED', 'HIDDEN'))
    EXECUTE FUNCTION app_private.studio_notice_devlog();

-- ─── 6. Quyền ───────────────────────────────────────────────────────────────────────
ALTER TABLE "StudioNotice"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudioNotifySetting" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameDevlog"          ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON FUNCTION app_private.game_devlog_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.studio_notice_add(UUID, TEXT, TEXT, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.studio_notice_submission() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.studio_notice_message() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.studio_notice_expert() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.studio_notice_devlog() FROM PUBLIC;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "StudioNotice", "StudioNotifySetting", "GameDevlog" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.studio_notice_add(UUID, TEXT, TEXT, UUID, TEXT) FROM anon, authenticated';
    END IF;
END $$;
