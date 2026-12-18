-- The four Journey guard triggers carry a fixed, empty search_path (Supabase advisor 0011).
DO $$
DECLARE n int;
BEGIN
    SELECT count(*) INTO n FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace
    WHERE s.nspname = 'public'
      AND p.proname IN ('journey_stage_guard_insert', 'journey_stage_guard_update', 'journey_stage_guard_delete', 'journey_moment_seen_guard')
      AND p.proconfig @> ARRAY['search_path=""'];
    IF n <> 4 THEN
        RAISE EXCEPTION 'expected 4 guard functions with an empty search_path, found %', n;
    END IF;
END $$;

-- And they still guard when the caller's search_path puts a look-alike table first.
create schema if not exists sp_decoy;
create table sp_decoy."JourneyStage" ("stage" int, "completedAt" timestamptz, "groupId" uuid, "playerId" uuid);
set search_path = sp_decoy, public;
do $$
declare
  me uuid := gen_random_uuid();
begin
  insert into public."Player"("id", "secretHash") values (me, repeat('c', 64));
  -- The decoy says stage 1 is complete; the guard must read public."JourneyStage" and refuse.
  insert into sp_decoy."JourneyStage" values (1, now(), null, me);
  begin
    insert into public."JourneyStage"("playerId", "stage") values (me, 2);
    raise exception 'search_path: stage 2 accepted through a decoy table';
  exception when check_violation then null; end;
end $$;
reset search_path;
drop schema sp_decoy cascade;
