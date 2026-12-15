-- E5 Growth report: K, strict K, share funnel by channel, D1/D7/D30 by source and by first game.
-- Read-only; computed on demand for the admin page. Weeks are Vietnam weeks (Monday 00:00).
CREATE OR REPLACE FUNCTION app_private.growth_report(p_now timestamptz, p_weeks integer)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
WITH params AS (
    SELECT (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS today,
           date_trunc('week', (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)::date AS this_week
),
weeks AS (
    SELECT (pr.this_week - 7 * g)::date AS wk
      FROM params pr, generate_series(0, greatest(1, least(p_weeks, 26)) - 1) g
),
wk_bounds AS (
    SELECT wk,
           (wk::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AS t0,
           ((wk + 7)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AS t1
      FROM weeks
),
weekly AS (
    SELECT b.wk,
           (SELECT count(DISTINCT d."playerId") FROM public."PlayerDay" d
              JOIN public."Player" p ON p."id" = d."playerId" AND p."status" <> 'MERGED'
             WHERE d."day" >= b.wk AND d."day" < b.wk + 7) AS active,
           (SELECT count(*) FROM public."TrackEvent" e
             WHERE e."name" = 'share_click' AND e."day" >= b.wk AND e."day" < b.wk + 7) AS share_clicks,
           (SELECT count(*) FROM public."Referral" r
             WHERE r."firstPlayAt" >= b.t0 AND r."firstPlayAt" < b.t1) AS first_plays,
           (SELECT count(*) FROM public."Referral" r
             WHERE r."firstPlayAt" >= b.t0 AND r."firstPlayAt" < b.t1 AND r."status" = 'QUALIFIED') AS qualified
      FROM wk_bounds b
),
recent AS (
    SELECT min(t0) AS t0, min(wk) AS wk0 FROM wk_bounds
),
chan_clicks AS (
    SELECT coalesce(e."props"->>'channel', 'unknown') AS channel, count(*) AS clicks
      FROM public."TrackEvent" e, recent
     WHERE e."name" = 'share_click' AND e."day" >= recent.wk0
     GROUP BY 1
),
chan_links AS (
    SELECT s."channel", count(*) AS links, coalesce(sum(s."openCount"), 0) AS opens
      FROM public."ShareLink" s, recent
     WHERE s."createdAt" >= recent.t0
     GROUP BY 1
),
chan_refs AS (
    SELECT s."channel",
           count(*) FILTER (WHERE r."firstPlayAt" IS NOT NULL) AS first_plays,
           count(*) FILTER (WHERE r."status" = 'QUALIFIED') AS qualified
      FROM public."Referral" r
      JOIN public."ShareLink" s ON s."code" = r."shareCode", recent
     WHERE r."visitedAt" >= recent.t0
     GROUP BY 1
),
channels AS (
    SELECT c AS channel,
           coalesce(cc.clicks, 0) AS clicks, coalesce(cl.links, 0) AS links, coalesce(cl.opens, 0) AS opens,
           coalesce(cr.first_plays, 0) AS first_plays, coalesce(cr.qualified, 0) AS qualified
      FROM (SELECT channel AS c FROM chan_clicks UNION SELECT channel FROM chan_links UNION SELECT channel FROM chan_refs) k
      LEFT JOIN chan_clicks cc ON cc.channel = k.c
      LEFT JOIN chan_links cl ON cl.channel = k.c
      LEFT JOIN chan_refs cr ON cr.channel = k.c
),
cohort AS (
    SELECT p."id",
           (p."createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS born,
           CASE WHEN EXISTS (SELECT 1 FROM public."Referral" r WHERE r."inviteePlayerId" = p."id") THEN 'link' ELSE 'direct' END AS source,
           (SELECT g."gameSlug" FROM public."PlayerGameDay" g WHERE g."playerId" = p."id" ORDER BY g."day", g."gameSlug" LIMIT 1) AS first_game
      FROM public."Player" p, params pr
     WHERE p."status" <> 'MERGED'
       AND (p."createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date >= pr.today - 90
       AND (p."createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date < pr.today
),
returns AS (
    SELECT c.*,
           (c.born + 1 < pr.today) AS e1, (c.born + 7 < pr.today) AS e7, (c.born + 30 < pr.today) AS e30,
           EXISTS (SELECT 1 FROM public."PlayerDay" d WHERE d."playerId" = c."id" AND d."day" = c.born + 1) AS r1,
           EXISTS (SELECT 1 FROM public."PlayerDay" d WHERE d."playerId" = c."id" AND d."day" = c.born + 7) AS r7,
           EXISTS (SELECT 1 FROM public."PlayerDay" d WHERE d."playerId" = c."id" AND d."day" = c.born + 30) AS r30
      FROM cohort c, params pr
),
by_source AS (
    SELECT source AS key, count(*) AS players,
           count(*) FILTER (WHERE e1) AS n1, count(*) FILTER (WHERE e1 AND r1) AS d1,
           count(*) FILTER (WHERE e7) AS n7, count(*) FILTER (WHERE e7 AND r7) AS d7,
           count(*) FILTER (WHERE e30) AS n30, count(*) FILTER (WHERE e30 AND r30) AS d30
      FROM returns GROUP BY source
),
by_game AS (
    SELECT first_game AS key, count(*) AS players,
           count(*) FILTER (WHERE e1) AS n1, count(*) FILTER (WHERE e1 AND r1) AS d1,
           count(*) FILTER (WHERE e7) AS n7, count(*) FILTER (WHERE e7 AND r7) AS d7,
           count(*) FILTER (WHERE e30) AS n30, count(*) FILTER (WHERE e30 AND r30) AS d30
      FROM returns WHERE first_game IS NOT NULL
     GROUP BY first_game ORDER BY count(*) DESC, first_game LIMIT 15
)
SELECT jsonb_build_object(
    'today', (SELECT today FROM params),
    'weeks', coalesce((SELECT jsonb_agg(jsonb_build_object(
                 'week', w.wk, 'active', w.active, 'shareClicks', w.share_clicks,
                 'firstPlays', w.first_plays, 'qualified', w.qualified) ORDER BY w.wk DESC) FROM weekly w), '[]'::jsonb),
    'channels', coalesce((SELECT jsonb_agg(jsonb_build_object(
                 'channel', c.channel, 'clicks', c.clicks, 'links', c.links, 'opens', c.opens,
                 'firstPlays', c.first_plays, 'qualified', c.qualified) ORDER BY c.clicks DESC, c.channel) FROM channels c), '[]'::jsonb),
    'retentionBySource', coalesce((SELECT jsonb_agg(to_jsonb(s) ORDER BY s.key) FROM by_source s), '[]'::jsonb),
    'retentionByGame', coalesce((SELECT jsonb_agg(to_jsonb(g) ORDER BY g.players DESC, g.key) FROM by_game g), '[]'::jsonb)
);
$$;

REVOKE ALL ON FUNCTION app_private.growth_report(timestamptz, integer) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.growth_report(timestamptz, integer) FROM anon, authenticated';
    END IF;
END $$;
