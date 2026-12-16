-- 9K universe (design v5, N9/N10): hearts given to planets on the map, the
-- weekly "Hành tinh tuần" pick and reports from visitors.
-- Reads the planet columns of "FriendGroup" (20261219090000_group_planet) and
-- never writes them. Rules: docs/nghiep-vu/15-vu-tru-9k.md.

-- 1. A heart: one player, one planet, one week (Monday, Vietnam time).
--    Three per player per week; never to a group the player is in; only to a
--    planet shown on the map. The trigger locks the player row, so two tabs
--    racing for the last heart cannot both win.
CREATE TABLE "PlanetHeart" (
    "playerId"  UUID        NOT NULL,
    "weekStart" DATE        NOT NULL,
    "groupId"   UUID        NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "PlanetHeart_pkey" PRIMARY KEY ("playerId", "weekStart", "groupId"),
    CONSTRAINT "PlanetHeart_weekStart_check" CHECK (EXTRACT(ISODOW FROM "weekStart") = 1),
    CONSTRAINT "PlanetHeart_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlanetHeart_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_planet_heart_week_group" ON "PlanetHeart"("weekStart", "groupId");
CREATE INDEX "idx_planet_heart_group" ON "PlanetHeart"("groupId");

CREATE FUNCTION app_private.planet_heart_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_count int;
BEGIN
    PERFORM 1 FROM public."Player" WHERE "id" = NEW."playerId" FOR UPDATE;
    IF NOT EXISTS (
        SELECT 1 FROM public."FriendGroup" g
         WHERE g."id" = NEW."groupId" AND g."kind" = 'FRIENDS' AND g."onMap" AND g."posX" IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'planet_heart.hidden' USING ERRCODE = 'P0001';
    END IF;
    IF EXISTS (
        SELECT 1 FROM public."FriendGroupMember" m
         WHERE m."groupId" = NEW."groupId" AND m."playerId" = NEW."playerId"
    ) THEN
        RAISE EXCEPTION 'planet_heart.own' USING ERRCODE = 'P0001';
    END IF;
    SELECT count(*) INTO v_count FROM public."PlanetHeart"
     WHERE "playerId" = NEW."playerId" AND "weekStart" = NEW."weekStart";
    IF v_count >= 3 THEN
        RAISE EXCEPTION 'planet_heart.limit' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER "PlanetHeart_guard"
    BEFORE INSERT ON "PlanetHeart"
    FOR EACH ROW EXECUTE FUNCTION app_private.planet_heart_guard();

-- 2. Hành tinh tuần: the three planets with the most hearts the week before
--    "weekStart". A planet is picked at most once per calendar quarter.
CREATE TABLE "PlanetOfWeek" (
    "weekStart" DATE        NOT NULL,
    "rank"      SMALLINT    NOT NULL,
    "groupId"   UUID        NOT NULL,
    "hearts"    INTEGER     NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "PlanetOfWeek_pkey" PRIMARY KEY ("weekStart", "rank"),
    CONSTRAINT "PlanetOfWeek_rank_check" CHECK ("rank" BETWEEN 1 AND 3),
    CONSTRAINT "PlanetOfWeek_hearts_check" CHECK ("hearts" > 0),
    CONSTRAINT "PlanetOfWeek_weekStart_check" CHECK (EXTRACT(ISODOW FROM "weekStart") = 1),
    CONSTRAINT "PlanetOfWeek_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "PlanetOfWeek_week_group_key" ON "PlanetOfWeek"("weekStart", "groupId");
CREATE UNIQUE INDEX "PlanetOfWeek_quarter_key" ON "PlanetOfWeek"("groupId", (date_trunc('quarter', "weekStart"::timestamp)));

-- Picks the week once (lazily, the first time someone opens the map that
-- week). Returns how many planets were picked; 0 when the week is already
-- done or nobody gave a heart.
CREATE FUNCTION app_private.pick_planets_of_week(p_week date)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_n int;
BEGIN
    IF EXTRACT(ISODOW FROM p_week) <> 1 THEN
        RAISE EXCEPTION 'pick_planets_of_week: % is not a Monday', p_week;
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('planet_of_week:' || p_week::text));
    IF EXISTS (SELECT 1 FROM public."PlanetOfWeek" WHERE "weekStart" = p_week) THEN
        RETURN 0;
    END IF;
    INSERT INTO public."PlanetOfWeek" ("weekStart", "rank", "groupId", "hearts")
    SELECT p_week, row_number() OVER (ORDER BY c.hearts DESC, c.reached, c."groupId"), c."groupId", c.hearts
      FROM (
        SELECT h."groupId", count(*)::int AS hearts, max(h."createdAt") AS reached
          FROM public."PlanetHeart" h
          JOIN public."FriendGroup" g ON g."id" = h."groupId"
         WHERE h."weekStart" = p_week - 7
           AND g."kind" = 'FRIENDS' AND g."onMap" AND g."posX" IS NOT NULL
           AND NOT EXISTS (
               SELECT 1 FROM public."PlanetOfWeek" w
                WHERE w."groupId" = h."groupId"
                  AND date_trunc('quarter', w."weekStart"::timestamp) = date_trunc('quarter', p_week::timestamp))
         GROUP BY h."groupId"
         ORDER BY hearts DESC, reached, h."groupId"
         LIMIT 3
      ) c;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    RETURN v_n;
END;
$$;

-- 3. A visitor's report about a planet: one per player and planet, one of four
--    ready-made reasons, no free text.
CREATE TABLE "PlanetReport" (
    "groupId"   UUID        NOT NULL,
    "playerId"  UUID        NOT NULL,
    "reason"    VARCHAR(5)  NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "PlanetReport_pkey" PRIMARY KEY ("groupId", "playerId"),
    CONSTRAINT "PlanetReport_reason_check" CHECK ("reason" IN ('NAME', 'SCAM', 'ADULT', 'OTHER')),
    CONSTRAINT "PlanetReport_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PlanetReport_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_planet_report_player" ON "PlanetReport"("playerId");
CREATE INDEX "idx_planet_report_time" ON "PlanetReport"("createdAt" DESC);

ALTER TABLE "PlanetHeart"  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlanetOfWeek" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlanetReport" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON FUNCTION app_private.planet_heart_guard() FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.pick_planets_of_week(date) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "PlanetHeart", "PlanetOfWeek", "PlanetReport" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.planet_heart_guard() FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.pick_planets_of_week(date) FROM anon, authenticated';
    END IF;
END $$;
