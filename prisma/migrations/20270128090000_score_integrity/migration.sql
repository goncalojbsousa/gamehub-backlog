-- Chống gian lận cho bảng xếp hạng và Thách bạn (docs/nghiep-vu/115-chong-gian-lan-diem.md).
-- Một migration cho cả tính năng. Không thu thêm dữ liệu nào về người chơi: mọi luật chỉ đọc
-- "PlayEvent" đã có. Không sửa, không xoá dòng cũ nào; luật mới chỉ áp cho lượt gửi từ nay.
--
-- PlayEvent.flags: 1 giờ máy đã sửa · 2 không lên bảng công khai, không làm thách đấu · 4 quá 24 giờ một ngày.
-- Thêm lý do đi kèm cờ 2, để các câu đọc sẵn có (flags & 2) không phải đổi:
--   8  = game tự làm (g9k-…) báo kết thúc lượt mà không có ROUND_START nào trước đó
--   16 = điểm quá cao so với thời gian chơi
--   32 = quá 30 lượt có điểm trong 60 giây của cùng một game
-- Điểm có cờ vẫn được nhận và giữ nguyên trong PlayEvent. Máy chủ không báo gì cho người chơi.
--
--   · Cột mới PlayEvent."roundMs": máy chủ tự tính từ ROUND_START tới ROUND_END, tối đa 1 giờ. Không dùng
--     "durationMs", vì bảng Game Jam cộng cột đó thành thời gian chơi.
--   · "GamePaceLimit": trần điểm mỗi giây của từng game, job đêm tính lại cùng "GameScoreLimit".
--   · "GameScoreLimit" nới ra (chủ dự án duyệt 24/12/2026): 2 lần phân vị 99,9, game tính giờ một nửa phân
--     vị 0,1, để không ẩn kỷ lục thật. "limitScore" chứa sẵn ngưỡng đã nới, nên bảng xếp hạng và lúc nhận
--     điểm dùng chung một số. Có hiệu lực từ lần chạy job đêm đầu tiên sau khi áp.
--   · Cờ 8, và lượt có giờ không xác định được (cờ 1), chỉ mất chỗ trên bảng: XP và thử thách ngày
--     vẫn tính, vì có thể do mạng hay đồng hồ. ROUND_START tới muộn thì điểm lên bảng lại.

ALTER TABLE "PlayEvent" ADD COLUMN "roundMs" INTEGER; -- ROUND_END only, computed by the server

CREATE TABLE "GamePaceLimit" (
    "gameSlug"     VARCHAR(64)      NOT NULL,
    "maxPerSecond" DOUBLE PRECISION NOT NULL, -- 10 times the pace of the 99th percentile
    "minScore"     BIGINT           NOT NULL, -- 99th percentile of the score: no lower score is ever too fast
    "samples"      INTEGER          NOT NULL,
    "computedOn"   DATE             NOT NULL,
    CONSTRAINT "GamePaceLimit_pkey" PRIMARY KEY ("gameSlug"),
    CONSTRAINT "GamePaceLimit_check" CHECK ("maxPerSecond" > 0 AND "samples" >= 100)
);
ALTER TABLE "GamePaceLimit" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "GamePaceLimit" FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON TABLE "GamePaceLimit" FROM anon, authenticated';
    END IF;
END $$;

-- Same as 20261217100000_implausible_scores, with a wider score limit (twice the 99.9th percentile; half
-- the 0.1th where lower is better) plus the pace limits. A percentile of 0 or less has no "twice", so
-- that game gets no limit. One sample = a player's best
-- of one day, so repeating a score moves nothing. Games where lower is better have no pace: their
-- score is the time itself.
CREATE OR REPLACE FUNCTION app_private.compute_score_limits(p_day date)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_rows integer;
BEGIN
    DELETE FROM public."GameScoreLimit";
    WITH daily AS (
        SELECT e."gameSlug" AS slug, coalesce(c."scoreOrder", 'DESC') AS ord,
               CASE WHEN coalesce(c."scoreOrder", 'DESC') = 'ASC' THEN min(e."score") ELSE max(e."score") END AS v
          FROM public."PlayEvent" e
          LEFT JOIN public."GameCuration" c ON c."gameSlug" = e."gameSlug"
         WHERE e."type" = 'ROUND_END' AND e."score" IS NOT NULL
           AND e."day" BETWEEN p_day - 89 AND p_day
         GROUP BY e."gameSlug", c."scoreOrder", e."playerId", e."day"
    )
    INSERT INTO public."GameScoreLimit" ("gameSlug", "scoreOrder", "limitScore", "samples", "computedOn")
    SELECT q.slug, q.ord,
           -- Rounded up: a whole score is under half the percentile exactly when it is under this.
           CASE WHEN q.ord = 'ASC' THEN ceil(q.edge / 2.0)::bigint ELSE q.edge * 2 END,
           q.n, p_day
      FROM (SELECT slug, ord, count(*) AS n,
                   CASE WHEN ord = 'ASC' THEN percentile_disc(0.001) WITHIN GROUP (ORDER BY v)
                        ELSE percentile_disc(0.999) WITHIN GROUP (ORDER BY v) END AS edge
              FROM daily GROUP BY slug, ord) q
     WHERE q.n >= 1000 AND q.edge > 0;
    GET DIAGNOSTICS v_rows = ROW_COUNT;

    DELETE FROM public."GamePaceLimit";
    WITH daily AS (
        SELECT e."gameSlug" AS slug, max(e."score") AS best,
               max(e."score" * 1000.0::double precision / greatest(e."roundMs", 1000)) AS pace
          FROM public."PlayEvent" e
          LEFT JOIN public."GameCuration" c ON c."gameSlug" = e."gameSlug"
         WHERE e."type" = 'ROUND_END' AND e."score" IS NOT NULL AND e."roundMs" IS NOT NULL
           AND e."day" BETWEEN p_day - 89 AND p_day AND coalesce(c."scoreOrder", 'DESC') = 'DESC'
         GROUP BY e."gameSlug", e."playerId", e."day"
    )
    INSERT INTO public."GamePaceLimit" ("gameSlug", "maxPerSecond", "minScore", "samples", "computedOn")
    SELECT slug, 10 * percentile_disc(0.99) WITHIN GROUP (ORDER BY pace),
           percentile_disc(0.99) WITHIN GROUP (ORDER BY best), count(*), p_day
      FROM daily
     GROUP BY slug
    HAVING count(*) >= 100 AND percentile_disc(0.99) WITHIN GROUP (ORDER BY pace) > 0;
    RETURN v_rows;
END;
$$;

-- Strictly better than the game's GameScoreLimit (twice the 99.9th percentile, or half the 0.1th)?
CREATE FUNCTION app_private.score_past_limit(p_game text, p_order text, p_score bigint)
RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT EXISTS (
        SELECT 1 FROM public."GameScoreLimit" l
         WHERE l."gameSlug" = p_game AND l."scoreOrder" = p_order
           AND CASE WHEN p_order = 'ASC' THEN p_score < l."limitScore" ELSE p_score > l."limitScore" END)
$$;

-- Milliseconds from its ROUND_START to a round that ends at p_at; NULL when no start is known.
-- Two tabs of one game mix their rounds: each round that ended since the last start steps one
-- start further back, so the time is never too short.
CREATE FUNCTION app_private.round_ms(p_player uuid, p_game text, p_at timestamptz)
RETURNS integer LANGUAGE plpgsql STABLE SET search_path = '' AS $$
DECLARE
    v_start timestamptz;
    v_ends  integer;
BEGIN
    SELECT s."occurredAt" INTO v_start FROM public."PlayEvent" s
     WHERE s."playerId" = p_player AND s."gameSlug" = p_game AND s."type" = 'ROUND_START' AND (s."flags" & 1) = 0
       AND s."occurredAt" <= p_at AND s."occurredAt" > p_at - interval '30 days'
     ORDER BY s."occurredAt" DESC LIMIT 1;
    IF v_start IS NULL THEN
        RETURN NULL;
    END IF;
    SELECT count(*) INTO v_ends FROM public."PlayEvent" e
     WHERE e."playerId" = p_player AND e."gameSlug" = p_game AND e."type" = 'ROUND_END' AND (e."flags" & 1) = 0
       AND e."occurredAt" > v_start AND e."occurredAt" < p_at;
    IF v_ends > 0 THEN
        v_start := NULL;
        SELECT s."occurredAt" INTO v_start FROM public."PlayEvent" s
         WHERE s."playerId" = p_player AND s."gameSlug" = p_game AND s."type" = 'ROUND_START' AND (s."flags" & 1) = 0
           AND s."occurredAt" <= p_at AND s."occurredAt" > p_at - interval '30 days'
         ORDER BY s."occurredAt" DESC OFFSET v_ends LIMIT 1;
    END IF;
    RETURN least(extract(epoch FROM p_at - v_start) * 1000, 3600000)::integer;
END;
$$;

-- Too many points for the time played: past the game's ceiling per second AND above what 99% of
-- players reach. A round carried on from a save (G9K.load) starts again on this visit, so before
-- calling it too fast, all play time since the last scored round counts too.
CREATE FUNCTION app_private.score_too_fast(p_player uuid, p_game text, p_order text, p_score bigint, p_at timestamptz, p_ms integer)
RETURNS boolean LANGUAGE plpgsql STABLE SET search_path = '' AS $$
DECLARE
    v_max  double precision;
    v_min  bigint;
    v_from timestamptz;
    v_ms   bigint;
BEGIN
    IF p_order = 'ASC' OR p_ms IS NULL THEN
        RETURN false;
    END IF;
    SELECT l."maxPerSecond", l."minScore" INTO v_max, v_min FROM public."GamePaceLimit" l WHERE l."gameSlug" = p_game;
    IF NOT FOUND OR p_score <= v_min OR p_score * 1000.0::double precision / greatest(p_ms, 1000) <= v_max THEN
        RETURN false;
    END IF;
    SELECT max(e."occurredAt") INTO v_from FROM public."PlayEvent" e
     WHERE e."playerId" = p_player AND e."gameSlug" = p_game AND e."type" = 'ROUND_END' AND e."score" IS NOT NULL
       AND e."occurredAt" < p_at AND e."occurredAt" > p_at - interval '30 days';
    SELECT coalesce(sum(e."durationMs"), 0) INTO v_ms FROM public."PlayEvent" e
     WHERE e."playerId" = p_player AND e."gameSlug" = p_game AND e."type" = 'PLAY_TIME' AND (e."flags" & 4) = 0
       AND e."occurredAt" > coalesce(v_from, p_at - interval '30 days') AND e."occurredAt" <= p_at;
    RETURN p_score * 1000.0::double precision / greatest(p_ms, v_ms, 1000) > v_max;
END;
$$;

-- The start of a round flagged 8 came after all (sent again after a network failure): judge the
-- round once more, and put its score where it would have gone.
CREATE FUNCTION app_private.start_came_late(p_end public."PlayEvent", p_order text)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_ms    integer := app_private.round_ms(p_end."playerId", p_end."gameSlug", p_end."occurredAt");
    v_flags smallint := p_end."flags" & ~(2 | 8);
BEGIN
    IF v_ms IS NULL THEN
        RETURN;
    END IF;
    IF app_private.score_too_fast(p_end."playerId", p_end."gameSlug", p_order, p_end."score", p_end."occurredAt", v_ms) THEN
        v_flags := v_flags | 2 | 16;
    END IF;
    IF (v_flags & 32) <> 0 OR app_private.score_past_limit(p_end."gameSlug", p_order, p_end."score") THEN
        v_flags := v_flags | 2;
    END IF;
    UPDATE public."PlayEvent" SET "flags" = v_flags, "roundMs" = v_ms WHERE "id" = p_end."id";
    IF (v_flags & 2) <> 0 THEN
        RETURN;
    END IF;
    UPDATE public."PlayerGameStat" t
       SET "bestScore" = p_end."score", "bestScoreAt" = p_end."occurredAt", "updatedAt" = now()
     WHERE t."playerId" = p_end."playerId" AND t."gameSlug" = p_end."gameSlug"
       AND (t."bestScore" IS NULL OR (t."bestScore" <> p_end."score"
            AND app_private.best_score(p_order, t."bestScore", p_end."score") = p_end."score"));
    UPDATE public."PlayerGameDay" t
       SET "bestScore" = app_private.best_score(p_order, t."bestScore", p_end."score")
     WHERE t."playerId" = p_end."playerId" AND t."gameSlug" = p_end."gameSlug" AND t."day" = p_end."day";
    UPDATE public."ChallengeAttempt" a
       SET "rounds" = a."rounds" + 1,
           "bestScore" = app_private.best_score(p_order, a."bestScore", p_end."score"),
           "lastAt" = greatest(a."lastAt", p_end."occurredAt")
      FROM public."ShareLink" l
     WHERE a."shareCode" = l."code" AND a."playerId" = p_end."playerId" AND l."gameSlug" = p_end."gameSlug"
       AND p_end."occurredAt" >= a."firstAt" AND (l."expiresAt" IS NULL OR p_end."occurredAt" <= l."expiresAt");
END;
$$;

-- Same function as 20270126090000_logic_audit_fixes, plus the rules above.
CREATE OR REPLACE FUNCTION app_private.ingest_events(p_player uuid, p_events jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
    v_player    public."Player"%ROWTYPE;
    v_now       TIMESTAMPTZ := now();
    v_e         JSONB;
    v_id        UUID;
    v_origin    UUID;
    v_type      TEXT;
    v_slug      TEXT;
    v_score     BIGINT;
    v_dur       INTEGER;
    v_at        TIMESTAMPTZ;
    v_day       DATE;
    v_flags     SMALLINT;
    v_rows      INTEGER;
    v_order     TEXT;
    v_prev_best BIGINT;
    v_has_stat  BOOLEAN;
    v_day_ms    BIGINT;
    v_ch        public."DailyChallenge"%ROWTYPE;
    v_gd        public."PlayerGameDay"%ROWTYPE;
    v_done      BOOLEAN;
    v_prog      public."PlayerProgress"%ROWTYPE;
    v_m         INTEGER;
    v_awarded   BOOLEAN := false;
    v_ref_id    BIGINT;
    v_inviter   UUID;
    v_accepted  JSONB := '[]'::jsonb;
    v_rejected  JSONB := '[]'::jsonb;
    v_board     BIGINT;   -- the score the public may see; v_score is what this player's own rewards use
    v_void      BOOLEAN;  -- a score that earns nothing at all, as past GameScoreLimit
    v_ms        INTEGER;
    v_late      public."PlayEvent"%ROWTYPE;
BEGIN
    -- One batch per player at a time: projections are read-modify-write.
    SELECT * INTO v_player FROM public."Player" WHERE "id" = p_player FOR UPDATE;
    IF v_player."id" IS NULL OR v_player."status" = 'MERGED' THEN
        RAISE EXCEPTION 'player_not_writable' USING ERRCODE = '42501';
    END IF;
    UPDATE public."Player" SET "lastSeenAt" = v_now WHERE "id" = p_player;

    FOR v_e IN SELECT value FROM jsonb_array_elements(p_events) LOOP
        v_id     := (v_e->>'clientEventId')::uuid;
        v_origin := (v_e->>'originPlayerId')::uuid;

        IF v_origin <> p_player AND NOT EXISTS (
            SELECT 1 FROM public."Player" WHERE "id" = v_origin AND "mergedIntoId" = p_player) THEN
            v_rejected := v_rejected || jsonb_build_object('clientEventId', v_id, 'reason', 'foreign_origin', 'permanent', true);
            CONTINUE;
        END IF;

        v_at := (v_e->>'occurredAt')::timestamptz;
        v_flags := 0;
        IF v_at > v_now + interval '5 minutes' OR v_at < v_now - interval '30 days' THEN
            v_at := v_now;
            v_flags := 1;
        END IF;
        v_day := (v_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;

        IF v_e->>'kind' = 'track' THEN
            INSERT INTO public."TrackEvent" ("clientEventId", "playerId", "name", "props", "day", "occurredAt")
            VALUES (v_id, p_player, v_e->>'name', coalesce(v_e->'props', '{}'::jsonb), v_day, v_at)
            ON CONFLICT ("clientEventId") DO NOTHING;
            v_accepted := v_accepted || to_jsonb(v_id);
            CONTINUE;
        END IF;

        v_type  := v_e->>'type';
        v_slug  := v_e->>'gameSlug';
        v_score := CASE WHEN v_type = 'ROUND_END' THEN (v_e->>'score')::bigint END;
        v_dur   := (v_e->>'durationMs')::integer;

        IF v_type = 'PLAY_TIME' THEN
            SELECT "playMs" INTO v_day_ms FROM public."PlayerDay" WHERE "playerId" = p_player AND "day" = v_day;
            IF coalesce(v_day_ms, 0) + coalesce(v_dur, 0) > 86400000 THEN
                v_flags := v_flags | 4;
            END IF;
        END IF;

        SELECT c."scoreOrder" INTO v_order FROM public."GameCuration" c WHERE c."gameSlug" = v_slug;
        v_order := coalesce(v_order, 'DESC');
        v_void := false;
        v_ms := NULL;
        IF v_type = 'ROUND_END' THEN
            -- How long the round took, by its ROUND_START.
            v_ms := CASE WHEN (v_flags & 1) = 0 THEN app_private.round_ms(p_player, v_slug, v_at) END;
        END IF;
        IF v_score IS NOT NULL THEN
            IF app_private.score_past_limit(v_slug, v_order, v_score) THEN
                v_flags := v_flags | 2;
                v_void := true;
            END IF;
            IF app_private.score_too_fast(p_player, v_slug, v_order, v_score, v_at, v_ms) THEN
                v_flags := v_flags | 2 | 16;
                v_void := true;
            END IF;
            IF (SELECT count(*) FROM public."PlayEvent" x
                 WHERE x."playerId" = p_player AND x."gameSlug" = v_slug AND x."type" = 'ROUND_END' AND x."score" IS NOT NULL
                   AND x."occurredAt" > v_at - interval '1 minute' AND x."occurredAt" <= v_at) >= 30 THEN
                v_flags := v_flags | 2 | 32;
                v_void := true;
            END IF;
            -- Our own games always say when a round starts (public/g/g9k.js).
            IF v_ms IS NULL AND (v_flags & 1) = 0 AND v_slug LIKE 'g9k-%' THEN
                v_flags := v_flags | 2 | 8;
            END IF;
            -- When it was played is not known: no day's board can take it.
            IF (v_flags & 1) <> 0 THEN
                v_flags := v_flags | 2;
            END IF;
        END IF;

        INSERT INTO public."PlayEvent"
            ("clientEventId", "playerId", "originPlayerId", "type", "gameSlug", "score", "durationMs", "roundMs", "day", "occurredAt", "flags")
        VALUES (v_id, p_player, v_origin, v_type, v_slug, v_score, v_dur, v_ms, v_day, v_at, v_flags)
        ON CONFLICT ("clientEventId") DO NOTHING;
        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_accepted := v_accepted || to_jsonb(v_id);
        -- Duplicate (already applied) or over the daily ceiling (kept, not counted).
        IF v_rows = 0 OR (v_flags & 4) <> 0 THEN
            CONTINUE;
        END IF;

        -- The raw score stays in PlayEvent. From here on a void score counts as a
        -- round without a score: no best, no PERSONAL_BEST XP, no SCORE goal of the
        -- daily challenge. A score only missing its start or its time stays off
        -- every board but still earns the player their own rewards.
        v_board := CASE WHEN (v_flags & 2) = 0 THEN v_score END;
        IF v_void THEN
            v_score := NULL;
        END IF;

        -- The network can bring a round's start after its end: judge that end again.
        IF v_type = 'ROUND_START' AND (v_flags & 1) = 0 THEN
            SELECT * INTO v_late FROM public."PlayEvent" x
             WHERE x."playerId" = p_player AND x."gameSlug" = v_slug AND x."type" = 'ROUND_END'
               AND x."occurredAt" >= v_at AND x."occurredAt" < v_at + interval '30 days'
             ORDER BY x."occurredAt", x."id" LIMIT 1;
            IF FOUND AND (v_late."flags" & 8) <> 0 THEN
                PERFORM app_private.start_came_late(v_late, v_order);
            END IF;
        END IF;

        SELECT s."bestScore" INTO v_prev_best FROM public."PlayerGameStat" s
         WHERE s."playerId" = p_player AND s."gameSlug" = v_slug;
        v_has_stat := FOUND;

        INSERT INTO public."PlayerGameStat" AS t
            ("playerId", "gameSlug", "rounds", "playMs", "bestScore", "bestScoreAt", "firstPlayedAt", "lastPlayedAt")
        VALUES (p_player, v_slug,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_board, CASE WHEN v_board IS NOT NULL THEN v_at END, v_at, v_at)
        ON CONFLICT ("playerId", "gameSlug") DO UPDATE SET
            "rounds"        = t."rounds" + excluded."rounds",
            "playMs"        = t."playMs" + excluded."playMs",
            "bestScore"     = app_private.best_score(v_order, t."bestScore", excluded."bestScore"),
            "bestScoreAt"   = CASE
                                WHEN excluded."bestScore" IS NOT NULL
                                 AND (t."bestScore" IS NULL
                                      OR app_private.best_score(v_order, t."bestScore", excluded."bestScore") <> t."bestScore")
                                THEN excluded."bestScoreAt" ELSE t."bestScoreAt" END,
            "firstPlayedAt" = least(t."firstPlayedAt", excluded."firstPlayedAt"),
            "lastPlayedAt"  = greatest(t."lastPlayedAt", excluded."lastPlayedAt"),
            "updatedAt"     = now();

        INSERT INTO public."PlayerGameDay" AS t ("playerId", "gameSlug", "day", "rounds", "playMs", "bestScore")
        VALUES (p_player, v_slug, v_day,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_board)
        ON CONFLICT ("playerId", "day", "gameSlug") DO UPDATE SET
            "rounds"    = t."rounds" + excluded."rounds",
            "playMs"    = t."playMs" + excluded."playMs",
            "bestScore" = app_private.best_score(v_order, t."bestScore", excluded."bestScore")
        RETURNING * INTO v_gd;

        INSERT INTO public."PlayerDay" AS t ("playerId", "day", "rounds", "playMs")
        VALUES (p_player, v_day,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END)
        ON CONFLICT ("playerId", "day") DO UPDATE SET
            "rounds" = t."rounds" + excluded."rounds",
            "playMs" = t."playMs" + excluded."playMs";

        -- XP (spec 02 §0.3). Keys carry the player or the event, so a retry or a
        -- merge never pays twice.
        IF NOT v_has_stat THEN
            v_awarded := app_private.award_xp(p_player, v_player."userId", 'NEW_GAME_TRIED', 5, v_day, v_slug,
                                              'newgame:' || p_player || ':' || v_slug, 5) OR v_awarded;
        END IF;
        IF v_type = 'ROUND_END' THEN
            v_awarded := app_private.award_xp(p_player, v_player."userId", 'ROUND_FINISHED', 2, v_day, v_slug,
                                              'round:' || v_id, 20) OR v_awarded;
            IF v_score IS NOT NULL AND v_prev_best IS NOT NULL
               AND app_private.best_score(v_order, v_prev_best, v_score) <> v_prev_best THEN
                v_awarded := app_private.award_xp(p_player, v_player."userId", 'PERSONAL_BEST', 5, v_day, v_slug,
                                                  'pb:' || v_id, 5) OR v_awarded;
            END IF;
            -- C1: the invitee finished a first round.
            UPDATE public."Referral" SET "status" = 'PLAYED', "firstPlayAt" = v_at
             WHERE "inviteePlayerId" = p_player AND "status" = 'VISITED';
        END IF;
        -- C1: back on a later Vietnam day = qualified. The inviter is rewarded
        -- (cosmetics only) for at most 5 qualified invitees per Vietnam month;
        -- the 6th and later become REJECTED_CAP, which still counts toward K.
        SELECT r."id", s."creatorPlayerId" INTO v_ref_id, v_inviter
          FROM public."Referral" r JOIN public."ShareLink" s ON s."code" = r."shareCode"
         WHERE r."inviteePlayerId" = p_player AND r."status" = 'PLAYED'
           AND v_day > (r."visitedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
        IF v_ref_id IS NOT NULL THEN
            SELECT count(*) INTO v_rows
              FROM public."Referral" r JOIN public."ShareLink" s ON s."code" = r."shareCode"
             WHERE s."creatorPlayerId" = v_inviter AND r."status" = 'QUALIFIED'
               AND date_trunc('month', r."qualifiedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')
                   = date_trunc('month', v_at AT TIME ZONE 'Asia/Ho_Chi_Minh');
            UPDATE public."Referral"
               SET "status" = CASE WHEN v_rows >= 5 THEN 'REJECTED_CAP' ELSE 'QUALIFIED' END,
                   "qualifiedAt" = v_at,
                   "rewardGrantedAt" = CASE WHEN v_rows >= 5 THEN NULL ELSE v_at END
             WHERE "id" = v_ref_id;
            v_ref_id := NULL;
        END IF;

        -- C2: a finished round of a challenged game counts toward every open
        -- challenge this player accepted for it (best score kept). Scores the
        -- server flagged as implausible never count.
        IF v_type = 'ROUND_END' AND (v_flags & 2) = 0 THEN
            UPDATE public."ChallengeAttempt" a
               SET "rounds"    = a."rounds" + 1,
                   "bestScore" = CASE WHEN v_score IS NULL THEN a."bestScore"
                                      WHEN a."bestScore" IS NULL THEN v_score
                                      ELSE app_private.best_score(v_order, a."bestScore", v_score) END,
                   "lastAt"    = greatest(a."lastAt", v_at)
              FROM public."ShareLink" l
             WHERE a."shareCode" = l."code" AND a."playerId" = p_player
               AND l."gameSlug" = v_slug AND v_at >= a."firstAt"
               AND (l."expiresAt" IS NULL OR v_at <= l."expiresAt");
        END IF;

        -- B3: daily challenge for this game and day.
        SELECT * INTO v_ch FROM public."DailyChallenge" WHERE "day" = v_day AND "gameSlug" = v_slug;
        IF FOUND THEN
            v_done := CASE v_ch."goal"
                WHEN 'SCORE'        THEN v_score IS NOT NULL
                                         AND app_private.best_score(v_order, v_score, v_ch."target") = v_score
                WHEN 'ROUNDS'       THEN v_gd."rounds" >= v_ch."target"
                WHEN 'PLAY_MINUTES' THEN v_gd."playMs" >= v_ch."target" * 60000
                ELSE false END;
            IF v_done THEN
                UPDATE public."PlayerDay" SET "challengeDoneAt" = v_at
                 WHERE "playerId" = p_player AND "day" = v_day AND "challengeDoneAt" IS NULL;
                GET DIAGNOSTICS v_rows = ROW_COUNT;
                IF v_rows > 0 THEN
                    v_awarded := app_private.award_xp(p_player, v_player."userId", 'DAILY_CHALLENGE_DONE', 20, v_day, v_slug,
                                                      'daily:' || p_player || ':' || v_day, 1) OR v_awarded;
                END IF;
            END IF;
        END IF;
    END LOOP;

    PERFORM app_private.recompute_progress(p_player);

    -- Streak milestones, once per milestone per run of days.
    SELECT * INTO v_prog FROM public."PlayerProgress" WHERE "playerId" = p_player;
    IF v_prog."streakStartDay" IS NOT NULL THEN
        FOREACH v_m IN ARRAY ARRAY[7, 30, 100] LOOP
            -- Paid already in this run of days: an older day synced later (or a merge) moves the
            -- run's first day back, and with it the key, but it is still the same run.
            IF v_prog."currentStreak" >= v_m AND NOT EXISTS (
                SELECT 1 FROM public."XpLedgerEntry" x
                 WHERE x."playerId" = p_player AND x."eventType" = 'STREAK_MILESTONE'
                   AND split_part(x."idempotencyKey", ':', 3) = v_m::text
                   AND split_part(x."idempotencyKey", ':', 4) >= v_prog."streakStartDay"::text) THEN
                IF app_private.award_xp(p_player, v_player."userId", 'STREAK_MILESTONE', 30,
                                        (v_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, NULL,
                                        'streak:' || p_player || ':' || v_m || ':' || v_prog."streakStartDay", NULL) THEN
                    v_awarded := true;
                    PERFORM app_private.recompute_progress(p_player);
                END IF;
            END IF;
        END LOOP;
    END IF;

    RETURN jsonb_build_object('accepted', v_accepted, 'rejected', v_rejected);
END;
$function$;

REVOKE ALL ON FUNCTION app_private.compute_score_limits(date) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.ingest_events(uuid, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.score_past_limit(text, text, bigint) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.round_ms(uuid, text, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.score_too_fast(uuid, text, text, bigint, timestamptz, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.start_came_late(public."PlayEvent", text) FROM PUBLIC;
