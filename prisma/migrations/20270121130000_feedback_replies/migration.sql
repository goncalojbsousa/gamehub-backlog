-- Góp ý có trả lời và Bảng tin thay đổi (chủ dự án 21/12/2026): người gửi đã đăng nhập theo dõi được
-- góp ý của mình, đọc trả lời của đội Game9K và xem Game9K đã sửa, nâng cấp gì.
--
-- Vẫn không phải chat: chỉ đội Game9K trả lời, một chiều, mỗi góp ý một lời trả lời; người chơi không
-- nhắn lại trong luồng đó, không ai khác đọc được góp ý hay trả lời (A7). Trả lời ký tên "Đội Game9K",
-- không bao giờ hiện tên hay email của admin. Khách chưa đăng nhập vẫn gửi được như cũ nhưng không có
-- lịch sử, vì không có cách nhận ra họ lần sau.
--
-- "Feedback" thêm:
--   "reply", "repliedAt"  lời trả lời của đội Game9K; database đặt giờ khi lời trả lời đổi.
--   "updateId"            tin trên Bảng tin thay đổi mà góp ý này dẫn tới ("góp ý của bạn đã được làm").
--   "changedAt"           lần cuối có điều người gửi cần biết: có trả lời, chuyển sang "Sẽ làm" hay
--                         "Đã làm", hoặc được gắn vào một tin. Database đặt, admin không tự đặt được.
--   "seenAt"              lần cuối người gửi mở "Góp ý của tôi". Có tin mới khi changedAt > seenAt.
-- Trạng thái thêm PLANNED ("Sẽ làm"): NEW (đã nhận) → READ (đang xem) → PLANNED → DONE (đã làm).
--
-- "SiteUpdate": tin trên trang công khai /feedback/updates ("Đã sửa", "Mới", "Tốt hơn"). Không lưu tên
-- người viết ra trang; "authorId" chỉ để biết ai đăng, xoá tài khoản thì về NULL.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không cấp quyền cho anon, authenticated.

CREATE TABLE "SiteUpdate" (
    "id"        BIGSERIAL    NOT NULL,
    "kind"      VARCHAR(8)   NOT NULL,
    "title"     VARCHAR(120) NOT NULL,
    "body"      TEXT         NOT NULL,
    "authorId"  UUID,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "SiteUpdate_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SiteUpdate_author_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SiteUpdate_kind_check" CHECK ("kind" IN ('FIX', 'NEW', 'BETTER')),
    CONSTRAINT "SiteUpdate_title_check" CHECK (char_length(btrim("title")) BETWEEN 4 AND 120),
    CONSTRAINT "SiteUpdate_body_check" CHECK (char_length(btrim("body")) BETWEEN 10 AND 2000)
);
CREATE INDEX "idx_site_update_created" ON "SiteUpdate" ("createdAt" DESC);
CREATE INDEX "idx_site_update_author" ON "SiteUpdate" ("authorId") WHERE "authorId" IS NOT NULL;

-- Giờ đăng do database đặt và không đổi; tiêu đề, nội dung được cắt khoảng trắng.
CREATE FUNCTION app_private.site_update_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
    ELSIF NEW."createdAt" IS DISTINCT FROM OLD."createdAt" OR NEW."id" IS DISTINCT FROM OLD."id" THEN
        RAISE EXCEPTION 'site_update.frozen' USING ERRCODE = 'P0001';
    END IF;
    NEW."title" := btrim(NEW."title");
    NEW."body" := btrim(NEW."body");
    RETURN NEW;
END $$;
CREATE TRIGGER "site_update_guard" BEFORE INSERT OR UPDATE ON "SiteUpdate" FOR EACH ROW EXECUTE FUNCTION app_private.site_update_guard();

ALTER TABLE "Feedback"
    ADD COLUMN "reply"     TEXT,
    ADD COLUMN "repliedAt" TIMESTAMPTZ,
    ADD COLUMN "updateId"  BIGINT,
    ADD COLUMN "changedAt" TIMESTAMPTZ,
    ADD COLUMN "seenAt"    TIMESTAMPTZ,
    ADD CONSTRAINT "Feedback_update_fkey" FOREIGN KEY ("updateId") REFERENCES "SiteUpdate"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    ADD CONSTRAINT "Feedback_reply_check" CHECK ("reply" IS NULL OR char_length(btrim("reply")) BETWEEN 2 AND 1000),
    DROP CONSTRAINT "Feedback_status_check",
    ADD CONSTRAINT "Feedback_status_check" CHECK ("status" IN ('NEW', 'READ', 'PLANNED', 'DONE'));
CREATE INDEX "idx_feedback_update" ON "Feedback" ("updateId") WHERE "updateId" IS NOT NULL;

-- Thêm: như trước (giờ, trạng thái, 5 góp ý một giờ), và phần trả lời luôn trống.
-- Sửa: nội dung người gửi không đổi; "userId" chỉ về NULL; database đặt "repliedAt", "changedAt", "seenAt".
CREATE OR REPLACE FUNCTION app_private.feedback_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF (NEW."id", NEW."kind", NEW."message", NEW."page", NEW."lang", NEW."device", NEW."senderKey", NEW."createdAt")
           IS DISTINCT FROM (OLD."id", OLD."kind", OLD."message", OLD."page", OLD."lang", OLD."device", OLD."senderKey", OLD."createdAt")
           OR (NEW."userId" IS DISTINCT FROM OLD."userId" AND NEW."userId" IS NOT NULL) THEN
            RAISE EXCEPTION 'feedback.frozen' USING ERRCODE = 'P0001';
        END IF;
        NEW."reply" := NULLIF(btrim(NEW."reply"), '');
        NEW."repliedAt" := OLD."repliedAt";
        NEW."changedAt" := OLD."changedAt";
        IF NEW."reply" IS DISTINCT FROM OLD."reply" THEN
            NEW."repliedAt" := CASE WHEN NEW."reply" IS NULL THEN NULL ELSE now() END;
            IF NEW."reply" IS NOT NULL THEN NEW."changedAt" := now(); END IF;
        END IF;
        IF NEW."status" IS DISTINCT FROM OLD."status" AND NEW."status" IN ('PLANNED', 'DONE') THEN
            NEW."changedAt" := now();
        END IF;
        IF NEW."updateId" IS DISTINCT FROM OLD."updateId" AND NEW."updateId" IS NOT NULL THEN
            NEW."changedAt" := now();
        END IF;
        IF NEW."seenAt" IS DISTINCT FROM OLD."seenAt" THEN
            NEW."seenAt" := now();
        END IF;
        RETURN NEW;
    END IF;
    NEW."createdAt" := now();
    NEW."status" := 'NEW';
    NEW."message" := btrim(NEW."message");
    NEW."reply" := NULL;
    NEW."repliedAt" := NULL;
    NEW."updateId" := NULL;
    NEW."changedAt" := NULL;
    NEW."seenAt" := NULL;
    PERFORM pg_advisory_xact_lock(hashtext('feedback:' || NEW."senderKey"));
    IF (SELECT count(*) FROM public."Feedback" f
        WHERE f."senderKey" = NEW."senderKey" AND f."createdAt" > now() - interval '1 hour') >= 5 THEN
        RAISE EXCEPTION 'feedback.rate' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;

ALTER TABLE "SiteUpdate" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.site_update_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.feedback_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "SiteUpdate" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "SiteUpdate_id_seq" FROM anon, authenticated';
    END IF;
END $$;
