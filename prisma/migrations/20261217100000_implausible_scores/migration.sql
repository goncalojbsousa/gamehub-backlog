-- Implausible scores (docs/nghiep-vu/01 §4.1): a score past the game's 99.9th
-- percentile gets PlayEvent.flags & 2. The event is kept, but the score sets no
-- record, pays no PERSONAL_BEST XP, meets no SCORE goal and cannot be shared
-- as a challenge. Until now nothing set that flag.
--
--   · GameScoreLimit holds one threshold per game, refreshed by the nightly job.
--   · A game needs 1000 samples first: below that the 99.9th percentile is just
--     the top score, and every real record would be flagged.

CREATE TABLE "GameScoreLimit" (
    "gameSlug"   VARCHAR(64) NOT NULL,
    "scoreOrder" VARCHAR(4)  NOT NULL, -- the direction the limit was computed for
    "limitScore" BIGINT      NOT NULL, -- a score strictly better than this is implausible
    "samples"    INTEGER     NOT NULL,
    "computedOn" DATE        NOT NULL,
    CONSTRAINT "GameScoreLimit_pkey" PRIMARY KEY ("gameSlug"),
    CONSTRAINT "GameScoreLimit_order_check" CHECK ("scoreOrder" IN ('ASC', 'DESC')),
    CONSTRAINT "GameScoreLimit_samples_check" CHECK ("samples" >= 1000)
);
ALTER TABLE "GameScoreLimit" ENABLE ROW LEVEL SECURITY;

-- One sample = a player's best score of one day, over the 90 days ending with
-- p_day, so nobody moves the limit by sending the same score many times.
-- Flagged scores stay in the sample: leaving them out would lower the limit a
-- little every night.
CREATE FUNCTION app_private.compute_score_limits(p_day date)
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
    SELECT slug, ord,
           CASE WHEN ord = 'ASC' THEN percentile_disc(0.001) WITHIN GROUP (ORDER BY v)
                ELSE percentile_disc(0.999) WITHIN GROUP (ORDER BY v) END,
           count(*), p_day
      FROM daily
     GROUP BY slug, ord
    HAVING count(*) >= 1000;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    RETURN v_rows;
END;
$$;

-- Same function as 20261215140000_share_challenge_ingest, plus the limit check.
CREATE OR REPLACE FUNCTION app_private.ingest_events(p_player UUID, p_events JSONB)
RETURNS JSONB LANGUAGE plpgsql SET search_path = '' AS $$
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
    v_limit     BIGINT;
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
        IF v_score IS NOT NULL THEN
            SELECT l."limitScore" INTO v_limit FROM public."GameScoreLimit" l
             WHERE l."gameSlug" = v_slug AND l."scoreOrder" = v_order;
            IF FOUND AND v_score <> v_limit
               AND app_private.best_score(v_order, v_limit, v_score) = v_score THEN
                v_flags := v_flags | 2;
            END IF;
        END IF;

        INSERT INTO public."PlayEvent"
            ("clientEventId", "playerId", "originPlayerId", "type", "gameSlug", "score", "durationMs", "day", "occurredAt", "flags")
        VALUES (v_id, p_player, v_origin, v_type, v_slug, v_score, v_dur, v_day, v_at, v_flags)
        ON CONFLICT ("clientEventId") DO NOTHING;
        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_accepted := v_accepted || to_jsonb(v_id);
        -- Duplicate (already applied) or over the daily ceiling (kept, not counted).
        IF v_rows = 0 OR (v_flags & 4) <> 0 THEN
            CONTINUE;
        END IF;

        -- The raw score stays in PlayEvent. From here on an implausible score
        -- counts as a round without a score: no best, no PERSONAL_BEST XP, no
        -- SCORE goal of the daily challenge.
        IF (v_flags & 2) <> 0 THEN
            v_score := NULL;
        END IF;

        SELECT s."bestScore" INTO v_prev_best FROM public."PlayerGameStat" s
         WHERE s."playerId" = p_player AND s."gameSlug" = v_slug;
        v_has_stat := FOUND;

        INSERT INTO public."PlayerGameStat" AS t
            ("playerId", "gameSlug", "rounds", "playMs", "bestScore", "bestScoreAt", "firstPlayedAt", "lastPlayedAt")
        VALUES (p_player, v_slug,
                CASE WHEN v_type = 'ROUND_END' THEN 1 ELSE 0 END,
                CASE WHEN v_type = 'PLAY_TIME' THEN coalesce(v_dur, 0) ELSE 0 END,
                v_score, CASE WHEN v_score IS NOT NULL THEN v_at END, v_at, v_at)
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
                v_score)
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
            IF v_prog."currentStreak" >= v_m THEN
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
$$;

-- Same function as 20261215170000_nightly_jobs, plus the score limits.
CREATE OR REPLACE FUNCTION app_private.nightly(p_now timestamptz)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_today date := (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_day date := v_today - 1;
    v_week date := date_trunc('week', v_day)::date;
    v_skills integer;
    v_quality integer;
    v_guests integer := 0;
    v_limits integer;
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('game9k-nightly')) THEN
        RETURN jsonb_build_object('skipped', true);
    END IF;

    v_skills := app_private.compute_skill_snapshots(v_week);
    v_quality := app_private.compute_quality(v_day);
    v_limits := app_private.compute_score_limits(v_day);
    IF extract(isodow FROM v_today) = 1 THEN
        v_guests := app_private.cleanup_guests(p_now);
    END IF;

    RETURN jsonb_build_object('day', v_day, 'week', v_week, 'skills', v_skills,
                              'quality', v_quality, 'guestsRemoved', v_guests, 'scoreLimits', v_limits);
END;
$$;

REVOKE ALL ON FUNCTION app_private.compute_score_limits(date) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.compute_score_limits(date) FROM anon, authenticated';
    END IF;
END $$;
