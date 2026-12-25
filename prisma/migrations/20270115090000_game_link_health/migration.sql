-- Kiểm link game hằng đêm (docs/nghiep-vu/33-kiem-link-game.md).
--
-- /api/cron/nightly gửi một yêu cầu nhẹ (HEAD rồi GET) tới địa chỉ nhúng của vài trăm game mỗi đêm,
-- xếp loại từng kết quả OK | UNCLEAR | DEAD rồi gọi app_private.game_link_record() một lần cho cả lô.
-- Hàm này ghi kết quả, đếm lần chết liên tiếp, hạ khỏi kệ game chết ≥ 2 lần kiểm liên tiếp và trả lại
-- game sống lại, trong một giao dịch.
--
-- Không xoá gì: game bị hạ chỉ có "demotedAt"; các kệ, trang danh sách, tìm kiếm coi nó như HIDDEN.
-- An toàn khi phía mình hỏng mạng:
--   · quá nửa lô (≥ 20 game) chết cùng lúc: coi cả lô là chưa rõ, không đếm lần chết nào;
--   · số game sắp bị hạ trong một đêm vượt 2% kho: không hạ game nào, chỉ ghi vào nhật ký để admin xem.
-- UNCLEAR (403, 405, 429, 5xx…) không đếm là chết, cũng không xoá chuỗi chết đang có.
-- Đọc và ghi chỉ qua máy chủ: RLS bật, không cấp quyền cho anon, authenticated.

CREATE TABLE "GameLinkHealth" (
    "gameSlug"            VARCHAR(64)  NOT NULL,
    "url"                 VARCHAR(500) NOT NULL,
    "lastCheckedAt"       TIMESTAMPTZ,
    "lastResult"          VARCHAR(8)   NOT NULL DEFAULT 'NEW',
    "lastStatus"          SMALLINT,
    "lastError"           VARCHAR(40),
    "lastMs"              INTEGER,
    "lastOkAt"            TIMESTAMPTZ,
    "consecutiveFailures" SMALLINT     NOT NULL DEFAULT 0,
    "checks"              INTEGER      NOT NULL DEFAULT 0,
    "demotedAt"           TIMESTAMPTZ,
    "demotedReason"       VARCHAR(200),
    "restoredAt"          TIMESTAMPTZ,
    "restoredById"        UUID,
    "updatedAt"           TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GameLinkHealth_pkey" PRIMARY KEY ("gameSlug"),
    CONSTRAINT "GameLinkHealth_restoredBy_fkey" FOREIGN KEY ("restoredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GameLinkHealth_result_check" CHECK ("lastResult" IN ('NEW', 'OK', 'UNCLEAR', 'DEAD')),
    CONSTRAINT "GameLinkHealth_url_check" CHECK ("url" ~ '^https?://'),
    CONSTRAINT "GameLinkHealth_failures_check" CHECK ("consecutiveFailures" >= 0)
);
CREATE INDEX "idx_game_link_health_demoted" ON "GameLinkHealth" ("demotedAt") WHERE "demotedAt" IS NOT NULL;
CREATE INDEX "idx_game_link_health_restored_by" ON "GameLinkHealth" ("restoredById");

-- Một dòng mỗi đêm kiểm: admin thấy đêm nào bị chặn vì vượt ngưỡng.
CREATE TABLE "GameLinkCheckRun" (
    "id"        BIGSERIAL    NOT NULL,
    "ranAt"     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "catalogue" INTEGER      NOT NULL,
    "checked"   INTEGER      NOT NULL,
    "ok"        INTEGER      NOT NULL,
    "unclear"   INTEGER      NOT NULL,
    "dead"      INTEGER      NOT NULL,
    "demoted"   INTEGER      NOT NULL,
    "restored"  INTEGER      NOT NULL,
    "held"      INTEGER      NOT NULL DEFAULT 0,
    "note"      VARCHAR(40),
    CONSTRAINT "GameLinkCheckRun_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "idx_game_link_check_run_ran" ON "GameLinkCheckRun" ("ranAt" DESC);

-- p_results: [{ "slug", "url", "result": OK|UNCLEAR|DEAD, "status", "error", "ms" }, …]
-- p_catalogue: số game đang mở trong kho (để tính ngưỡng 2%).
CREATE FUNCTION app_private.game_link_record(p_results jsonb, p_catalogue integer, p_now timestamptz DEFAULT now())
RETURNS jsonb
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_checked  integer;
    v_ok       integer;
    v_unclear  integer;
    v_dead     integer;
    v_suspect  boolean;
    v_cap      integer := greatest(1, floor(greatest(p_catalogue, 0) * 0.02)::integer);
    v_due      integer;
    v_demoted  integer := 0;
    v_restored integer := 0;
    v_note     text;
BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('game_link_record'));

    CREATE TEMP TABLE IF NOT EXISTS pg_temp.link_batch (slug text PRIMARY KEY, url text, result text, status smallint, error text, ms integer) ON COMMIT DROP;
    TRUNCATE pg_temp.link_batch;
    INSERT INTO pg_temp.link_batch
    SELECT DISTINCT ON (r->>'slug')
           left(r->>'slug', 64),
           left(r->>'url', 500),
           CASE WHEN r->>'result' IN ('OK', 'UNCLEAR', 'DEAD') THEN r->>'result' ELSE 'UNCLEAR' END,
           CASE WHEN (r->>'status') ~ '^\d{3}$' THEN (r->>'status')::smallint END,
           left(nullif(r->>'error', ''), 40),
           CASE WHEN (r->>'ms') ~ '^\d{1,7}$' THEN (r->>'ms')::integer END
    FROM jsonb_array_elements(coalesce(p_results, '[]'::jsonb)) r
    WHERE coalesce(r->>'slug', '') <> '' AND coalesce(r->>'url', '') ~ '^https?://';

    SELECT count(*), count(*) FILTER (WHERE result = 'OK'), count(*) FILTER (WHERE result = 'UNCLEAR'), count(*) FILTER (WHERE result = 'DEAD')
    INTO v_checked, v_ok, v_unclear, v_dead FROM pg_temp.link_batch;

    -- Quá nửa lô chết cùng lúc: nhiều khả năng mạng phía mình hỏng, không đếm lần chết.
    v_suspect := v_checked >= 20 AND v_dead * 2 > v_checked;
    IF v_suspect THEN
        v_note := 'suspect_batch';
    END IF;

    INSERT INTO public."GameLinkHealth" AS h ("gameSlug", "url", "lastCheckedAt", "lastResult", "lastStatus", "lastError", "lastMs", "lastOkAt", "consecutiveFailures", "checks", "updatedAt")
    SELECT b.slug, b.url, p_now,
           CASE WHEN v_suspect AND b.result = 'DEAD' THEN 'UNCLEAR' ELSE b.result END,
           b.status, b.error, b.ms,
           CASE WHEN b.result = 'OK' THEN p_now END,
           CASE WHEN b.result = 'DEAD' AND NOT v_suspect THEN 1 ELSE 0 END,
           1, p_now
    FROM pg_temp.link_batch b
    ON CONFLICT ("gameSlug") DO UPDATE SET
        "url"                 = EXCLUDED."url",
        "lastCheckedAt"       = EXCLUDED."lastCheckedAt",
        "lastResult"          = EXCLUDED."lastResult",
        "lastStatus"          = EXCLUDED."lastStatus",
        "lastError"           = EXCLUDED."lastError",
        "lastMs"              = EXCLUDED."lastMs",
        "lastOkAt"            = coalesce(EXCLUDED."lastOkAt", h."lastOkAt"),
        "consecutiveFailures" = CASE EXCLUDED."lastResult"
                                    WHEN 'OK' THEN 0
                                    WHEN 'DEAD' THEN least(h."consecutiveFailures" + 1, 999)
                                    ELSE h."consecutiveFailures" END,
        "checks"              = h."checks" + 1,
        "updatedAt"           = p_now;

    -- Sống lại: trả về kệ ngay sau một lần kiểm OK.
    WITH back AS (
        UPDATE public."GameLinkHealth" h
        SET "demotedAt" = NULL, "demotedReason" = NULL, "restoredAt" = p_now, "restoredById" = NULL
        FROM pg_temp.link_batch b
        WHERE h."gameSlug" = b.slug AND b.result = 'OK' AND h."demotedAt" IS NOT NULL
        RETURNING 1)
    SELECT count(*) INTO v_restored FROM back;

    -- Chết ≥ 2 lần kiểm liên tiếp, lần cuối là đêm nay.
    SELECT count(*) INTO v_due
    FROM public."GameLinkHealth" h JOIN pg_temp.link_batch b ON b.slug = h."gameSlug"
    WHERE h."demotedAt" IS NULL AND h."lastResult" = 'DEAD' AND h."consecutiveFailures" >= 2;

    IF v_due > v_cap THEN
        -- Vượt ngưỡng: coi là lỗi phía mình. Không hạ, chỉ báo.
        v_note := 'over_cap';
    ELSIF v_due > 0 THEN
        WITH down AS (
            UPDATE public."GameLinkHealth" h
            SET "demotedAt" = p_now,
                "demotedReason" = left(coalesce(CASE WHEN h."lastStatus" IS NOT NULL THEN 'HTTP ' || h."lastStatus" END, h."lastError", 'dead')
                                        || ' × ' || h."consecutiveFailures", 200)
            FROM pg_temp.link_batch b
            WHERE b.slug = h."gameSlug" AND h."demotedAt" IS NULL AND h."lastResult" = 'DEAD' AND h."consecutiveFailures" >= 2
            RETURNING 1)
        SELECT count(*) INTO v_demoted FROM down;
    END IF;

    INSERT INTO public."GameLinkCheckRun" ("ranAt", "catalogue", "checked", "ok", "unclear", "dead", "demoted", "restored", "held", "note")
    VALUES (p_now, greatest(p_catalogue, 0), v_checked, v_ok, v_unclear, v_dead, v_demoted, v_restored,
            CASE WHEN v_note = 'over_cap' THEN v_due ELSE 0 END, v_note);

    RETURN jsonb_build_object('checked', v_checked, 'ok', v_ok, 'unclear', v_unclear, 'dead', v_dead,
                              'demoted', v_demoted, 'restored', v_restored, 'cap', v_cap,
                              'held', CASE WHEN v_note = 'over_cap' THEN v_due ELSE 0 END, 'note', v_note);
END $$;

-- Admin trả lại thủ công: xoá chuỗi chết để game cần thêm 2 lần chết mới bị hạ lại.
CREATE FUNCTION app_private.game_link_restore(p_slug text, p_admin uuid, p_now timestamptz DEFAULT now())
RETURNS boolean
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    UPDATE public."GameLinkHealth"
    SET "demotedAt" = NULL, "demotedReason" = NULL, "consecutiveFailures" = 0,
        "restoredAt" = p_now, "restoredById" = p_admin, "updatedAt" = p_now
    WHERE "gameSlug" = p_slug AND "demotedAt" IS NOT NULL;
    RETURN FOUND;
END $$;

ALTER TABLE "GameLinkHealth" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GameLinkCheckRun" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.game_link_record(jsonb, integer, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.game_link_restore(text, uuid, timestamptz) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GameLinkHealth" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON "GameLinkCheckRun" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON SEQUENCE "GameLinkCheckRun_id_seq" FROM anon, authenticated';
    END IF;
END $$;
