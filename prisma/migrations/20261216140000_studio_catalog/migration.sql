-- E2 (spec 04): games approved from the studio portal join the arcade.
-- The built-in catalogue stays a JSON file; studio games live here, with a
-- slug "st-xxxxxxxx" so a lookup knows which side to read. Each one also gets
-- a GameCuration row (TRIAL) at approval, so the nightly Q covers it.
-- game_raw_stats() feeds the studio dashboard (/studio/games/[slug]).

ALTER TABLE "GameSubmission"
    ADD COLUMN "imageUrl" VARCHAR(500),
    ADD COLUMN "gameSlug" VARCHAR(64),
    ADD CONSTRAINT "GameSubmission_image_check" CHECK ("imageUrl" IS NULL OR "imageUrl" LIKE 'https://%'),
    ADD CONSTRAINT "GameSubmission_gameSlug_key" UNIQUE ("gameSlug");

CREATE TABLE "CatalogGame" (
    "slug"           VARCHAR(64)  NOT NULL,
    "submissionId"   UUID,
    "studioId"       UUID,
    "title"          VARCHAR(80)  NOT NULL,
    "url"            VARCHAR(500) NOT NULL,
    "image"          VARCHAR(500) NOT NULL DEFAULT '',
    "description"    VARCHAR(500) NOT NULL,
    "category"       VARCHAR(20)  NOT NULL,
    "orientation"    VARCHAR(10)  NOT NULL DEFAULT 'BOTH',
    "active"         BOOLEAN      NOT NULL DEFAULT true,
    "trialStartedAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "trialEndsAt"    TIMESTAMPTZ  NOT NULL,
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "CatalogGame_pkey" PRIMARY KEY ("slug"),
    CONSTRAINT "CatalogGame_submissionId_key" UNIQUE ("submissionId"),
    CONSTRAINT "CatalogGame_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "GameSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CatalogGame_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CatalogGame_slug_check" CHECK ("slug" ~ '^st-[a-z0-9]{8}$'),
    CONSTRAINT "CatalogGame_url_check" CHECK ("url" LIKE 'https://%'),
    CONSTRAINT "CatalogGame_image_check" CHECK ("image" = '' OR "image" LIKE 'https://%'),
    CONSTRAINT "CatalogGame_category_check" CHECK ("category" <> 'cards'),
    CONSTRAINT "CatalogGame_orientation_check" CHECK ("orientation" IN ('PORTRAIT', 'LANDSCAPE', 'BOTH')),
    CONSTRAINT "CatalogGame_trial_check" CHECK ("trialEndsAt" > "trialStartedAt")
);
CREATE INDEX "idx_catalog_game_studio" ON "CatalogGame"("studioId");

ALTER TABLE "CatalogGame" ENABLE ROW LEVEL SECURITY;

-- Raw numbers per game over Vietnam days [p_from, p_to]: loads, share of
-- timed loads under 5 s, players, rounds, minutes per player, D1 return of
-- first-time players (first day before p_to), and share links made.
CREATE OR REPLACE FUNCTION app_private.game_raw_stats(p_slugs text[], p_from date, p_to date)
RETURNS TABLE (
    slug       text,
    loads      bigint,
    fast_pct   int,
    players    bigint,
    rounds     bigint,
    minutes_pp numeric,
    d1_pct     int,
    shares     bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH s AS (SELECT unnest(p_slugs) AS slug),
    ld AS (
        SELECT "gameSlug" AS slug, count(*) AS n,
               count("durationMs") AS timed,
               count(*) FILTER (WHERE "durationMs" <= 5000) AS fast
          FROM public."PlayEvent"
         WHERE "type" = 'GAME_LOAD' AND "gameSlug" = ANY (p_slugs) AND "day" BETWEEN p_from AND p_to
         GROUP BY 1
    ),
    pd AS (
        SELECT "gameSlug" AS slug, count(DISTINCT "playerId") AS players,
               sum("rounds")::bigint AS rounds, sum("playMs")::numeric AS ms
          FROM public."PlayerGameDay"
         WHERE "gameSlug" = ANY (p_slugs) AND "day" BETWEEN p_from AND p_to
         GROUP BY 1
    ),
    nb AS (
        SELECT st."gameSlug" AS slug, st."playerId",
               (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS first_day
          FROM public."PlayerGameStat" st
         WHERE st."gameSlug" = ANY (p_slugs)
           AND (st."firstPlayedAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN p_from AND p_to - 1
    ),
    d1 AS (
        SELECT nb.slug,
               round(100.0 * count(*) FILTER (WHERE EXISTS (
                   SELECT 1 FROM public."PlayerGameDay" d
                    WHERE d."playerId" = nb."playerId" AND d."gameSlug" = nb.slug AND d."day" = nb.first_day + 1
               )) / count(*))::int AS pct
          FROM nb
         GROUP BY 1
    ),
    sh AS (
        SELECT "gameSlug" AS slug, count(*) AS n
          FROM public."ShareLink"
         WHERE "gameSlug" = ANY (p_slugs)
           AND "createdAt" >= (p_from::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
           AND "createdAt" <  ((p_to + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
         GROUP BY 1
    )
    SELECT s.slug,
           coalesce(ld.n, 0),
           CASE WHEN coalesce(ld.timed, 0) > 0 THEN round(100.0 * ld.fast / ld.timed)::int END,
           coalesce(pd.players, 0),
           coalesce(pd.rounds, 0),
           CASE WHEN coalesce(pd.players, 0) > 0 THEN round(pd.ms / pd.players / 60000.0, 1) END,
           d1.pct,
           coalesce(sh.n, 0)
      FROM s
      LEFT JOIN ld ON ld.slug = s.slug
      LEFT JOIN pd ON pd.slug = s.slug
      LEFT JOIN d1 ON d1.slug = s.slug
      LEFT JOIN sh ON sh.slug = s.slug
$$;
REVOKE ALL ON FUNCTION app_private.game_raw_stats(text[], date, date) FROM PUBLIC;
