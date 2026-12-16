-- S1 · Group planet progress (design v5 N2–N8, N11; docs/nghiep-vu/14-hanh-tinh-nhom.md).
--
-- Every group is a planet that grows when the whole group reaches its weekly
-- goal. XP comes from the existing "XpLedgerEntry" (no new kind of points);
-- the app caps each member at 60 XP a day per group and writes the result here.
--
--  - "FriendGroupMember"."role": adds DEPUTY, at most two per group.
--  - "FriendGroup"."planetGreeting": the line visitors read (N10, N11).
--  - "GroupPlanetWeek": one row per group and week (Monday, Vietnam time):
--    the goal fixed when the week starts, the XP the group gave and when the
--    goal was reached. "FriendGroup"."planetXp" is the sum of "xp";
--    "planetLevel" is 1 + the weeks that reached their goal.
--  - "GroupPlanetLevelUp": the credit line of each level (who, how much, how fast).
--  - "GroupPlanetLog": who changed what on the planet, readable by the whole group.

-- 1. Deputies.
ALTER TABLE "FriendGroupMember" DROP CONSTRAINT "FriendGroupMember_role_check";
ALTER TABLE "FriendGroupMember" ADD CONSTRAINT "FriendGroupMember_role_check" CHECK ("role" IN ('OWNER', 'DEPUTY', 'MEMBER'));

CREATE OR REPLACE FUNCTION app_private.friend_group_deputy_cap() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF NEW."role" = 'DEPUTY' AND (
        SELECT count(*) FROM public."FriendGroupMember" m
        WHERE m."groupId" = NEW."groupId" AND m."role" = 'DEPUTY' AND m."playerId" <> NEW."playerId"
    ) >= 2 THEN
        RAISE EXCEPTION 'a group has at most two deputies' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.friend_group_deputy_cap() FROM PUBLIC;

CREATE TRIGGER "FriendGroupMember_deputy_cap"
    BEFORE INSERT OR UPDATE OF "role" ON "FriendGroupMember"
    FOR EACH ROW WHEN (NEW."role" = 'DEPUTY')
    EXECUTE FUNCTION app_private.friend_group_deputy_cap();

-- 2. Greeting: one line, 120 characters.
ALTER TABLE "FriendGroup"
    ADD COLUMN "planetGreeting" VARCHAR(120),
    ADD CONSTRAINT "FriendGroup_planetGreeting_check" CHECK ("planetGreeting" IS NULL OR "planetGreeting" !~ '[\r\n]');

-- 3. Weekly goal.
CREATE TABLE "GroupPlanetWeek" (
    "groupId"       UUID        NOT NULL,
    "weekStart"     DATE        NOT NULL, -- Monday, Vietnam time
    "goal"          INTEGER     NOT NULL,
    "activePlayers" SMALLINT    NOT NULL DEFAULT 0, -- members who played the week before
    "xp"            INTEGER     NOT NULL DEFAULT 0,
    "reachedAt"     TIMESTAMPTZ,
    "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupPlanetWeek_pkey" PRIMARY KEY ("groupId", "weekStart"),
    CONSTRAINT "GroupPlanetWeek_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupPlanetWeek_goal_check" CHECK ("goal" >= 500),
    CONSTRAINT "GroupPlanetWeek_active_check" CHECK ("activePlayers" BETWEEN 0 AND 50),
    CONSTRAINT "GroupPlanetWeek_xp_check" CHECK ("xp" >= 0),
    CONSTRAINT "GroupPlanetWeek_monday_check" CHECK (EXTRACT(ISODOW FROM "weekStart") = 1),
    CONSTRAINT "GroupPlanetWeek_reached_check" CHECK ("reachedAt" IS NULL OR "xp" >= "goal")
);

-- 4. Level-ups.
CREATE TABLE "GroupPlanetLevelUp" (
    "groupId"      UUID        NOT NULL,
    "level"        SMALLINT    NOT NULL,
    "weekStart"    DATE        NOT NULL,
    "xp"           INTEGER     NOT NULL,
    "contributors" SMALLINT    NOT NULL,
    "days"         SMALLINT    NOT NULL, -- days from Monday until the goal was reached
    "reachedAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupPlanetLevelUp_pkey" PRIMARY KEY ("groupId", "level"),
    CONSTRAINT "GroupPlanetLevelUp_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupPlanetLevelUp_level_check" CHECK ("level" BETWEEN 2 AND 99),
    CONSTRAINT "GroupPlanetLevelUp_numbers_check" CHECK ("xp" >= 0 AND "contributors" BETWEEN 0 AND 50 AND "days" BETWEEN 1 AND 7)
);
-- One level per week.
CREATE UNIQUE INDEX "GroupPlanetLevelUp_week_key" ON "GroupPlanetLevelUp"("groupId", "weekStart");

-- 5. Change log: nickname at the time, never a real name or email.
CREATE TABLE "GroupPlanetLog" (
    "id"        BIGSERIAL   NOT NULL,
    "groupId"   UUID        NOT NULL,
    "playerId"  UUID,
    "nickname"  VARCHAR(24) NOT NULL DEFAULT '',
    "action"    VARCHAR(16) NOT NULL,
    "detail"    VARCHAR(160) NOT NULL DEFAULT '',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "GroupPlanetLog_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "GroupPlanetLog_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GroupPlanetLog_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "GroupPlanetLog_action_check" CHECK ("action" IN (
        'BORN', 'MOVED', 'THEME', 'GREETING', 'MAP_ON', 'MAP_OFF', 'DEPUTY_ADD', 'DEPUTY_REMOVE', 'LEVEL_UP', 'NAME'))
);
CREATE INDEX "idx_group_planet_log_group" ON "GroupPlanetLog"("groupId", "createdAt" DESC);

ALTER TABLE "GroupPlanetWeek" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupPlanetLevelUp" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupPlanetLog" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "GroupPlanetWeek", "GroupPlanetLevelUp", "GroupPlanetLog" FROM anon, authenticated;
REVOKE ALL ON SEQUENCE "GroupPlanetLog_id_seq" FROM anon, authenticated;
