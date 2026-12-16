-- Family groups: their own menu, parents who can follow a child's play time,
-- and games sent from one family member to another.

-- 1. A group is a friend group or a family group.
ALTER TABLE "FriendGroup"
    ADD COLUMN "kind" VARCHAR(7) NOT NULL DEFAULT 'FRIENDS',
    ADD CONSTRAINT "FriendGroup_kind_check" CHECK ("kind" IN ('FRIENDS', 'FAMILY'));
-- Groups moved over from the old family corner carry this name.
UPDATE "FriendGroup" SET "kind" = 'FAMILY' WHERE "name" = 'Gia đình';

-- 2. "guardian": set by the group's owner, adults only (checked in the app).
--    "guided": the under-18 member lets the guardians see play time and set
--    "dailyMinutes"; off until that member turns it on, and theirs to turn off.
ALTER TABLE "FriendGroupMember"
    ADD COLUMN "guardian"     BOOLEAN  NOT NULL DEFAULT false,
    ADD COLUMN "guided"       BOOLEAN  NOT NULL DEFAULT false,
    ADD COLUMN "dailyMinutes" SMALLINT,
    ADD CONSTRAINT "FriendGroupMember_dailyMinutes_check" CHECK ("dailyMinutes" IS NULL OR "dailyMinutes" IN (30, 60, 90, 120, 180)),
    ADD CONSTRAINT "FriendGroupMember_guardian_guided_check" CHECK (NOT ("guardian" AND "guided"));

-- 3. A game one family member sends to another. No free text: "note" is one of
--    four ready-made lines. Leaving the group removes what was sent either way.
CREATE TABLE "FamilyGameGift" (
    "id"           UUID        NOT NULL DEFAULT gen_random_uuid(),
    "groupId"      UUID        NOT NULL,
    "fromPlayerId" UUID        NOT NULL,
    "toPlayerId"   UUID        NOT NULL,
    "gameSlug"     VARCHAR(64) NOT NULL,
    "note"         VARCHAR(8)  NOT NULL DEFAULT 'TRY',
    "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
    "closedAt"     TIMESTAMPTZ, -- the receiver played it or put it away
    CONSTRAINT "FamilyGameGift_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FamilyGameGift_note_check" CHECK ("note" IN ('TRY', 'TOGETHER', 'BEAT', 'RELAX')),
    CONSTRAINT "FamilyGameGift_other_check" CHECK ("fromPlayerId" <> "toPlayerId"),
    CONSTRAINT "FamilyGameGift_from_fkey" FOREIGN KEY ("groupId", "fromPlayerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FamilyGameGift_to_fkey" FOREIGN KEY ("groupId", "toPlayerId") REFERENCES "FriendGroupMember"("groupId", "playerId") ON DELETE CASCADE ON UPDATE CASCADE
);
-- The same game waits at most once per person in a group.
CREATE UNIQUE INDEX "FamilyGameGift_one_open" ON "FamilyGameGift"("groupId", "toPlayerId", "gameSlug") WHERE "closedAt" IS NULL;
CREATE INDEX "idx_family_gift_to" ON "FamilyGameGift"("toPlayerId", "createdAt" DESC);
CREATE INDEX "idx_family_gift_from" ON "FamilyGameGift"("groupId", "fromPlayerId", "createdAt" DESC);

ALTER TABLE "FamilyGameGift" ENABLE ROW LEVEL SECURITY;
