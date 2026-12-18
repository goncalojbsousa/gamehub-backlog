-- Góp ý: người chơi gửi một lời góp ý cho đội Game9K từ trang /feedback, không cần đăng nhập (P3).
--
-- Chỉ một chiều, tới đội Game9K: không ai khác đọc được, không có trả lời riêng, nên đây không phải
-- chat hay tin nhắn (trang phụ huynh: "Game9K không có chat"). Không hỏi email hay số điện thoại.
--
-- "senderKey": SHA-256 do máy chủ tính từ IP + ngày + bí mật, đổi mỗi ngày, không lưu IP. Chỉ để
-- giới hạn: tối đa 5 góp ý một giờ cho mỗi người gửi. "createdAt" và "status" do database đặt khi
-- thêm, client không đặt được. Sau đó chỉ admin đổi "status" (NEW → READ → DONE); nội dung không đổi.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không cấp quyền cho anon, authenticated.

CREATE TABLE "Feedback" (
    "id"        BIGSERIAL    NOT NULL,
    "kind"      VARCHAR(16)  NOT NULL,
    "message"   TEXT         NOT NULL,
    "page"      VARCHAR(200),
    "lang"      VARCHAR(5),
    "device"    VARCHAR(8),
    "userId"    UUID,
    "senderKey" CHAR(64)     NOT NULL,
    "status"    VARCHAR(8)   NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Feedback_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Feedback_kind_check" CHECK ("kind" IN ('LIKE', 'PROBLEM', 'IDEA')),
    CONSTRAINT "Feedback_message_check" CHECK (char_length(btrim("message")) BETWEEN 10 AND 1000),
    CONSTRAINT "Feedback_page_check" CHECK ("page" IS NULL OR "page" ~ '^/[A-Za-z0-9/_.~%-]*$'),
    CONSTRAINT "Feedback_lang_check" CHECK ("lang" IS NULL OR "lang" ~ '^[a-z]{2}$'),
    CONSTRAINT "Feedback_device_check" CHECK ("device" IS NULL OR "device" IN ('phone', 'tablet', 'desktop')),
    CONSTRAINT "Feedback_senderKey_check" CHECK ("senderKey" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "Feedback_status_check" CHECK ("status" IN ('NEW', 'READ', 'DONE'))
);
CREATE INDEX "idx_feedback_created" ON "Feedback" ("createdAt" DESC);
CREATE INDEX "idx_feedback_sender" ON "Feedback" ("senderKey", "createdAt");

-- Thêm: đồng hồ và trạng thái của database, tối đa 5 góp ý một giờ mỗi người gửi.
-- Sửa: chỉ "status" và "userId" (tài khoản bị xoá) được đổi.
CREATE FUNCTION app_private.feedback_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF (NEW."id", NEW."kind", NEW."message", NEW."page", NEW."lang", NEW."device", NEW."senderKey", NEW."createdAt")
           IS DISTINCT FROM (OLD."id", OLD."kind", OLD."message", OLD."page", OLD."lang", OLD."device", OLD."senderKey", OLD."createdAt")
           OR (NEW."userId" IS DISTINCT FROM OLD."userId" AND NEW."userId" IS NOT NULL) THEN
            RAISE EXCEPTION 'feedback.frozen' USING ERRCODE = 'P0001';
        END IF;
        RETURN NEW;
    END IF;
    NEW."createdAt" := now();
    NEW."status" := 'NEW';
    NEW."message" := btrim(NEW."message");
    PERFORM pg_advisory_xact_lock(hashtext('feedback:' || NEW."senderKey"));
    IF (SELECT count(*) FROM public."Feedback" f
        WHERE f."senderKey" = NEW."senderKey" AND f."createdAt" > now() - interval '1 hour') >= 5 THEN
        RAISE EXCEPTION 'feedback.rate' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "feedback_guard" BEFORE INSERT OR UPDATE ON "Feedback" FOR EACH ROW EXECUTE FUNCTION app_private.feedback_guard();

ALTER TABLE "Feedback" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.feedback_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "Feedback" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "Feedback_id_seq" FROM anon, authenticated';
    END IF;
END $$;
