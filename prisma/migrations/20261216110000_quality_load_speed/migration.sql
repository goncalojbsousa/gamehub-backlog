-- F4: T in Q is measured. It is the share of the game's frame loads that
-- finished within 5 seconds (the point where the play page shows its slow-load
-- hint), over the same 28 days. Below 20 timed loads T stays 80, as before.
-- Same function as 20261216100000_quality_review_stars otherwise.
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
    prior AS (
        SELECT coalesce(avg("rating"), 3)::numeric AS c
          FROM public."Review"
         WHERE "source" = 'PLAYCOMBO' AND "playComboId" IS NOT NULL
    ),
    stars AS (
        SELECT r."playComboId" AS slug,
               round(100 * ((pr.c * 50 + sum(r."rating")) / (50 + count(*)) - 1) / 4) AS star
          FROM public."Review" r, prior pr
         WHERE r."source" = 'PLAYCOMBO' AND r."playComboId" IS NOT NULL
         GROUP BY r."playComboId", pr.c
    ),
    ses AS (
        SELECT "gameSlug" AS slug, count(*) AS n,
               count("durationMs") AS timed,
               count(*) FILTER (WHERE "durationMs" <= 5000) AS fast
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
        SELECT g.slug, g.sdk, g.panel, st.star,
               coalesce(s.n, 0) AS sessions,
               coalesce(s.timed, 0) AS timed,
               coalesce(s.fast, 0) AS fast,
               p.ms / p.players AS ms_pp,
               p.rounds / p.players AS rounds_pp,
               coalesce(d.r, 0) AS d1,
               CASE WHEN coalesce(s.n, 0) > 0 THEN coalesce(h.n, 0) * 1000.0 / s.n ELSE 0 END AS share_rate
          FROM games g
          JOIN pd p ON p.slug = g.slug
          LEFT JOIN ses s ON s.slug = g.slug
          LEFT JOIN d1 d ON d.slug = g.slug
          LEFT JOIN sh h ON h.slug = g.slug
          LEFT JOIN stars st ON st.slug = g.slug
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
               (CASE WHEN timed >= 20 THEN round(100.0 * fast / timed) ELSE 80 END)::int AS t,
               (CASE
                    WHEN star IS NULL THEN coalesce(panel, 50)
                    WHEN panel IS NULL THEN star
                    ELSE round(0.5 * panel + 0.5 * star)
                END)::int AS p,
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


REVOKE ALL ON FUNCTION app_private.compute_quality(date) FROM PUBLIC;
