-- Video hướng dẫn YouTube do người chơi gửi (docs/nghiep-vu/159-video-huong-dan.md), chủ dự án 30/12/2026.
--
-- "GuideVideo"        một link YouTube một tài khoản gửi cho một game. Chỉ lưu mã video (11 ký tự) và loại nội
--                     dung chọn sẵn ("topic"), không có chữ tự do. Chỉ tài khoản chắc chắn từ 18 tuổi gửi được.
--                     PENDING chờ duyệt → APPROVED hiện trên trang game (tối đa 3 mỗi game), REJECTED không đăng;
--                     WITHDRAWN người gửi đã gỡ (mã video bị xoá, dòng còn để tính giới hạn ngày).
-- "GuideVideoReport"  một báo cáo. Một báo cáo là đủ để video tạm ẩn và quay lại PENDING.
--
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "GuideVideo" (
    "id"           BIGSERIAL    NOT NULL,
    "gameSlug"     VARCHAR(64)  NOT NULL,
    "userId"       UUID         NOT NULL,
    "videoId"      VARCHAR(11),
    "topic"        VARCHAR(8)   NOT NULL,
    "status"       VARCHAR(9)   NOT NULL DEFAULT 'PENDING',
    "reviewedAt"   TIMESTAMPTZ,
    "reviewedById" UUID,
    "createdAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GuideVideo_pkey" PRIMARY KEY ("id"),
    -- Xoá tài khoản thì xoá luôn video tài khoản đó đã gửi.
    CONSTRAINT "GuideVideo_user_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuideVideo_reviewer_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GuideVideo_slug_check" CHECK ("gameSlug" ~ '^[A-Za-z0-9_-]+$'),
    CONSTRAINT "GuideVideo_video_check" CHECK (CASE WHEN "status" = 'WITHDRAWN' THEN "videoId" IS NULL ELSE "videoId" IS NOT NULL AND "videoId" ~ '^[A-Za-z0-9_-]{11}$' END),
    CONSTRAINT "GuideVideo_topic_check" CHECK ("topic" IN ('BASICS', 'HARD', 'TIPS', 'FULL')),
    CONSTRAINT "GuideVideo_status_check" CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN')),
    -- Một video chỉ gửi được một lần cho một game (dòng đã gỡ có mã NULL nên không vướng).
    CONSTRAINT "GuideVideo_once_key" UNIQUE ("gameSlug", "videoId")
);
CREATE INDEX "idx_guide_video_game" ON "GuideVideo" ("gameSlug", "status", "reviewedAt");
CREATE INDEX "idx_guide_video_queue" ON "GuideVideo" ("status", "createdAt");
CREATE INDEX "idx_guide_video_user" ON "GuideVideo" ("userId", "createdAt");
CREATE INDEX "idx_guide_video_reviewer" ON "GuideVideo" ("reviewedById");

CREATE TABLE "GuideVideoReport" (
    "id"         BIGSERIAL    NOT NULL,
    "guideId"    BIGINT       NOT NULL,
    "reporterId" UUID         NOT NULL,
    "reason"     VARCHAR(8)   NOT NULL,
    "handledAt"  TIMESTAMPTZ,
    "createdAt"  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GuideVideoReport_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GuideVideoReport_guide_fkey" FOREIGN KEY ("guideId") REFERENCES "GuideVideo"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuideVideoReport_reporter_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuideVideoReport_reason_check" CHECK ("reason" IN ('WRONG', 'BAD', 'BROKEN', 'OTHER')),
    CONSTRAINT "GuideVideoReport_once_key" UNIQUE ("guideId", "reporterId")
);
CREATE INDEX "idx_guide_video_report_reporter" ON "GuideVideoReport" ("reporterId", "createdAt");

CREATE FUNCTION app_private.guide_video_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_today date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_birth_year int;
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
        NEW."status" := 'PENDING';
        NEW."reviewedAt" := NULL;
        NEW."reviewedById" := NULL;
        -- Chắc chắn từ 18 tuổi, cùng cách tính với isMinor (src/lib/player/age.ts).
        SELECT u."birthYear" INTO v_birth_year FROM public."User" u WHERE u."id" = NEW."userId";
        IF v_birth_year IS NULL OR extract(year FROM v_today)::int - v_birth_year <= 18 THEN
            RAISE EXCEPTION 'guide_video.age' USING ERRCODE = 'P0001';
        END IF;
        -- 3 link một ngày (giờ Việt Nam), tính cả link đã gỡ hay không được đăng.
        PERFORM pg_advisory_xact_lock(hashtext('guide-video:' || NEW."userId"::text));
        IF (SELECT count(*) FROM public."GuideVideo" g
             WHERE g."userId" = NEW."userId" AND g."createdAt" >= (v_today::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')) >= 3 THEN
            RAISE EXCEPTION 'guide_video.rate' USING ERRCODE = 'P0001';
        END IF;
        RETURN NEW;
    END IF;

    IF NEW."status" = 'WITHDRAWN' THEN
        NEW."videoId" := NULL;
    ELSIF OLD."status" = 'WITHDRAWN' OR NEW."videoId" IS DISTINCT FROM OLD."videoId" THEN
        RAISE EXCEPTION 'guide_video.frozen' USING ERRCODE = 'P0001';
    END IF;
    IF (NEW."id", NEW."gameSlug", NEW."userId", NEW."topic", NEW."createdAt")
       IS DISTINCT FROM (OLD."id", OLD."gameSlug", OLD."userId", OLD."topic", OLD."createdAt") THEN
        RAISE EXCEPTION 'guide_video.frozen' USING ERRCODE = 'P0001';
    END IF;
    -- Mỗi game hiện tối đa 3 video.
    IF NEW."status" = 'APPROVED' AND OLD."status" <> 'APPROVED' THEN
        PERFORM pg_advisory_xact_lock(hashtext('guide-video-game:' || NEW."gameSlug"));
        IF (SELECT count(*) FROM public."GuideVideo" g WHERE g."gameSlug" = NEW."gameSlug" AND g."status" = 'APPROVED' AND g."id" <> NEW."id") >= 3 THEN
            RAISE EXCEPTION 'guide_video.full' USING ERRCODE = 'P0001';
        END IF;
    END IF;
    NEW."reviewedAt" := CASE
        WHEN NEW."status" = OLD."status" THEN OLD."reviewedAt"
        WHEN NEW."status" IN ('APPROVED', 'REJECTED') THEN now()
        ELSE NULL END;
    -- Admin đã quyết, hoặc người gửi đã gỡ: các báo cáo đang mở coi như xử lý xong.
    IF NEW."status" <> OLD."status" AND NEW."status" <> 'PENDING' THEN
        UPDATE public."GuideVideoReport" SET "handledAt" = now() WHERE "guideId" = NEW."id" AND "handledAt" IS NULL;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "guide_video_guard" BEFORE INSERT OR UPDATE ON "GuideVideo" FOR EACH ROW EXECUTE FUNCTION app_private.guide_video_guard();

-- Báo cáo: chỉ video đang hiện, không phải của mình; 10 báo cáo một ngày.
CREATE FUNCTION app_private.guide_video_report_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."createdAt" := now();
    NEW."handledAt" := NULL;
    PERFORM 1 FROM public."GuideVideo" g
      WHERE g."id" = NEW."guideId" AND g."status" = 'APPROVED' AND g."userId" <> NEW."reporterId" FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'guide_video_report.unknown' USING ERRCODE = 'P0001';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('guide-video-report:' || NEW."reporterId"::text));
    IF (SELECT count(*) FROM public."GuideVideoReport" r
         WHERE r."reporterId" = NEW."reporterId"
           AND r."createdAt" >= ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')) >= 10 THEN
        RAISE EXCEPTION 'guide_video_report.rate' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "guide_video_report_guard" BEFORE INSERT ON "GuideVideoReport" FOR EACH ROW EXECUTE FUNCTION app_private.guide_video_report_guard();

-- Có người báo: tạm ẩn ngay, quay lại hàng chờ duyệt.
CREATE FUNCTION app_private.guide_video_report_hide() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    UPDATE public."GuideVideo" SET "status" = 'PENDING' WHERE "id" = NEW."guideId" AND "status" = 'APPROVED';
    RETURN NULL;
END $$;
CREATE TRIGGER "guide_video_report_hide" AFTER INSERT ON "GuideVideoReport" FOR EACH ROW EXECUTE FUNCTION app_private.guide_video_report_hide();

ALTER TABLE "GuideVideo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GuideVideoReport" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.guide_video_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.guide_video_report_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.guide_video_report_hide() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GuideVideo", "GuideVideoReport" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "GuideVideo_id_seq", "GuideVideoReport_id_seq" FROM anon, authenticated';
    END IF;
END $$;
