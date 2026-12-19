-- Studio insights (docs/nghiep-vu/35-so-lieu-gop-cho-studio.md): market numbers
-- for signed-in studios, built only from aggregates. No table, no new data kept.
--
-- Privacy, enforced here and not only in the app:
--   * every figure is a count, sum, mean or share over many players; no player
--     id, birth year, account or place ever leaves these functions;
--   * a cell (category, hour, weekday, cohort) that rests on fewer than p_k
--     distinct players returns NULL instead of a number; p_k is never below 10;
--   * a category needs at least 3 games with enough players, so its totals can
--     never stand for one competitor's game;
--   * the comparison for a studio's own game returns the peers' median and the
--     game's percentile, never another game's number.
-- Built-in games live in playcombo-games.json, so the app passes each game's
-- category in (p_slugs[i] belongs to p_cats[i]).

-- Per game over Vietnam days [p_from, p_to]: players, sessions (one player,
-- one game, one day), rounds, minutes per player, D1 and D7. D1/D7: players who
-- first played the game on day f (f <= p_to - 1, resp. p_to - 7) and opened it
-- again on exactly f + 1 (resp. f + 7). Figures under p_k players are NULL.
-- Internal: only the two functions below call it.
CREATE OR REPLACE FUNCTION app_private.studio_insights_games(p_slugs text[], p_cats text[], p_from date, p_to date, p_k int)
RETURNS TABLE (
    slug       text,
    category   text,
    players    bigint,
    sessions   bigint,
    rounds     bigint,
    minutes_pp numeric,
    d1_pct     int,
    d7_pct     int
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH m AS (
        SELECT DISTINCT ON (u.slug) u.slug, u.cat
          FROM unnest(p_slugs, p_cats) AS u(slug, cat)
         WHERE u.slug IS NOT NULL AND u.cat IS NOT NULL
    ),
    k AS (SELECT greatest(coalesce(p_k, 10), 10) AS k),
    pd AS (
        SELECT d."gameSlug" AS slug, count(DISTINCT d."playerId") AS players, count(*) AS sessions,
               sum(d."rounds")::bigint AS rounds, sum(d."playMs")::numeric AS ms
          FROM public."PlayerGameDay" d
          JOIN m ON m.slug = d."gameSlug"
         WHERE d."day" BETWEEN p_from AND p_to
         GROUP BY 1
    ),
    nb AS (
        SELECT st."gameSlug" AS slug, st."playerId",
               (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS first_day
          FROM public."PlayerGameStat" st
          JOIN m ON m.slug = st."gameSlug"
         WHERE (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN p_from AND p_to - 1
    ),
    ret AS (
        SELECT nb.slug,
               count(*) AS n1,
               count(*) FILTER (WHERE EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = nb.slug AND d."day" = nb.first_day + 1)) AS r1,
               count(*) FILTER (WHERE nb.first_day <= p_to - 7) AS n7,
               count(*) FILTER (WHERE nb.first_day <= p_to - 7 AND EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = nb.slug AND d."day" = nb.first_day + 7)) AS r7
          FROM nb
         GROUP BY 1
    )
    SELECT m.slug, m.cat,
           CASE WHEN coalesce(pd.players, 0) >= k.k THEN pd.players END,
           CASE WHEN coalesce(pd.players, 0) >= k.k THEN pd.sessions END,
           CASE WHEN coalesce(pd.players, 0) >= k.k THEN pd.rounds END,
           CASE WHEN coalesce(pd.players, 0) >= k.k THEN round(pd.ms / pd.players / 60000.0, 1) END,
           CASE WHEN coalesce(ret.n1, 0) >= k.k THEN round(100.0 * ret.r1 / ret.n1)::int END,
           CASE WHEN coalesce(ret.n7, 0) >= k.k THEN round(100.0 * ret.r7 / ret.n7)::int END
      FROM m CROSS JOIN k
      LEFT JOIN pd ON pd.slug = m.slug
      LEFT JOIN ret ON ret.slug = m.slug
$$;
REVOKE ALL ON FUNCTION app_private.studio_insights_games(text[], text[], date, date, int) FROM PUBLIC;

-- Market per category. A category is shown only when it has at least p_k
-- distinct players AND at least 3 games that each reach p_k players; else
-- every figure is NULL ("not enough data"). D1/D7 count (player, game) pairs
-- of the category and need p_k distinct players in the cohort.
CREATE OR REPLACE FUNCTION app_private.studio_insights_categories(p_slugs text[], p_cats text[], p_from date, p_to date, p_k int DEFAULT 10)
RETURNS TABLE (
    category   text,
    games      int,
    players    bigint,
    sessions   bigint,
    rounds     bigint,
    minutes_pp numeric,
    d1_pct     int,
    d7_pct     int
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH m AS (
        SELECT DISTINCT ON (u.slug) u.slug, u.cat
          FROM unnest(p_slugs, p_cats) AS u(slug, cat)
         WHERE u.slug IS NOT NULL AND u.cat IS NOT NULL
    ),
    k AS (SELECT greatest(coalesce(p_k, 10), 10) AS k),
    g AS (
        SELECT category, count(*) FILTER (WHERE players IS NOT NULL)::int AS games
          FROM app_private.studio_insights_games(p_slugs, p_cats, p_from, p_to, p_k)
         GROUP BY 1
    ),
    pd AS (
        SELECT m.cat, count(DISTINCT d."playerId") AS players, count(*) AS sessions,
               sum(d."rounds")::bigint AS rounds, sum(d."playMs")::numeric AS ms
          FROM public."PlayerGameDay" d
          JOIN m ON m.slug = d."gameSlug"
         WHERE d."day" BETWEEN p_from AND p_to
         GROUP BY 1
    ),
    nb AS (
        SELECT m.cat, st."gameSlug" AS slug, st."playerId",
               (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS first_day
          FROM public."PlayerGameStat" st
          JOIN m ON m.slug = st."gameSlug"
         WHERE (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN p_from AND p_to - 1
    ),
    ret AS (
        SELECT nb.cat,
               count(DISTINCT nb."playerId") AS p1,
               count(*) AS n1,
               count(*) FILTER (WHERE EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = nb.slug AND d."day" = nb.first_day + 1)) AS r1,
               count(DISTINCT nb."playerId") FILTER (WHERE nb.first_day <= p_to - 7) AS p7,
               count(*) FILTER (WHERE nb.first_day <= p_to - 7) AS n7,
               count(*) FILTER (WHERE nb.first_day <= p_to - 7 AND EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = nb.slug AND d."day" = nb.first_day + 7)) AS r7
          FROM nb
         GROUP BY 1
    ),
    c AS (
        SELECT g.category, g.games, pd.players, pd.sessions, pd.rounds, pd.ms, ret.p1, ret.n1, ret.r1, ret.p7, ret.n7, ret.r7,
               (g.games >= 3 AND coalesce(pd.players, 0) >= k.k) AS ok, k.k
          FROM g CROSS JOIN k
          LEFT JOIN pd ON pd.cat = g.category
          LEFT JOIN ret ON ret.cat = g.category
    )
    SELECT c.category, c.games,
           CASE WHEN c.ok THEN c.players END,
           CASE WHEN c.ok THEN c.sessions END,
           CASE WHEN c.ok THEN c.rounds END,
           CASE WHEN c.ok THEN round(c.ms / c.players / 60000.0, 1) END,
           CASE WHEN c.ok AND coalesce(c.p1, 0) >= c.k THEN round(100.0 * c.r1 / c.n1)::int END,
           CASE WHEN c.ok AND coalesce(c.p7, 0) >= c.k THEN round(100.0 * c.r7 / c.n7)::int END
      FROM c
     ORDER BY c.category
$$;
REVOKE ALL ON FUNCTION app_private.studio_insights_categories(text[], text[], date, date, int) FROM PUBLIC;

-- When people open games, by Vietnam weekday (1 = Monday … 7 = Sunday) and
-- hour (0–23), over every game opened on Game9K. Three groupings in one result:
-- each (weekday, hour) cell, each hour (dow NULL) and each weekday (hour NULL).
-- A cell under p_k distinct players gives NULL players and opens.
CREATE OR REPLACE FUNCTION app_private.studio_insights_hours(p_from date, p_to date, p_k int DEFAULT 10)
RETURNS TABLE (
    dow     int,
    hour    int,
    players bigint,
    opens   bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH e AS (
        SELECT e."playerId",
               extract(isodow FROM e."occurredAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::int AS dow,
               extract(hour FROM e."occurredAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::int AS hour
          FROM public."PlayEvent" e
         WHERE e."type" = 'GAME_LOAD' AND e."day" BETWEEN p_from AND p_to
    ),
    agg AS (
        SELECT dow, hour, count(DISTINCT "playerId") AS players, count(*) AS opens,
               grouping(dow, hour) AS gs
          FROM e
         GROUP BY GROUPING SETS ((dow, hour), (hour), (dow))
    )
    SELECT dow, hour,
           CASE WHEN players >= greatest(coalesce(p_k, 10), 10) THEN players END,
           CASE WHEN players >= greatest(coalesce(p_k, 10), 10) THEN opens END
      FROM agg
     ORDER BY gs, dow NULLS FIRST, hour NULLS FIRST
$$;
REVOKE ALL ON FUNCTION app_private.studio_insights_hours(date, date, int) FROM PUBLIC;

-- A studio's own games against their category. For each game in p_own and each
-- metric: the game's figure (NULL under p_k players), the median of the other
-- games of the category that reach p_k players, how many such peers there are,
-- and the game's percentile among them (share of peers below it, ties count
-- half). Median and percentile are NULL with fewer than 3 peers.
CREATE OR REPLACE FUNCTION app_private.studio_insights_rank(p_own text[], p_slugs text[], p_cats text[], p_from date, p_to date, p_k int DEFAULT 10)
RETURNS TABLE (
    slug       text,
    category   text,
    metric     text,
    value      numeric,
    peers      int,
    median     numeric,
    percentile int
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH g AS (
        SELECT * FROM app_private.studio_insights_games(p_slugs, p_cats, p_from, p_to, p_k)
    ),
    long AS (
        SELECT g.slug, g.category, x.metric, x.value, (g.players IS NOT NULL) AS enough
          FROM g
         CROSS JOIN LATERAL (VALUES
             ('players', g.players::numeric),
             ('sessions', g.sessions::numeric),
             ('minutesPerPlayer', g.minutes_pp),
             ('d1Pct', g.d1_pct::numeric),
             ('d7Pct', g.d7_pct::numeric)
         ) AS x(metric, value)
    ),
    own AS (SELECT l.* FROM long l WHERE l.slug = ANY (p_own)),
    cmp AS (
        SELECT o.slug, o.category, o.metric, o.value,
               count(p.value)::int AS peers,
               percentile_cont(0.5) WITHIN GROUP (ORDER BY p.value) AS median,
               count(*) FILTER (WHERE p.value < o.value) AS below,
               count(*) FILTER (WHERE p.value = o.value) AS ties
          FROM own o
          LEFT JOIN long p ON p.category = o.category AND p.metric = o.metric AND p.slug <> o.slug
                          AND p.enough AND p.value IS NOT NULL AND NOT (p.slug = ANY (p_own))
         GROUP BY o.slug, o.category, o.metric, o.value
    )
    SELECT slug, category, metric, value, peers,
           CASE WHEN peers >= 3 THEN round(median::numeric, 1) END,
           CASE WHEN peers >= 3 AND value IS NOT NULL THEN round(100.0 * (below + 0.5 * ties) / peers)::int END
      FROM cmp
     ORDER BY slug, metric
$$;
REVOKE ALL ON FUNCTION app_private.studio_insights_rank(text[], text[], text[], date, date, int) FROM PUBLIC;
