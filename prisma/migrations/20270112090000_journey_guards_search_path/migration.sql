-- Supabase advisor (function_search_path_mutable, WARN): the four Journey guard triggers ran with
-- the caller's search_path. Same rules as before, now with every table written as public."…" and
-- an empty search_path, so a schema or temp table earlier on the path can never stand in for them.
-- CREATE OR REPLACE keeps each function's identity: the triggers and the REVOKE stay as they are.

CREATE OR REPLACE FUNCTION public."journey_stage_guard_insert"() RETURNS trigger LANGUAGE plpgsql
SET search_path = '' AS $$
BEGIN
    IF NEW."completedAt" IS NOT NULL THEN
        RAISE EXCEPTION 'JourneyStage: a stage opens before it completes' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."stage" > 1 AND NOT EXISTS (
        SELECT 1 FROM public."JourneyStage" p
        WHERE p."stage" = NEW."stage" - 1 AND p."completedAt" IS NOT NULL
          AND p."groupId" IS NOT DISTINCT FROM NEW."groupId"
          AND p."playerId" IS NOT DISTINCT FROM NEW."playerId"
    ) THEN
        RAISE EXCEPTION 'JourneyStage: stage % before stage % is complete', NEW."stage", NEW."stage" - 1 USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public."journey_stage_guard_update"() RETURNS trigger LANGUAGE plpgsql
SET search_path = '' AS $$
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

CREATE OR REPLACE FUNCTION public."journey_stage_guard_delete"() RETURNS trigger LANGUAGE plpgsql
SET search_path = '' AS $$
BEGIN
    IF OLD."completedAt" IS NOT NULL
       AND ((OLD."groupId" IS NOT NULL AND EXISTS (SELECT 1 FROM public."FriendGroup" g WHERE g."id" = OLD."groupId"))
         OR (OLD."playerId" IS NOT NULL AND EXISTS (SELECT 1 FROM public."Player" p WHERE p."id" = OLD."playerId"))) THEN
        RAISE EXCEPTION 'JourneyStage: a completed stage is never removed' USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
END $$;

CREATE OR REPLACE FUNCTION public."journey_moment_seen_guard"() RETURNS trigger LANGUAGE plpgsql
SET search_path = '' AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public."JourneyStage" s WHERE s."id" = NEW."stageId" AND s."completedAt" IS NOT NULL) THEN
        RAISE EXCEPTION 'JourneyMomentSeen: stage % is not complete', NEW."stageId" USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;
