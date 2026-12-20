-- G4 hồ sơ ra mắt và G5 link riêng của studio
-- (docs/nghiep-vu/57-ho-so-ra-mat-va-link-studio.md; mục G4, G5 của tài liệu 53;
--  mục P2-13, P2-14 của "reports/Gây quỹ và phát hành game studio.md").
--
-- 1. "StudioViaCode": mỗi studio một mã link riêng (8 ký tự a-z0-9), dùng trong
--    /play/<game>?via=<mã>. Chỉ là mã của studio, không gắn với người chơi nào.
-- 2. "StudioViaDay": bộ đếm gộp theo (studio, game, ngày Việt Nam): lượt mở, phiên chơi
--    (một người, một game, một ngày) và tổng thời gian chơi từ link riêng.
--    KHÔNG có cột người chơi, IP, trình duyệt hay cookie: không ai biết được ai đã bấm link.
-- 3. app_private.studio_via_open: +1 lượt mở. Máy chủ gọi khi trang /play/<game>?via=<mã>
--    được mở (middleware chuyển tới API), chỉ khi mã đúng là của studio sở hữu game.
-- 4. app_private.studio_via_play: gọi trong CÙNG giao dịch với app_private.ingest_events khi
--    lô sự kiện được gửi từ trang có ?via (header Referer). Chỉ cộng các dòng PlayEvent vừa ghi
--    trong giao dịch này ("receivedAt" = now()), nên gửi lại một lô không bị đếm hai lần.
--    Phiên: +1 cho ngày đó nếu trước giao dịch này người chơi chưa mở game đó trong ngày.
--    Thời gian: cộng "durationMs" của PLAY_TIME (bỏ dòng vượt trần 24 giờ, flags & 4).
--    Không lưu gì gắn với người chơi: hàm chỉ đọc PlayEvent sẵn có rồi cộng vào bộ đếm.
-- 5. app_private.studio_via_stats: số của studio theo game trong khoảng ngày. Ô nào dưới
--    p_k (không bao giờ dưới 20) thì trả NULL ("chưa đủ mẫu").
-- 6. app_private.studio_dossier_stats: số gộp của một game cho hồ sơ ra mắt: người chơi,
--    phiên, lượt mở, phút chơi/người, D1, D7 kèm cỡ mẫu. Cùng định nghĩa với
--    studio_insights_games (tài liệu 35); ô dưới p_k (không dưới 20) trả NULL.
--
-- Theo nếp db_hardening: bật RLS, không policy, thu hồi quyền của anon/authenticated (nếu có
-- vai đó) và EXECUTE của PUBLIC; hàm SECURITY DEFINER, search_path rỗng. Chỉ máy chủ (Prisma,
-- vai postgres) đọc ghi. Chạy lại nhiều lần vẫn được.

-- ─── 1. Mã link riêng ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "StudioViaCode" (
    "studioId"  UUID NOT NULL,
    "code"      VARCHAR(12) NOT NULL CHECK ("code" ~ '^[a-z0-9]{8}$'),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "StudioViaCode_pkey" PRIMARY KEY ("studioId"),
    CONSTRAINT "StudioViaCode_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "StudioViaCode_code_key" ON "StudioViaCode" ("code");

-- ─── 2. Bộ đếm gộp theo ngày ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "StudioViaDay" (
    "studioId" UUID NOT NULL,
    "gameSlug" VARCHAR(64) NOT NULL,
    "day"      DATE NOT NULL,
    "opens"    INTEGER NOT NULL DEFAULT 0 CHECK ("opens" >= 0),
    "sessions" INTEGER NOT NULL DEFAULT 0 CHECK ("sessions" >= 0),
    "playMs"   BIGINT NOT NULL DEFAULT 0 CHECK ("playMs" >= 0),
    CONSTRAINT "StudioViaDay_pkey" PRIMARY KEY ("studioId", "gameSlug", "day"),
    CONSTRAINT "StudioViaDay_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StudioViaDay_gameSlug_fkey" FOREIGN KEY ("gameSlug") REFERENCES "CatalogGame"("slug") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_studio_via_day_game" ON "StudioViaDay" ("gameSlug", "day");

ALTER TABLE "StudioViaCode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudioViaDay" ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
    v_roles text;
BEGIN
    SELECT string_agg(quote_ident(rolname), ', ' ORDER BY rolname) INTO v_roles
      FROM pg_roles WHERE rolname IN ('anon', 'authenticated');
    IF v_roles IS NOT NULL THEN
        EXECUTE format('REVOKE ALL ON TABLE public."StudioViaCode", public."StudioViaDay" FROM %s', v_roles);
    END IF;
END $$;

-- ─── 3. Một lượt mở ─────────────────────────────────────────────────────────────
-- p_slugs: các id game có thể có trong đoạn /play/<…> (địa chỉ đọc được "<tên>-<id>" cho
-- ra nhiều ứng viên). Chỉ game studio đang hoạt động, thuộc đúng studio của mã, được đếm.
CREATE OR REPLACE FUNCTION app_private.studio_via_open(p_code text, p_slugs text[])
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_studio uuid;
    v_slug   text;
BEGIN
    IF p_code IS NULL OR p_code !~ '^[a-z0-9]{8}$' OR p_slugs IS NULL THEN
        RETURN false;
    END IF;
    SELECT c."studioId" INTO v_studio
      FROM public."StudioViaCode" c
      JOIN public."Studio" s ON s."id" = c."studioId" AND s."status" = 'ACTIVE'
     WHERE c."code" = p_code;
    IF v_studio IS NULL THEN
        RETURN false;
    END IF;
    SELECT g."slug" INTO v_slug
      FROM public."CatalogGame" g
     WHERE g."slug" = ANY (p_slugs) AND g."studioId" = v_studio AND g."active"
     LIMIT 1;
    IF v_slug IS NULL THEN
        RETURN false;
    END IF;
    INSERT INTO public."StudioViaDay" ("studioId", "gameSlug", "day", "opens")
    VALUES (v_studio, v_slug, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 1)
    ON CONFLICT ("studioId", "gameSlug", "day") DO UPDATE SET "opens" = public."StudioViaDay"."opens" + 1;
    RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION app_private.studio_via_open(text, text[]) FROM PUBLIC;

-- ─── 4. Phiên và thời gian chơi từ link, trong giao dịch của ingest_events ─────
-- Chỉ các dòng của lô này (p_ids), vừa ghi trong giao dịch này, của đúng người gửi và đúng
-- game, xảy ra trong 6 giờ gần nhất (một lô cũ còn trong hàng đợi của máy không bị tính).
CREATE OR REPLACE FUNCTION app_private.studio_via_play(p_player uuid, p_code text, p_slugs text[], p_ids uuid[])
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_studio uuid;
    v_slug   text;
    v_rows   integer := 0;
BEGIN
    IF p_player IS NULL OR p_code IS NULL OR p_code !~ '^[a-z0-9]{8}$' OR p_slugs IS NULL OR p_ids IS NULL THEN
        RETURN 0;
    END IF;
    SELECT c."studioId" INTO v_studio
      FROM public."StudioViaCode" c
      JOIN public."Studio" s ON s."id" = c."studioId" AND s."status" = 'ACTIVE'
     WHERE c."code" = p_code;
    IF v_studio IS NULL THEN
        RETURN 0;
    END IF;
    SELECT g."slug" INTO v_slug
      FROM public."CatalogGame" g
     WHERE g."slug" = ANY (p_slugs) AND g."studioId" = v_studio AND g."active"
     LIMIT 1;
    IF v_slug IS NULL THEN
        RETURN 0;
    END IF;

    WITH fresh AS (
        SELECT e."type", e."day", e."durationMs", e."flags"
          FROM public."PlayEvent" e
         WHERE e."clientEventId" = ANY (p_ids)
           AND e."playerId" = p_player
           AND e."gameSlug" = v_slug
           AND e."receivedAt" = now()
           AND e."occurredAt" > now() - interval '6 hours'
           AND e."type" IN ('GAME_LOAD', 'PLAY_TIME')
    ),
    per_day AS (
        SELECT f."day",
               -- Một phiên cho ngày đó nếu lô này mở game và trước đó chưa có lần mở nào trong ngày.
               CASE WHEN bool_or(f."type" = 'GAME_LOAD') AND NOT EXISTS (
                        SELECT 1 FROM public."PlayEvent" o
                         WHERE o."playerId" = p_player AND o."gameSlug" = v_slug AND o."day" = f."day"
                           AND o."type" = 'GAME_LOAD' AND o."receivedAt" < now())
                    THEN 1 ELSE 0 END AS sessions,
               coalesce(sum(f."durationMs") FILTER (WHERE f."type" = 'PLAY_TIME' AND (f."flags" & 4) = 0), 0)::bigint AS ms
          FROM fresh f
         GROUP BY f."day"
    )
    INSERT INTO public."StudioViaDay" ("studioId", "gameSlug", "day", "sessions", "playMs")
    SELECT v_studio, v_slug, d."day", d.sessions, greatest(d.ms, 0)
      FROM per_day d
     WHERE d.sessions > 0 OR d.ms > 0
    ON CONFLICT ("studioId", "gameSlug", "day") DO UPDATE SET
        "sessions" = public."StudioViaDay"."sessions" + excluded."sessions",
        "playMs"   = public."StudioViaDay"."playMs" + excluded."playMs";
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    RETURN v_rows;
END;
$$;
REVOKE ALL ON FUNCTION app_private.studio_via_play(uuid, text, text[], uuid[]) FROM PUBLIC;

-- ─── 5. Số link riêng của một studio ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION app_private.studio_via_stats(p_studio uuid, p_from date, p_to date, p_k int)
RETURNS TABLE (
    slug           text,
    opens          bigint,
    sessions       bigint,
    play_min       numeric,
    min_per_session numeric
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH k AS (SELECT greatest(coalesce(p_k, 20), 20) AS k),
    t AS (
        SELECT v."gameSlug" AS slug, sum(v."opens")::bigint AS opens, sum(v."sessions")::bigint AS sessions,
               sum(v."playMs")::numeric AS ms
          FROM public."StudioViaDay" v
         WHERE v."studioId" = p_studio AND v."day" BETWEEN p_from AND p_to
         GROUP BY 1
    )
    SELECT t.slug,
           CASE WHEN t.opens >= k.k THEN t.opens END,
           CASE WHEN t.sessions >= k.k THEN t.sessions END,
           CASE WHEN t.sessions >= k.k THEN round(t.ms / 60000.0, 1) END,
           CASE WHEN t.sessions >= k.k THEN round(t.ms / t.sessions / 60000.0, 1) END
      FROM t CROSS JOIN k
$$;
REVOKE ALL ON FUNCTION app_private.studio_via_stats(uuid, date, date, int) FROM PUBLIC;

-- ─── 6. Số gộp cho hồ sơ ra mắt ─────────────────────────────────────────────────
-- Ngày Việt Nam [p_from, p_to]. Người chơi: số "playerId" khác nhau có dòng PlayerGameDay.
-- Phiên: số dòng PlayerGameDay (một người, một ngày). Lượt mở: số sự kiện GAME_LOAD.
-- Phút/người: tổng "playMs" ÷ người chơi ÷ 60 000. D1/D7: như studio_insights_games.
-- Mọi ô dựa trên dưới p_k người (không dưới 20) trả NULL, kể cả cỡ mẫu.
CREATE OR REPLACE FUNCTION app_private.studio_dossier_stats(p_slug text, p_from date, p_to date, p_k int)
RETURNS TABLE (
    players    bigint,
    sessions   bigint,
    loads      bigint,
    rounds     bigint,
    minutes_pp numeric,
    d1_base    bigint,
    d1_pct     int,
    d7_base    bigint,
    d7_pct     int
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH k AS (SELECT greatest(coalesce(p_k, 20), 20) AS k),
    pd AS (
        SELECT count(DISTINCT d."playerId") AS players, count(*) AS sessions,
               coalesce(sum(d."rounds"), 0)::bigint AS rounds, coalesce(sum(d."playMs"), 0)::numeric AS ms
          FROM public."PlayerGameDay" d
         WHERE d."gameSlug" = p_slug AND d."day" BETWEEN p_from AND p_to
    ),
    ld AS (
        SELECT count(*) AS loads, count(DISTINCT e."playerId") AS loaders
          FROM public."PlayEvent" e
         WHERE e."gameSlug" = p_slug AND e."type" = 'GAME_LOAD' AND e."day" BETWEEN p_from AND p_to
    ),
    nb AS (
        SELECT st."playerId", (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS first_day
          FROM public."PlayerGameStat" st
         WHERE st."gameSlug" = p_slug
           AND (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN p_from AND p_to - 1
    ),
    ret AS (
        SELECT count(*) AS n1,
               count(*) FILTER (WHERE EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = p_slug AND d."day" = nb.first_day + 1)) AS r1,
               count(*) FILTER (WHERE nb.first_day <= p_to - 7) AS n7,
               count(*) FILTER (WHERE nb.first_day <= p_to - 7 AND EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = p_slug AND d."day" = nb.first_day + 7)) AS r7
          FROM nb
    )
    SELECT CASE WHEN pd.players >= k.k THEN pd.players END,
           CASE WHEN pd.players >= k.k THEN pd.sessions END,
           CASE WHEN ld.loaders >= k.k THEN ld.loads END,
           CASE WHEN pd.players >= k.k THEN pd.rounds END,
           CASE WHEN pd.players >= k.k THEN round(pd.ms / pd.players / 60000.0, 1) END,
           CASE WHEN ret.n1 >= k.k THEN ret.n1 END,
           CASE WHEN ret.n1 >= k.k THEN round(100.0 * ret.r1 / ret.n1)::int END,
           CASE WHEN ret.n7 >= k.k THEN ret.n7 END,
           CASE WHEN ret.n7 >= k.k THEN round(100.0 * ret.r7 / ret.n7)::int END
      FROM pd CROSS JOIN ld CROSS JOIN ret CROSS JOIN k
$$;
REVOKE ALL ON FUNCTION app_private.studio_dossier_stats(text, date, date, int) FROM PUBLIC;
