-- Nightly job (Vercel Cron, 02:00 Vietnam time): weekly skill scores (B2),
-- game quality Q (A2/E3) and, on Mondays, cleanup of long-idle guests.
-- Everything runs in the database so the cron route is a single call.

-- ─── B2 · weekly skill scores ─────────────────────────────────────────────────
-- For each game tagged with a skill (primary weight 1, secondary 0.5), the
-- player's best score of the week is ranked against every player's best on
-- that game over the 28 days ending with the week. The skill score is the
-- weighted mean of those percentiles on a 0-100 scale. A skill needs at least
-- 3 rounds in the week; a game needs 5 players in its pool to be ranked.
CREATE OR REPLACE FUNCTION app_private.compute_skill_snapshots(p_week date)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_end date := p_week + 6;
    v_rows integer;
BEGIN
    WITH gs AS (
        SELECT "gameSlug" AS slug, "primarySkill" AS skill, 1.0::numeric AS w
          FROM public."GameCuration" WHERE "primarySkill" IS NOT NULL
        UNION ALL
        SELECT "gameSlug", "secondarySkill", 0.5
          FROM public."GameCuration"
         WHERE "secondarySkill" IS NOT NULL AND "secondarySkill" IS DISTINCT FROM "primarySkill"
    ),
    dir AS (
        SELECT "gameSlug" AS slug, "scoreOrder" = 'ASC' AS asc_better
          FROM public."GameCuration"
         WHERE "primarySkill" IS NOT NULL OR "secondarySkill" IS NOT NULL
    ),
    pool AS (
        SELECT d."gameSlug" AS slug, d."playerId",
               max(CASE WHEN g.asc_better THEN -d."bestScore" ELSE d."bestScore" END) AS v
          FROM public."PlayerGameDay" d
          JOIN dir g ON g.slug = d."gameSlug"
         WHERE d.day BETWEEN v_end - 27 AND v_end AND d."bestScore" IS NOT NULL
         GROUP BY 1, 2
    ),
    pool_n AS (
        SELECT slug, count(*) AS n FROM pool GROUP BY slug
    ),
    wk AS (
        SELECT d."playerId", d."gameSlug" AS slug, sum(d.rounds) AS rounds,
               max(CASE WHEN g.asc_better THEN -d."bestScore" ELSE d."bestScore" END) AS v
          FROM public."PlayerGameDay" d
          JOIN dir g ON g.slug = d."gameSlug"
         WHERE d.day BETWEEN p_week AND v_end
         GROUP BY 1, 2
    ),
    pct AS (
        SELECT w."playerId", w.slug, w.rounds,
               CASE WHEN w.v IS NULL OR coalesce(pn.n, 0) < 5 THEN NULL
                    ELSE (SELECT count(*) FROM pool p WHERE p.slug = w.slug AND p.v <= w.v)::numeric / pn.n
               END AS pct
          FROM wk w
          LEFT JOIN pool_n pn ON pn.slug = w.slug
    ),
    agg AS (
        SELECT p."playerId", g.skill, sum(p.rounds) AS samples,
               sum(g.w * p.pct) FILTER (WHERE p.pct IS NOT NULL)
                 / nullif(sum(g.w) FILTER (WHERE p.pct IS NOT NULL), 0) AS score
          FROM pct p
          JOIN gs g ON g.slug = p.slug
         GROUP BY 1, 2
    )
    INSERT INTO public."PlayerSkillSnapshot" ("playerId", "skill", "weekStart", "score", "samples")
    SELECT "playerId", skill, p_week, round(100 * score)::smallint, samples
      FROM agg
     WHERE samples >= 3 AND score IS NOT NULL
    ON CONFLICT ("playerId", "skill", "weekStart")
    DO UPDATE SET "score" = EXCLUDED."score", "samples" = EXCLUDED."samples";

    GET DIAGNOSTICS v_rows = ROW_COUNT;
    RETURN v_rows;
END;
$$;

-- ─── A2/E3 · game quality Q ───────────────────────────────────────────────────
-- Over the 28 days ending p_day, for every curated game with play data:
--   E (engagement) = 100·(0.4·pr(minutes per player) + 0.3·pr(rounds per player)
--                    + 0.3·pr(D1 return of new players)), ranks across the catalogue
--   S (sharing)    = 80·pr(shares per 1000 sessions) + 20 if the game reports results
--   P (panel)      = GameCuration.panelScore, 50 until the panel scores it
--   D, T, M        = neutral 50, 80, 50 in v1 (no data source yet)
--   Q = 0.35E + 0.15D + 0.15S + 0.15T + 0.10P + 0.10M
-- Cards show Q only from 200 sessions (src/lib/shelves/server.ts).
CREATE OR REPLACE FUNCTION app_private.compute_quality(p_day date)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_from date := p_day - 27;
    v_rows integer;
BEGIN
    WITH games AS (
        SELECT "gameSlug" AS slug, "hasResultSdk" AS sdk, "panelScore" AS panel
          FROM public."GameCuration"
         WHERE "shelf" <> 'REMOVED'
    ),
    ses AS (
        SELECT "gameSlug" AS slug, count(*) AS n
          FROM public."PlayEvent"
         WHERE "type" = 'GAME_LOAD' AND "day" BETWEEN v_from AND p_day
         GROUP BY 1
    ),
    pd AS (
        SELECT "gameSlug" AS slug, count(DISTINCT "playerId") AS players,
               sum("playMs")::numeric AS ms, sum("rounds")::numeric AS rounds
          FROM public."PlayerGameDay"
         WHERE "day" BETWEEN v_from AND p_day
         GROUP BY 1
    ),
    newbies AS (
        SELECT s."gameSlug" AS slug, s."playerId",
               (s."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS first_day
          FROM public."PlayerGameStat" s
         WHERE (s."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN v_from AND p_day - 1
    ),
    d1 AS (
        SELECT n.slug,
               count(*) FILTER (WHERE EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = n."playerId" AND d."gameSlug" = n.slug AND d."day" = n.first_day + 1
               ))::numeric / count(*) AS r
          FROM newbies n
         GROUP BY 1
    ),
    sh AS (
        SELECT "gameSlug" AS slug, count(*) AS n
          FROM public."ShareLink"
         WHERE "gameSlug" IS NOT NULL
           AND "createdAt" >= (v_from::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
           AND "createdAt" <  ((p_day + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
         GROUP BY 1
    ),
    base AS (
        SELECT g.slug, g.sdk, g.panel,
               coalesce(s.n, 0) AS sessions,
               p.ms / p.players AS ms_pp,
               p.rounds / p.players AS rounds_pp,
               coalesce(d.r, 0) AS d1,
               CASE WHEN coalesce(s.n, 0) > 0 THEN coalesce(h.n, 0) * 1000.0 / s.n ELSE 0 END AS share_rate
          FROM games g
          JOIN pd p ON p.slug = g.slug
          LEFT JOIN ses s ON s.slug = g.slug
          LEFT JOIN d1 d ON d.slug = g.slug
          LEFT JOIN sh h ON h.slug = g.slug
         WHERE p.players > 0
    ),
    ranked AS (
        SELECT b.*,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY ms_pp) ELSE 0.5 END AS pr_ms,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY rounds_pp) ELSE 0.5 END AS pr_rounds,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY d1) ELSE 0.5 END AS pr_d1,
               CASE WHEN count(*) OVER () > 1 THEN percent_rank() OVER (ORDER BY share_rate) ELSE 0.5 END AS pr_share
          FROM base b
    ),
    parts AS (
        SELECT slug, sessions,
               round(100 * (0.4 * pr_ms + 0.3 * pr_rounds + 0.3 * pr_d1))::int AS e,
               50 AS d,
               least(100, round(80 * pr_share) + CASE WHEN sdk THEN 20 ELSE 0 END)::int AS s,
               80 AS t,
               coalesce(panel, 50)::int AS p,
               50 AS m
          FROM ranked
    )
    INSERT INTO public."GameQualitySnapshot"
        ("gameSlug", "computedOn", "q", "e", "d", "s", "t", "p", "m", "sampleSessions")
    SELECT slug, p_day,
           round(0.35 * e + 0.15 * d + 0.15 * s + 0.15 * t + 0.10 * p + 0.10 * m)::smallint,
           e::smallint, d::smallint, s::smallint, t::smallint, p::smallint, m::smallint,
           least(sessions, 2147483647)::int
      FROM parts
    ON CONFLICT ("gameSlug", "computedOn")
    DO UPDATE SET "q" = EXCLUDED."q", "e" = EXCLUDED."e", "d" = EXCLUDED."d", "s" = EXCLUDED."s",
                  "t" = EXCLUDED."t", "p" = EXCLUDED."p", "m" = EXCLUDED."m",
                  "sampleSessions" = EXCLUDED."sampleSessions", "createdAt" = now();

    GET DIAGNOSTICS v_rows = ROW_COUNT;

    DELETE FROM public."GameQualitySnapshot" WHERE "computedOn" < p_day - 90;
    RETURN v_rows;
END;
$$;

-- ─── Guest cleanup (weekly) ───────────────────────────────────────────────────
-- A guest idle for 400 days with under 100 XP and no share link is removed;
-- its rows cascade. Guests with real progress or links others may open stay.
CREATE OR REPLACE FUNCTION app_private.cleanup_guests(p_now timestamptz)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_rows integer;
BEGIN
    DELETE FROM public."Player" p
     WHERE p."status" = 'GUEST'
       AND p."lastSeenAt" < p_now - interval '400 days'
       AND coalesce((SELECT pp."totalXp" FROM public."PlayerProgress" pp WHERE pp."playerId" = p."id"), 0) < 100
       AND NOT EXISTS (SELECT 1 FROM public."ShareLink" s WHERE s."creatorPlayerId" = p."id")
       AND NOT EXISTS (SELECT 1 FROM public."Player" m WHERE m."mergedIntoId" = p."id");
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    RETURN v_rows;
END;
$$;

-- ─── Entry point ──────────────────────────────────────────────────────────────
-- Works on yesterday (Vietnam time): Q for that day and skill scores for the
-- week that holds it, so Monday's run closes last week. Cleanup runs Mondays.
-- An advisory lock makes an overlapping second call a no-op.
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
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('game9k-nightly')) THEN
        RETURN jsonb_build_object('skipped', true);
    END IF;

    v_skills := app_private.compute_skill_snapshots(v_week);
    v_quality := app_private.compute_quality(v_day);
    IF extract(isodow FROM v_today) = 1 THEN
        v_guests := app_private.cleanup_guests(p_now);
    END IF;

    RETURN jsonb_build_object('day', v_day, 'week', v_week, 'skills', v_skills,
                              'quality', v_quality, 'guestsRemoved', v_guests);
END;
$$;

REVOKE ALL ON FUNCTION app_private.compute_skill_snapshots(date) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.compute_quality(date) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.cleanup_guests(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.nightly(timestamptz) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app_private FROM anon, authenticated';
    END IF;
END $$;
