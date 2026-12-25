-- Storyline (design v5, T1/T2; docs/nghiep-vu/16-mach-truyen.md).
-- Chapter texts live in src/data/story (no table): a chapter opens when the
-- group's "planetLevel" reaches it. These tables hold what members did with
-- the story and the group Tết goal: read marks, festival days, the group
-- reward (lanterns on the planet) and the badges members keep.
-- Server-only (Prisma): RLS on, no policy.

-- 1. A member read a chapter of a group's story ("Mới" until then).
CREATE TABLE "StoryChapterRead" (
    "playerId" UUID        NOT NULL,
    "groupId"  UUID        NOT NULL,
    "chapter"  SMALLINT    NOT NULL,
    "readAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "StoryChapterRead_pkey" PRIMARY KEY ("playerId", "groupId", "chapter"),
    CONSTRAINT "StoryChapterRead_chapter_check" CHECK ("chapter" BETWEEN 1 AND 99),
    CONSTRAINT "StoryChapterRead_member_fkey" FOREIGN KEY ("groupId", "playerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_story_read_group" ON "StoryChapterRead"("groupId");

-- 2. One festival day of a group: how many members played the day's game,
--    out of how many, and whether that was at least half. A met day stays met.
CREATE TABLE "StoryFestivalDay" (
    "groupId"   UUID        NOT NULL,
    "festival"  VARCHAR(40) NOT NULL,
    "day"       DATE        NOT NULL,
    "players"   SMALLINT    NOT NULL DEFAULT 0,
    "members"   SMALLINT    NOT NULL DEFAULT 0,
    "met"       BOOLEAN     NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "StoryFestivalDay_pkey" PRIMARY KEY ("groupId", "festival", "day"),
    CONSTRAINT "StoryFestivalDay_festival_check" CHECK ("festival" ~ '^[a-z0-9-]{2,40}$'),
    CONSTRAINT "StoryFestivalDay_count_check" CHECK ("players" >= 0 AND "members" >= 0 AND "players" <= "members"),
    CONSTRAINT "StoryFestivalDay_met_check" CHECK (NOT "met" OR ("members" > 0 AND 2 * "players" >= "members")),
    CONSTRAINT "StoryFestivalDay_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- A day that was met keeps its counts: a member leaving later does not undo it.
CREATE FUNCTION app_private.story_festival_day_keep_met() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF OLD."met" AND NOT NEW."met" THEN
        NEW."met" := true;
        NEW."players" := OLD."players";
        NEW."members" := OLD."members";
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION app_private.story_festival_day_keep_met() FROM PUBLIC;
CREATE TRIGGER "story_festival_day_keep_met" BEFORE UPDATE ON "StoryFestivalDay"
    FOR EACH ROW EXECUTE FUNCTION app_private.story_festival_day_keep_met();

-- 3. The group reached the festival goal: lanterns on its planet until "lanternUntil".
CREATE TABLE "StoryFestivalReward" (
    "groupId"      UUID        NOT NULL,
    "festival"     VARCHAR(40) NOT NULL,
    "metDays"      SMALLINT    NOT NULL,
    "earnedAt"     TIMESTAMPTZ NOT NULL DEFAULT now(),
    "lanternUntil" DATE        NOT NULL,
    CONSTRAINT "StoryFestivalReward_pkey" PRIMARY KEY ("groupId", "festival"),
    CONSTRAINT "StoryFestivalReward_festival_check" CHECK ("festival" ~ '^[a-z0-9-]{2,40}$'),
    CONSTRAINT "StoryFestivalReward_metDays_check" CHECK ("metDays" BETWEEN 1 AND 366),
    CONSTRAINT "StoryFestivalReward_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 4. A badge a member earned with a group; it stays with the player after
--    they leave (or the group is deleted). One of each badge per player.
CREATE TABLE "StoryBadge" (
    "playerId" UUID        NOT NULL,
    "badge"    VARCHAR(32) NOT NULL,
    "groupId"  UUID,
    "earnedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "StoryBadge_pkey" PRIMARY KEY ("playerId", "badge"),
    CONSTRAINT "StoryBadge_badge_check" CHECK ("badge" ~ '^[a-z0-9_]{2,32}$'),
    CONSTRAINT "StoryBadge_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "StoryBadge_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE "StoryChapterRead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StoryFestivalDay" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StoryFestivalReward" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StoryBadge" ENABLE ROW LEVEL SECURITY;
