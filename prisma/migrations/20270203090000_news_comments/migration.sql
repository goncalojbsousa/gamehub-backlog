-- Góp ý dưới "Bài Viết từ Chip" (docs/nghiep-vu/140-gop-y-bai-viet-chip.md), chủ dự án 25/12/2026.
--
-- "NewsComment"        một góp ý của một tài khoản dưới một bài /news/<newsSlug>. Hoặc câu có sẵn ("preset",
--                      kèm "topic" khi là MORE), hoặc chữ tự do ("body"), không bao giờ cả hai. Chữ tự do chỉ
--                      nhận từ tài khoản chắc chắn từ 18 tuổi. PENDING chờ duyệt → APPROVED hiện công khai,
--                      REJECTED không đăng; WITHDRAWN người gửi đã gỡ (chữ bị xoá, dòng còn để tính giới hạn
--                      ngày). "nickname": biệt danh admin đã duyệt cho hiện, NULL là "Một bạn chơi".
-- "NewsCommentReport"  một báo cáo. Đủ 3 báo cáo chưa xử lý thì góp ý quay lại PENDING (tạm ẩn).
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "NewsComment" (
    "id"           BIGSERIAL    NOT NULL,
    "newsSlug"     VARCHAR(80)  NOT NULL,
    "userId"       UUID         NOT NULL,
    "preset"       VARCHAR(8),
    "topic"        VARCHAR(16),
    "body"         VARCHAR(500),
    "lang"         VARCHAR(5),
    "status"       VARCHAR(9)   NOT NULL DEFAULT 'PENDING',
    "nickname"     VARCHAR(255),
    "reply"        VARCHAR(1000),
    "repliedAt"    TIMESTAMPTZ,
    "reviewedAt"   TIMESTAMPTZ,
    "reviewedById" UUID,
    "createdAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "NewsComment_pkey" PRIMARY KEY ("id"),
    -- Xoá tài khoản thì xoá luôn góp ý của tài khoản đó.
    CONSTRAINT "NewsComment_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "NewsComment_reviewer_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "NewsComment_slug_check" CHECK ("newsSlug" ~ '^[a-z0-9][a-z0-9-]*$'),
    CONSTRAINT "NewsComment_status_check" CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN')),
    CONSTRAINT "NewsComment_preset_check" CHECK ("preset" IS NULL OR "preset" IN ('EASY', 'LEARNED', 'TRIED', 'UNCLEAR', 'MORE')),
    CONSTRAINT "NewsComment_topic_check" CHECK (("topic" IS NOT NULL) = ("preset" IS NOT DISTINCT FROM 'MORE') AND ("topic" IS NULL OR "topic" ~ '^[a-z][a-z-]*$')),
    CONSTRAINT "NewsComment_body_check" CHECK ("body" IS NULL OR char_length(btrim("body")) BETWEEN 2 AND 500),
    CONSTRAINT "NewsComment_shape_check" CHECK (CASE WHEN "status" = 'WITHDRAWN' THEN "body" IS NULL ELSE ("preset" IS NULL) <> ("body" IS NULL) END),
    CONSTRAINT "NewsComment_nickname_check" CHECK ("nickname" IS NULL OR "status" = 'APPROVED'),
    CONSTRAINT "NewsComment_reply_check" CHECK ("reply" IS NULL OR char_length(btrim("reply")) BETWEEN 2 AND 1000),
    CONSTRAINT "NewsComment_lang_check" CHECK ("lang" IS NULL OR "lang" ~ '^[a-z]{2}$')
);
CREATE INDEX "idx_news_comment_article" ON "NewsComment" ("newsSlug", "status", "createdAt" DESC);
CREATE INDEX "idx_news_comment_queue" ON "NewsComment" ("status", "createdAt");
CREATE INDEX "idx_news_comment_user" ON "NewsComment" ("userId", "createdAt");
CREATE INDEX "idx_news_comment_reviewer" ON "NewsComment" ("reviewedById");

CREATE TABLE "NewsCommentReport" (
    "id"         BIGSERIAL    NOT NULL,
    "commentId"  BIGINT       NOT NULL,
    "reporterId" UUID         NOT NULL,
    "reason"     VARCHAR(8)   NOT NULL,
    "handledAt"  TIMESTAMPTZ,
    "createdAt"  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "NewsCommentReport_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "NewsCommentReport_comment_fkey" FOREIGN KEY ("commentId") REFERENCES "NewsComment"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "NewsCommentReport_reporter_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "NewsCommentReport_reason_check" CHECK ("reason" IN ('SPAM', 'MEAN', 'PRIVATE', 'OTHER')),
    CONSTRAINT "NewsCommentReport_once_key" UNIQUE ("commentId", "reporterId")
);
CREATE INDEX "idx_news_comment_report_reporter" ON "NewsCommentReport" ("reporterId", "createdAt");

CREATE FUNCTION app_private.news_comment_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_today date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_birth_year int;
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
        NEW."status" := 'PENDING';
        NEW."nickname" := NULL;
        NEW."reply" := NULL;
        NEW."repliedAt" := NULL;
        NEW."reviewedAt" := NULL;
        NEW."reviewedById" := NULL;
        NEW."body" := btrim(NEW."body");
        -- Chữ tự do: chắc chắn từ 18 tuổi, cùng cách tính với isMinor (src/lib/player/age.ts).
        IF NEW."body" IS NOT NULL THEN
            SELECT u."birthYear" INTO v_birth_year FROM public."User" u WHERE u."id" = NEW."userId";
            IF v_birth_year IS NULL OR extract(year FROM v_today)::int - v_birth_year <= 18 THEN
                RAISE EXCEPTION 'news_comment.age' USING ERRCODE = 'P0001';
            END IF;
        END IF;
        -- 3 góp ý một ngày (giờ Việt Nam), tính cả góp ý đã gỡ hay không được đăng.
        PERFORM pg_advisory_xact_lock(hashtext('news-comment:' || NEW."userId"::text));
        IF (SELECT count(*) FROM public."NewsComment" c
             WHERE c."userId" = NEW."userId" AND c."createdAt" >= (v_today::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')) >= 3 THEN
            RAISE EXCEPTION 'news_comment.rate' USING ERRCODE = 'P0001';
        END IF;
        RETURN NEW;
    END IF;

    IF NEW."status" = 'WITHDRAWN' THEN
        NEW."body" := NULL;
        NEW."nickname" := NULL;
        NEW."reply" := NULL;
    ELSIF OLD."status" = 'WITHDRAWN' OR NEW."body" IS DISTINCT FROM OLD."body" THEN
        RAISE EXCEPTION 'news_comment.frozen' USING ERRCODE = 'P0001';
    END IF;
    IF (NEW."id", NEW."newsSlug", NEW."userId", NEW."preset", NEW."topic", NEW."lang", NEW."createdAt")
       IS DISTINCT FROM (OLD."id", OLD."newsSlug", OLD."userId", OLD."preset", OLD."topic", OLD."lang", OLD."createdAt") THEN
        RAISE EXCEPTION 'news_comment.frozen' USING ERRCODE = 'P0001';
    END IF;
    IF NEW."status" <> 'APPROVED' THEN NEW."nickname" := NULL; END IF;
    NEW."reply" := NULLIF(btrim(NEW."reply"), '');
    IF NEW."reply" IS DISTINCT FROM OLD."reply" THEN
        NEW."repliedAt" := CASE WHEN NEW."reply" IS NULL THEN NULL ELSE now() END;
    ELSE
        NEW."repliedAt" := OLD."repliedAt";
    END IF;
    NEW."reviewedAt" := CASE
        WHEN NEW."status" = OLD."status" THEN OLD."reviewedAt"
        WHEN NEW."status" IN ('APPROVED', 'REJECTED') THEN now()
        ELSE NULL END;
    -- Admin đã quyết, hoặc người gửi đã gỡ: các báo cáo đang mở coi như xử lý xong.
    IF NEW."status" <> OLD."status" AND NEW."status" <> 'PENDING' THEN
        UPDATE public."NewsCommentReport" SET "handledAt" = now() WHERE "commentId" = NEW."id" AND "handledAt" IS NULL;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "news_comment_guard" BEFORE INSERT OR UPDATE ON "NewsComment" FOR EACH ROW EXECUTE FUNCTION app_private.news_comment_guard();

-- Báo cáo: chỉ góp ý đang hiện, không phải của mình; 10 báo cáo một ngày.
CREATE FUNCTION app_private.news_comment_report_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."createdAt" := now();
    NEW."handledAt" := NULL;
    PERFORM 1 FROM public."NewsComment" c
      WHERE c."id" = NEW."commentId" AND c."status" = 'APPROVED' AND c."userId" <> NEW."reporterId" FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'news_comment_report.unknown' USING ERRCODE = 'P0001';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('news-comment-report:' || NEW."reporterId"::text));
    IF (SELECT count(*) FROM public."NewsCommentReport" r
         WHERE r."reporterId" = NEW."reporterId"
           AND r."createdAt" >= ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')) >= 10 THEN
        RAISE EXCEPTION 'news_comment_report.rate' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "news_comment_report_guard" BEFORE INSERT ON "NewsCommentReport" FOR EACH ROW EXECUTE FUNCTION app_private.news_comment_report_guard();

-- Đủ 3 người báo: tạm ẩn, quay lại hàng chờ duyệt.
CREATE FUNCTION app_private.news_comment_report_hide() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF (SELECT count(*) FROM public."NewsCommentReport" r WHERE r."commentId" = NEW."commentId" AND r."handledAt" IS NULL) >= 3 THEN
        UPDATE public."NewsComment" SET "status" = 'PENDING' WHERE "id" = NEW."commentId" AND "status" = 'APPROVED';
    END IF;
    RETURN NULL;
END $$;
CREATE TRIGGER "news_comment_report_hide" AFTER INSERT ON "NewsCommentReport" FOR EACH ROW EXECUTE FUNCTION app_private.news_comment_report_hide();

ALTER TABLE "NewsComment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NewsCommentReport" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.news_comment_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.news_comment_report_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.news_comment_report_hide() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "NewsComment", "NewsCommentReport" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "NewsComment_id_seq", "NewsCommentReport_id_seq" FROM anon, authenticated';
    END IF;
END $$;
