-- P0 launchpad gates (reports/Gây quỹ và phát hành game studio.md, rows 1–5).
--
-- 1. Return thresholds: the default D1/D7 drop from 30/12 to 12/4 (CrazyGames
--    calls a D1 of 10–15% strong). The stored defaults move only if nobody
--    changed them. Genre thresholds live in code (src/lib/expert/rules.ts).
-- 2. Play time (Poki Player Fit): average play minutes per player and the
--    share of plays over 3 minutes join the soft-launch check. Expanding needs
--    one of the two, on top of the six numbers it already needed.
-- 3. SDK health: load time to G9K.ready() and crash-free plays, from the
--    game_ready / game_error events the play page records (TrackEvent; no new
--    tracking table, nothing about the player but the error kind).
-- 5. Numbered rules: a submission sent back names the G9K-n rules it breaks,
--    and each submission has a feedback thread between QA and the studio.

-- ── 1. Defaults ────────────────────────────────────────────────────────────
ALTER TABLE "ExpertLaunchDefaults" ALTER COLUMN "d1Pct" SET DEFAULT 12, ALTER COLUMN "d7Pct" SET DEFAULT 4;
UPDATE "ExpertLaunchDefaults" SET "d1Pct" = 12, "d7Pct" = 4, "updatedAt" = now()
 WHERE "id" = 1 AND "d1Pct" = 30 AND "d7Pct" = 12 AND "updatedById" IS NULL;

-- ── 2. Expanding with the play-time pair ───────────────────────────────────
-- The six single numbers must all pass. When the thresholds carry playMin or
-- over3Pct, at least one of the two must pass as well. Decisions written
-- before the pair existed have no such key and keep passing.
CREATE OR REPLACE FUNCTION app_private.expert_metrics_pass(p_metrics jsonb, p_thresholds jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT (
        SELECT bool_and(coalesce(
            jsonb_typeof(p_metrics -> k) = 'number' AND jsonb_typeof(p_thresholds -> k) = 'number'
            AND CASE WHEN k = 'loadSec' THEN (p_metrics ->> k)::numeric <= (p_thresholds ->> k)::numeric
                     ELSE (p_metrics ->> k)::numeric >= (p_thresholds ->> k)::numeric END,
            false))
        FROM unnest(ARRAY['crashFreePct', 'loadSec', 'firstRoundPct', 'likePct', 'd1Pct', 'd7Pct']) k
    ) AND (
        NOT (jsonb_typeof(p_thresholds -> 'playMin') = 'number' OR jsonb_typeof(p_thresholds -> 'over3Pct') = 'number')
        OR EXISTS (
            SELECT 1 FROM unnest(ARRAY['playMin', 'over3Pct']) k
             WHERE jsonb_typeof(p_metrics -> k) = 'number' AND jsonb_typeof(p_thresholds -> k) = 'number'
               AND (p_metrics ->> k)::numeric >= (p_thresholds ->> k)::numeric
        )
    );
$$;
REVOKE ALL ON FUNCTION app_private.expert_metrics_pass(jsonb, jsonb) FROM PUBLIC;

-- How many plays the decision saw: expanding needs 300 or more (and 7 days,
-- checked by the API from fromDay/toDay and the trial start).
ALTER TABLE "ExpertSoftLaunchDecision" ADD COLUMN "plays" INT NOT NULL DEFAULT 0;
ALTER TABLE "ExpertSoftLaunchDecision" ADD CONSTRAINT "ExpertSoftLaunchDecision_plays_check" CHECK ("plays" >= 0);
ALTER TABLE "ExpertSoftLaunchDecision" ADD CONSTRAINT "ExpertSoftLaunchDecision_sample_check"
    CHECK ("decision" <> 'EXPAND' OR "plays" >= 300) NOT VALID;

-- ── 2 + 3. Launch numbers of a list of games ───────────────────────────────
-- A play is one player opening a game on one (Vietnam) day: a PlayerGameDay
-- row, or a GAME_LOAD event that day.
--   plays            plays in the window
--   players          distinct players
--   play_min         average play minutes per player (PLAY_TIME)
--   over3_pct        % of plays with more than 3 minutes of play
--   round_median_sec median ROUND_START → ROUND_END of the same player
--   ready_n          G9K.ready() reports; ready_median_ms their median load time
--   sdk_plays        plays where the game spoke the SDK (a round, ready or an error)
--   error_plays      plays with at least one g9k:error
CREATE OR REPLACE FUNCTION app_private.game_launch_stats(p_slugs text[], p_from date, p_to date)
RETURNS TABLE (
    slug             text,
    plays            bigint,
    players          bigint,
    play_min         numeric,
    over3_pct        int,
    round_median_sec int,
    ready_n          bigint,
    ready_median_ms  int,
    sdk_plays        bigint,
    error_plays      bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH s AS (SELECT unnest(p_slugs) AS slug),
    sess AS (
        SELECT d."gameSlug" AS slug, d."playerId", d."day", d."playMs" AS ms
          FROM public."PlayerGameDay" d
         WHERE d."gameSlug" = ANY (p_slugs) AND d."day" BETWEEN p_from AND p_to
        UNION
        SELECT DISTINCT e."gameSlug", e."playerId", e."day", 0::bigint
          FROM public."PlayEvent" e
         WHERE e."type" = 'GAME_LOAD' AND e."gameSlug" = ANY (p_slugs) AND e."day" BETWEEN p_from AND p_to
           AND NOT EXISTS (SELECT 1 FROM public."PlayerGameDay" d
                            WHERE d."playerId" = e."playerId" AND d."gameSlug" = e."gameSlug" AND d."day" = e."day")
    ),
    pt AS (
        SELECT sess.slug, count(*) AS plays, count(DISTINCT sess."playerId") AS players,
               sum(sess.ms)::numeric AS ms,
               count(*) FILTER (WHERE sess.ms > 180000) AS long_plays
          FROM sess GROUP BY 1
    ),
    ev AS (
        SELECT e."gameSlug" AS slug, e."type", e."occurredAt",
               lead(e."type") OVER w AS next_type, lead(e."occurredAt") OVER w AS next_at
          FROM public."PlayEvent" e
         WHERE e."type" IN ('ROUND_START', 'ROUND_END') AND e."gameSlug" = ANY (p_slugs) AND e."day" BETWEEN p_from AND p_to
        WINDOW w AS (PARTITION BY e."playerId", e."gameSlug" ORDER BY e."occurredAt", e."id")
    ),
    rd AS (
        SELECT ev.slug, (percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM ev.next_at - ev."occurredAt")))::int AS med
          FROM ev
         WHERE ev."type" = 'ROUND_START' AND ev.next_type = 'ROUND_END' AND ev.next_at - ev."occurredAt" < interval '1 hour'
         GROUP BY 1
    ),
    tr AS (
        SELECT t."props" ->> 'gameSlug' AS slug, t."name", t."playerId", t."day",
               CASE WHEN jsonb_typeof(t."props" -> 'ms') = 'number' THEN (t."props" ->> 'ms')::numeric END AS ms
          FROM public."TrackEvent" t
         WHERE t."name" IN ('game_ready', 'game_error') AND t."day" BETWEEN p_from AND p_to
           AND t."props" ->> 'gameSlug' = ANY (p_slugs)
    ),
    rdy AS (
        SELECT tr.slug, count(*) AS n, (percentile_cont(0.5) WITHIN GROUP (ORDER BY tr.ms))::int AS med
          FROM tr WHERE tr."name" = 'game_ready' AND tr.ms BETWEEN 0 AND 3600000 GROUP BY 1
    ),
    spoke AS (
        SELECT tr.slug, tr."playerId", tr."day" FROM tr
        UNION
        SELECT e."gameSlug", e."playerId", e."day" FROM public."PlayEvent" e
         WHERE e."type" = 'ROUND_START' AND e."gameSlug" = ANY (p_slugs) AND e."day" BETWEEN p_from AND p_to
    ),
    hlth AS (
        SELECT spoke.slug, count(*) AS n,
               count(*) FILTER (WHERE EXISTS (
                   SELECT 1 FROM tr WHERE tr."name" = 'game_error' AND tr.slug = spoke.slug
                      AND tr."playerId" = spoke."playerId" AND tr."day" = spoke."day")) AS bad
          FROM spoke GROUP BY 1
    )
    SELECT s.slug,
           coalesce(pt.plays, 0),
           coalesce(pt.players, 0),
           CASE WHEN coalesce(pt.players, 0) > 0 THEN round(pt.ms / pt.players / 60000.0, 1) END,
           CASE WHEN coalesce(pt.plays, 0) > 0 THEN round(100.0 * pt.long_plays / pt.plays)::int END,
           rd.med,
           coalesce(rdy.n, 0),
           rdy.med,
           coalesce(hlth.n, 0),
           coalesce(hlth.bad, 0)
      FROM s
      LEFT JOIN pt ON pt.slug = s.slug
      LEFT JOIN rd ON rd.slug = s.slug
      LEFT JOIN rdy ON rdy.slug = s.slug
      LEFT JOIN hlth ON hlth.slug = s.slug
$$;
REVOKE ALL ON FUNCTION app_private.game_launch_stats(text[], date, date) FROM PUBLIC;

-- ── 5. Numbered rules and the feedback thread ──────────────────────────────
-- Rule numbers the last "changes" or "reject" cited (src/lib/studio/game-rules.ts).
ALTER TABLE "GameSubmission" ADD COLUMN "ruleCodes" VARCHAR(8)[] NOT NULL DEFAULT '{}';
ALTER TABLE "GameSubmission" ADD CONSTRAINT "GameSubmission_ruleCodes_check" CHECK (
    cardinality("ruleCodes") <= 12
    AND array_to_string("ruleCodes", ',') ~ '^(G9K-[1-9][0-9]?(,G9K-[1-9][0-9]?)*)?$'
);
-- Sending a game back always says which rule. Rows sent back before this
-- migration keep their plain note (NOT VALID), any new verdict must cite one.
ALTER TABLE "GameSubmission" ADD CONSTRAINT "GameSubmission_ruleCodes_verdict_check"
    CHECK ("status" NOT IN ('CHANGES', 'REJECTED') OR cardinality("ruleCodes") > 0) NOT VALID;

CREATE TABLE "SubmissionMessage" (
    "id"           UUID          NOT NULL DEFAULT gen_random_uuid(),
    "submissionId" UUID          NOT NULL,
    "authorId"     UUID,
    "side"         VARCHAR(6)    NOT NULL,
    "kind"         VARCHAR(8)    NOT NULL DEFAULT 'NOTE',
    "body"         VARCHAR(2000) NOT NULL,
    "ruleCodes"    VARCHAR(8)[]  NOT NULL DEFAULT '{}',
    "createdAt"    TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT "SubmissionMessage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SubmissionMessage_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "GameSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SubmissionMessage_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SubmissionMessage_side_check" CHECK ("side" IN ('STUDIO', 'TEAM')),
    -- NOTE: a message; VERDICT: QA sent the game back; RESUBMIT: the studio sent a new version.
    CONSTRAINT "SubmissionMessage_kind_check" CHECK ("kind" IN ('NOTE', 'VERDICT', 'RESUBMIT')),
    CONSTRAINT "SubmissionMessage_kind_side_check" CHECK (("kind" <> 'VERDICT' OR "side" = 'TEAM') AND ("kind" <> 'RESUBMIT' OR "side" = 'STUDIO')),
    CONSTRAINT "SubmissionMessage_body_check" CHECK (char_length(btrim("body")) BETWEEN 1 AND 2000),
    CONSTRAINT "SubmissionMessage_rules_check" CHECK (
        cardinality("ruleCodes") <= 12
        AND array_to_string("ruleCodes", ',') ~ '^(G9K-[1-9][0-9]?(,G9K-[1-9][0-9]?)*)?$'
        AND ("kind" <> 'VERDICT' OR cardinality("ruleCodes") > 0)
        AND ("side" = 'TEAM' OR cardinality("ruleCodes") = 0)
    )
);
CREATE INDEX "idx_submission_message_thread" ON "SubmissionMessage"("submissionId", "createdAt");
CREATE INDEX "idx_submission_message_author" ON "SubmissionMessage"("authorId");
ALTER TABLE "SubmissionMessage" ENABLE ROW LEVEL SECURITY;
