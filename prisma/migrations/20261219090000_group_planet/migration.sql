-- Group planet core (design v5, N3/N7/N9/N11): every group is a planet with a
-- theme, a level, weekly XP and a place in the 9K universe. Shared by the
-- group pages, the universe map and the storyline; each of those adds its own
-- tables in its own migration.
--
-- "planetTheme": NULL means the theme picked from the group id (src/lib/planet/themes.ts).
-- "posX/posY/posZ": set once when the planet is born, random and unique;
--   "posChangedAt" records the one change allowed in the first 24 hours.
-- "onMap": friend groups only, off by default; a family group never shows.

ALTER TABLE "FriendGroup"
    ADD COLUMN "planetTheme"  VARCHAR(16),
    ADD COLUMN "planetLevel"  SMALLINT    NOT NULL DEFAULT 1,
    ADD COLUMN "planetXp"     INTEGER     NOT NULL DEFAULT 0,
    ADD COLUMN "posX"         SMALLINT,
    ADD COLUMN "posY"         SMALLINT,
    ADD COLUMN "posZ"         SMALLINT,
    ADD COLUMN "posChangedAt" TIMESTAMPTZ,
    ADD COLUMN "onMap"        BOOLEAN     NOT NULL DEFAULT false,
    ADD CONSTRAINT "FriendGroup_planetTheme_check" CHECK ("planetTheme" IS NULL OR "planetTheme" ~ '^[a-z_]{2,16}$'),
    ADD CONSTRAINT "FriendGroup_planetLevel_check" CHECK ("planetLevel" BETWEEN 1 AND 99),
    ADD CONSTRAINT "FriendGroup_planetXp_check"    CHECK ("planetXp" >= 0),
    -- All three coordinates or none, inside the -99..99 cube; the centre
    -- (radius under 9) is kept for Game9K's own planets.
    ADD CONSTRAINT "FriendGroup_pos_check" CHECK (
        ("posX" IS NULL AND "posY" IS NULL AND "posZ" IS NULL)
        OR ("posX" IS NOT NULL AND "posY" IS NOT NULL AND "posZ" IS NOT NULL
            AND "posX" BETWEEN -99 AND 99 AND "posY" BETWEEN -99 AND 99 AND "posZ" BETWEEN -99 AND 99
            AND "posX" * "posX" + "posY" * "posY" + "posZ" * "posZ" >= 81)),
    ADD CONSTRAINT "FriendGroup_posChangedAt_check" CHECK ("posChangedAt" IS NULL OR "posX" IS NOT NULL),
    -- Children may be in a family group: it never shows on the shared map.
    ADD CONSTRAINT "FriendGroup_onMap_check" CHECK (NOT ("onMap" AND "kind" = 'FAMILY'));

-- One planet per point.
CREATE UNIQUE INDEX "FriendGroup_pos_key" ON "FriendGroup"("posX", "posY", "posZ") WHERE "posX" IS NOT NULL;
-- The map lists only planets shown on it.
CREATE INDEX "idx_friend_group_on_map" ON "FriendGroup"("planetLevel" DESC) WHERE "onMap";
