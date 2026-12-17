-- S9 · Xưởng hành tinh (docs/nghiep-vu/22-xuong-hanh-tinh.md): the 3D Pocket World of
-- each group, with every menu, tool, theme and new planet locked until the group's XP
-- ("FriendGroup"."planetXp") reaches its price (src/lib/planet/unlocks.ts). The app checks
-- the prices before every write; the database keeps the shapes and sizes honest.
--
--  - "GroupPlanetWorld": one row per group. "world" is the saved terrarium: name, theme,
--    time of day and the list of tool taps replayed on load (src/lib/planet/workshop.ts),
--    at most 64 KiB. "rev" goes up by one on every save, so two members saving at once
--    cannot overwrite each other without noticing.
--  - "GroupSpacePlanet": the planets a group placed in the X·Y·Z space around its own,
--    at most six (one per slot), in the same ranges the 3D scene clamps to.
--
-- Read and written only by the server (Prisma); RLS on and nothing granted to anon.

CREATE TABLE "GroupPlanetWorld" (
    "groupId"   UUID        NOT NULL,
    "world"     JSONB       NOT NULL,
    "rev"       INTEGER     NOT NULL DEFAULT 1,
    "updatedBy" UUID,
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupPlanetWorld_pkey" PRIMARY KEY ("groupId"),
    CONSTRAINT "GroupPlanetWorld_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupPlanetWorld_player_fkey" FOREIGN KEY ("updatedBy") REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GroupPlanetWorld_world_check" CHECK (jsonb_typeof("world") = 'object' AND octet_length("world"::text) <= 65536),
    CONSTRAINT "GroupPlanetWorld_rev_check" CHECK ("rev" >= 1)
);

CREATE TABLE "GroupSpacePlanet" (
    "groupId"   UUID         NOT NULL,
    "slot"      SMALLINT     NOT NULL,
    "name"      VARCHAR(24)  NOT NULL DEFAULT '',
    "x"         NUMERIC(4,2) NOT NULL,
    "y"         NUMERIC(4,2) NOT NULL,
    "z"         NUMERIC(4,2) NOT NULL,
    "radius"    NUMERIC(3,2) NOT NULL,
    "themeId"   VARCHAR(16)  NOT NULL,
    "ring"      VARCHAR(6)   NOT NULL DEFAULT 'auto',
    "seed"      SMALLINT     NOT NULL DEFAULT 1,
    "spin"      NUMERIC(3,2) NOT NULL DEFAULT 0.35,
    "orbit"     BOOLEAN      NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "GroupSpacePlanet_pkey" PRIMARY KEY ("groupId", "slot"),
    CONSTRAINT "GroupSpacePlanet_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupSpacePlanet_slot_check" CHECK ("slot" BETWEEN 1 AND 6),
    CONSTRAINT "GroupSpacePlanet_name_check" CHECK ("name" !~ '[\r\n]'),
    CONSTRAINT "GroupSpacePlanet_pos_check" CHECK ("x" BETWEEN -12 AND 12 AND "y" BETWEEN -8 AND 8 AND "z" BETWEEN -12 AND 12),
    CONSTRAINT "GroupSpacePlanet_radius_check" CHECK ("radius" BETWEEN 0.25 AND 1.5),
    CONSTRAINT "GroupSpacePlanet_theme_check" CHECK ("themeId" ~ '^[a-z_]{2,16}$'),
    CONSTRAINT "GroupSpacePlanet_ring_check" CHECK ("ring" IN ('auto', 'none', 'gold', 'ice', 'saturn', 'zodiac')),
    CONSTRAINT "GroupSpacePlanet_seed_check" CHECK ("seed" BETWEEN 1 AND 9999),
    CONSTRAINT "GroupSpacePlanet_spin_check" CHECK ("spin" BETWEEN 0 AND 2)
);

ALTER TABLE "GroupPlanetWorld" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupSpacePlanet" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "GroupPlanetWorld", "GroupSpacePlanet" FROM anon, authenticated';
    END IF;
END $$;
