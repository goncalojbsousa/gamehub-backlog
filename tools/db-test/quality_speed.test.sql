-- F4: T in Q is the share of frame loads within 5 s, once 20 loads are timed.
do $$
declare
  dd date := date '2026-12-15';
  pl uuid := '61000000-0000-4000-8000-000000000001';
  v record;
begin
  insert into "GameCuration"("gameSlug", "panelScore") values ('ts-a', 60), ('ts-b', 60);
  insert into "Player"(id, "secretHash") values (pl, repeat('a', 64));
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs")
  values (pl, 'ts-a', dd, 2, 60000), (pl, 'ts-b', dd, 2, 60000);
  -- ts-a: 25 timed loads, 20 of them within 5 s → T = 80% → 80; make it 15/25 → 60.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt")
  select gen_random_uuid(), pl, pl, 'GAME_LOAD', 'ts-a', case when i <= 15 then 1200 else 9000 end, dd, now()
    from generate_series(1, 25) i;
  -- ts-b: only 5 timed loads, all slow → too few, T stays 80.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt")
  select gen_random_uuid(), pl, pl, 'GAME_LOAD', 'ts-b', 12000, dd, now()
    from generate_series(1, 5) i;

  perform app_private.compute_quality(dd);
  select t, "sampleSessions" as n into v from "GameQualitySnapshot" where "gameSlug" = 'ts-a' and "computedOn" = dd;
  if not found or v.t <> 60 or v.n <> 25 then raise exception 'T1 measured: %', row_to_json(v); end if;
  select t into v from "GameQualitySnapshot" where "gameSlug" = 'ts-b' and "computedOn" = dd;
  if not found or v.t <> 80 then raise exception 'T2 too few loads: %', row_to_json(v); end if;
end $$;
