-- Nhà tài trợ đứng tên sự kiện theo mùa (docs/nghiep-vu/36-nha-tai-tro-su-kien.md).
--
-- Nhà tài trợ chỉ đứng tên: một khối nhỏ "Đồng hành cùng sự kiện" ở trang sự kiện. Không giải thưởng,
-- không mất phí, không cá cược; không nhận dữ liệu người chơi; không đổi luật hay bảng xếp hạng.
--
-- Bảng này không có cột nào về người chơi. Logo là ảnh nhỏ (PNG, WebP, JPEG; tối đa 64 KB) lưu ngay
-- trong bảng và phục vụ từ Game9K, hoặc một tệp trong public/sponsors/ của repo; không có liên kết ảnh
-- ra ngoài. Liên kết của nhà tài trợ chỉ https.
--
-- Ngành loại trừ (cờ bạc, cá cược, rượu bia, thuốc lá, tiền mã hoá/NFT, vay tiêu dùng, nội dung người
-- lớn, vũ khí) không có trong danh sách "industry" được phép, nên không lưu được.
--
-- Duyệt: chỉ admin, qua máy chủ. Lên APPROVED phải có "checkedExclusions" (admin đã kiểm danh sách
-- loại trừ); database đặt "approvedAt". Sửa tên, dòng cảm ơn, liên kết, logo hay ngành của một nhà tài
-- trợ đã duyệt thì về lại PENDING. Tối đa 3 nhà tài trợ đã duyệt cho một sự kiện.
-- RLS bật, không cấp quyền cho anon, authenticated: đọc và ghi chỉ qua máy chủ.

CREATE TABLE "EventSponsor" (
    "id"                UUID         NOT NULL DEFAULT gen_random_uuid(),
    "eventSlug"         VARCHAR(60)  NOT NULL,
    "name"              VARCHAR(60)  NOT NULL,
    "thanks"            VARCHAR(120) NOT NULL DEFAULT '',
    "url"               VARCHAR(300),
    "industry"          VARCHAR(20)  NOT NULL,
    "logoPath"          VARCHAR(120),
    "logoData"          BYTEA,
    "logoType"          VARCHAR(12),
    "status"            VARCHAR(10)  NOT NULL DEFAULT 'PENDING',
    "checkedExclusions" BOOLEAN      NOT NULL DEFAULT false,
    "reviewNote"        VARCHAR(300),
    "sortOrder"         SMALLINT     NOT NULL DEFAULT 0,
    "approvedAt"        TIMESTAMPTZ,
    "approvedBy"        UUID,
    "createdAt"         TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"         TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "EventSponsor_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "EventSponsor_approvedBy_fkey" FOREIGN KEY ("approvedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "EventSponsor_eventSlug_check" CHECK ("eventSlug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT "EventSponsor_name_check" CHECK (char_length(btrim("name")) BETWEEN 2 AND 60 AND "name" !~ '[<>]'),
    CONSTRAINT "EventSponsor_thanks_check" CHECK (char_length("thanks") <= 120 AND "thanks" !~ '[<>]'),
    CONSTRAINT "EventSponsor_url_check" CHECK ("url" IS NULL OR "url" ~ '^https://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(/[^\s<>"]*)?$'),
    CONSTRAINT "EventSponsor_industry_check" CHECK ("industry" IN (
        'GAME_TECH', 'EDUCATION', 'BOOKS_TOYS', 'FOOD', 'RETAIL', 'TELECOM', 'TRAVEL_CULTURE', 'SPORTS_HEALTH', 'NONPROFIT', 'LOCAL_BUSINESS', 'OTHER'
    )),
    CONSTRAINT "EventSponsor_logoPath_check" CHECK ("logoPath" IS NULL OR "logoPath" ~ '^/sponsors/[a-z0-9]+(-[a-z0-9]+)*\.(png|webp|jpg)$'),
    CONSTRAINT "EventSponsor_logo_check" CHECK (
        ("logoData" IS NULL AND "logoType" IS NULL)
        OR ("logoData" IS NOT NULL AND "logoPath" IS NULL AND "logoType" IN ('image/png', 'image/webp', 'image/jpeg') AND octet_length("logoData") BETWEEN 1 AND 65536)
    ),
    CONSTRAINT "EventSponsor_status_check" CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN')),
    CONSTRAINT "EventSponsor_approved_check" CHECK ("status" <> 'APPROVED' OR ("checkedExclusions" AND "approvedAt" IS NOT NULL)),
    CONSTRAINT "EventSponsor_sortOrder_check" CHECK ("sortOrder" BETWEEN 0 AND 99)
);
CREATE INDEX "idx_event_sponsor_event" ON "EventSponsor" ("eventSlug", "status", "sortOrder");

-- Database đặt giờ, cắt khoảng trắng, đưa về PENDING khi nội dung đổi, giới hạn 3 nhà tài trợ đã duyệt mỗi sự kiện.
CREATE FUNCTION app_private.event_sponsor_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW."name" := btrim(NEW."name");
    NEW."thanks" := btrim(NEW."thanks");
    NEW."updatedAt" := now();
    IF TG_OP = 'INSERT' THEN
        NEW."createdAt" := now();
        NEW."status" := 'PENDING';
        NEW."approvedAt" := NULL;
        NEW."approvedBy" := NULL;
        NEW."checkedExclusions" := false;
        RETURN NEW;
    END IF;
    IF NEW."createdAt" IS DISTINCT FROM OLD."createdAt" THEN
        RAISE EXCEPTION 'event_sponsor.frozen' USING ERRCODE = 'P0001';
    END IF;
    -- Nội dung người chơi thấy đổi: phải duyệt lại.
    IF (NEW."eventSlug", NEW."name", NEW."thanks", NEW."url", NEW."industry", NEW."logoPath", NEW."logoData", NEW."logoType")
       IS DISTINCT FROM (OLD."eventSlug", OLD."name", OLD."thanks", OLD."url", OLD."industry", OLD."logoPath", OLD."logoData", OLD."logoType") THEN
        NEW."status" := 'PENDING';
        NEW."checkedExclusions" := false;
    END IF;
    IF NEW."status" = 'APPROVED' AND OLD."status" <> 'APPROVED' THEN
        NEW."approvedAt" := now();
        PERFORM pg_advisory_xact_lock(hashtext('event_sponsor:' || NEW."eventSlug"));
        IF (SELECT count(*) FROM public."EventSponsor" s
            WHERE s."eventSlug" = NEW."eventSlug" AND s."status" = 'APPROVED' AND s."id" <> NEW."id") >= 3 THEN
            RAISE EXCEPTION 'event_sponsor.max' USING ERRCODE = 'P0001';
        END IF;
    ELSIF NEW."status" <> 'APPROVED' THEN
        NEW."approvedAt" := NULL;
        NEW."approvedBy" := NULL;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "event_sponsor_guard" BEFORE INSERT OR UPDATE ON "EventSponsor" FOR EACH ROW EXECUTE FUNCTION app_private.event_sponsor_guard();

ALTER TABLE "EventSponsor" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.event_sponsor_guard() FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "EventSponsor" FROM anon, authenticated';
    END IF;
END $$;
