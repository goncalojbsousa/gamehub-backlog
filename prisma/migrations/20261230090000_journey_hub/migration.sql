-- H1 · J3 Trang hành trình, khoảnh khắc thu nạp, chia sẻ (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4a, 11).
--
-- 1. "JourneyMomentSeen": the H3 moment ("Đã thu nạp Mặt Trăng!") shows once for each member of a
--    ship, on the next page they open after the stage completes. A row says this player has seen
--    (or skipped) the moment of this completed stage. Only completed stages can be marked.
-- 2. "ShareLink"."kind" gains 'JOURNEY': a card for a completed stage, made only when the player taps
--    share. Like RECAP names its year in "score", a JOURNEY link names the "JourneyStage" row in
--    "score"; the server checks the creator is on that ship and the stage is complete.
--
-- Read and written only by the server (Prisma, raw SQL); RLS on and nothing granted to anon.

CREATE TABLE "JourneyMomentSeen" (
    "stageId"  BIGINT      NOT NULL,
    "playerId" UUID        NOT NULL,
    "seenAt"   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT "JourneyMomentSeen_pkey" PRIMARY KEY ("stageId", "playerId"),
    CONSTRAINT "JourneyMomentSeen_stage_fkey" FOREIGN KEY ("stageId") REFERENCES "JourneyStage"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JourneyMomentSeen_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_journey_moment_seen_player" ON "JourneyMomentSeen" ("playerId");

-- A moment exists only for a completed stage.
CREATE FUNCTION "journey_moment_seen_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM "JourneyStage" s WHERE s."id" = NEW."stageId" AND s."completedAt" IS NOT NULL) THEN
        RAISE EXCEPTION 'JourneyMomentSeen: stage % is not complete', NEW."stageId" USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER "journey_moment_seen_guard" BEFORE INSERT OR UPDATE ON "JourneyMomentSeen" FOR EACH ROW EXECUTE FUNCTION "journey_moment_seen_guard"();

ALTER TABLE "JourneyMomentSeen" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "ShareLink" DROP CONSTRAINT "ShareLink_kind_check";
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_kind_check" CHECK ("kind" IN ('GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY'));
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_journey_check" CHECK ("kind" <> 'JOURNEY' OR ("score" IS NOT NULL AND "score" > 0 AND "gameSlug" IS NULL));

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "JourneyMomentSeen" FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION "journey_moment_seen_guard"() FROM anon, authenticated, public';
    END IF;
END $$;
