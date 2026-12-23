-- Khu "Chia sẻ & SEO" của trang quản trị, giai đoạn 2 (docs/nghiep-vu/96-chia-se-va-seo.md, chủ dự án duyệt 23/12/2026):
-- số liệu Google Search Console của từng bài /news/* theo ngày.
--
-- /api/cron/nightly gọi searchanalytics.query mỗi đêm rồi ghi vào đây (src/lib/admin/share-seo/gsc-store.ts).
--
-- "day"      ngày theo giờ Thái Bình Dương, đúng như Google trả về.
-- "url"      đường dẫn của bài kèm ngôn ngữ: /news/leaf-cell-guide, /en/news/leaf-cell-guide.
-- "query"    từ khoá. Chuỗi rỗng là dòng TỔNG của địa chỉ trong ngày: Google giấu từ khoá hiếm, nên cộng các
--            từ khoá lại luôn nhỏ hơn tổng thật. Không bao giờ cộng dòng tổng với dòng từ khoá.
-- "position" vị trí trung bình (1 là đầu trang). Gộp nhiều dòng thì phải lấy trung bình theo "impressions".
--
-- Khoá chính (day, url, query): chạy lại job thì ghi đè, không nhân đôi.
-- Số gộp do Google trả về, không có người chơi nào trong bảng này.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không policy, không cấp quyền cho anon, authenticated.

CREATE TABLE "SearchConsoleDay" (
    "day"         DATE             NOT NULL,
    "url"         VARCHAR(200)     NOT NULL,
    "query"       VARCHAR(200)     NOT NULL DEFAULT '',
    "slug"        VARCHAR(120)     NOT NULL,
    "lang"        VARCHAR(5)       NOT NULL,
    "impressions" INTEGER          NOT NULL,
    "clicks"      INTEGER          NOT NULL,
    "ctr"         DOUBLE PRECISION NOT NULL,
    "position"    DOUBLE PRECISION NOT NULL,
    "fetchedAt"   TIMESTAMPTZ      NOT NULL DEFAULT now(),
    CONSTRAINT "SearchConsoleDay_pkey" PRIMARY KEY ("day", "url", "query"),
    CONSTRAINT "SearchConsoleDay_url_check" CHECK ("url" ~ '^(/[a-z]{2})?/news/[a-z0-9-]+$'),
    CONSTRAINT "SearchConsoleDay_slug_check" CHECK ("slug" ~ '^[a-z0-9-]+$'),
    CONSTRAINT "SearchConsoleDay_lang_check" CHECK ("lang" ~ '^[a-z]{2}$'),
    CONSTRAINT "SearchConsoleDay_counts_check" CHECK ("impressions" >= 0 AND "clicks" >= 0),
    CONSTRAINT "SearchConsoleDay_rates_check" CHECK ("ctr" >= 0 AND "position" >= 0)
);
-- Khoá chính đã phục vụ lọc theo ngày; chỉ mục này cho một bài qua nhiều ngày.
CREATE INDEX "idx_search_console_day_slug" ON "SearchConsoleDay" ("slug", "day");

ALTER TABLE "SearchConsoleDay" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "SearchConsoleDay" FROM anon, authenticated';
    END IF;
END $$;
