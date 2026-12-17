-- H1 · Hành trình Hệ Mặt Trời (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4, 4a, 5, 13).
--
-- "JourneyStage": one row per ship and stage. A ship is a group ("groupId") or a player
-- travelling alone ("playerId"), never both. Stages run 1..10 in the same order for every
-- ship (src/lib/journey/stages.ts): a stage row can only be opened once the stage before it
-- is complete, and a completed row never changes again, so a collected planet is never lost.
--
--  - "xpAtStart": the ship's journey XP when the stage opened; progress = XP now − xpAtStart.
--  - "target", "memberCount": written when the stage completes (XP a person × members,
--    counted 2..6 for a group, 1 alone), so a stamp keeps the numbers it was earned with.
--
-- Read and written only by the server (Prisma); RLS on and nothing granted to anon.

CREATE TABLE "JourneyStage" (
    "id"          BIGSERIAL   NOT NULL,
    "groupId"     UUID,
    "playerId"    UUID,
    "stage"       SMALLINT    NOT NULL,
    "xpAtStart"   INTEGER     NOT NULL DEFAULT 0,
    "startedAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    "completedAt" TIMESTAMPTZ,
    "target"      INTEGER,
    "memberCount" SMALLINT,
    CONSTRAINT "JourneyStage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "JourneyStage_group_fkey" FOREIGN KEY ("groupId") REFERENCES "FriendGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JourneyStage_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JourneyStage_ship_check" CHECK (num_nonnulls("groupId", "playerId") = 1),
    CONSTRAINT "JourneyStage_stage_check" CHECK ("stage" BETWEEN 1 AND 10),
    CONSTRAINT "JourneyStage_xp_check" CHECK ("xpAtStart" >= 0),
    CONSTRAINT "JourneyStage_done_check" CHECK (
        ("completedAt" IS NULL AND "target" IS NULL AND "memberCount" IS NULL)
        OR ("completedAt" IS NOT NULL AND "target" IS NOT NULL AND "memberCount" IS NOT NULL
            AND "target" > 0 AND "memberCount" BETWEEN 1 AND 6
            AND ("playerId" IS NULL OR "memberCount" = 1)
            AND ("groupId" IS NULL OR "memberCount" >= 2)
            AND "completedAt" >= "startedAt")
    )
);

CREATE UNIQUE INDEX "JourneyStage_group_stage_key" ON "JourneyStage" ("groupId", "stage") WHERE "groupId" IS NOT NULL;
CREATE UNIQUE INDEX "JourneyStage_player_stage_key" ON "JourneyStage" ("playerId", "stage") WHERE "playerId" IS NOT NULL;
-- Totals per stage for /universe and the order a ship finished in ("nhóm thứ 37").
CREATE INDEX "idx_journey_stage_done" ON "JourneyStage" ("stage", "completedAt") WHERE "completedAt" IS NOT NULL;

-- Same road for everyone: stage n opens only after stage n − 1 of the same ship is complete.
CREATE FUNCTION "journey_stage_guard_insert"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW."completedAt" IS NOT NULL THEN
        RAISE EXCEPTION 'JourneyStage: a stage opens before it completes' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."stage" > 1 AND NOT EXISTS (
        SELECT 1 FROM "JourneyStage" p
        WHERE p."stage" = NEW."stage" - 1 AND p."completedAt" IS NOT NULL
          AND p."groupId" IS NOT DISTINCT FROM NEW."groupId"
          AND p."playerId" IS NOT DISTINCT FROM NEW."playerId"
    ) THEN
        RAISE EXCEPTION 'JourneyStage: stage % before stage % is complete', NEW."stage", NEW."stage" - 1 USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

-- A completed stage is final; an open one may only complete (once) and keeps its ship and number.
CREATE FUNCTION "journey_stage_guard_update"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD."completedAt" IS NOT NULL THEN
        RAISE EXCEPTION 'JourneyStage: a completed stage never changes' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."groupId" IS DISTINCT FROM OLD."groupId" OR NEW."playerId" IS DISTINCT FROM OLD."playerId"
       OR NEW."stage" <> OLD."stage" OR NEW."startedAt" <> OLD."startedAt" THEN
        RAISE EXCEPTION 'JourneyStage: ship, stage and start are fixed' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

-- Deleting a completed stage only happens with its ship (cascade), never on its own.
CREATE FUNCTION "journey_stage_guard_delete"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD."completedAt" IS NOT NULL
       AND ((OLD."groupId" IS NOT NULL AND EXISTS (SELECT 1 FROM "FriendGroup" g WHERE g."id" = OLD."groupId"))
         OR (OLD."playerId" IS NOT NULL AND EXISTS (SELECT 1 FROM "Player" p WHERE p."id" = OLD."playerId"))) THEN
        RAISE EXCEPTION 'JourneyStage: a completed stage is never removed' USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
END $$;

CREATE TRIGGER "journey_stage_guard_insert" BEFORE INSERT ON "JourneyStage" FOR EACH ROW EXECUTE FUNCTION "journey_stage_guard_insert"();
CREATE TRIGGER "journey_stage_guard_update" BEFORE UPDATE ON "JourneyStage" FOR EACH ROW EXECUTE FUNCTION "journey_stage_guard_update"();
CREATE TRIGGER "journey_stage_guard_delete" BEFORE DELETE ON "JourneyStage" FOR EACH ROW EXECUTE FUNCTION "journey_stage_guard_delete"();

ALTER TABLE "JourneyStage" ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "JourneyStage" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION "journey_stage_guard_insert"(), "journey_stage_guard_update"(), "journey_stage_guard_delete"() FROM anon, authenticated, public';
    END IF;
END $$;
