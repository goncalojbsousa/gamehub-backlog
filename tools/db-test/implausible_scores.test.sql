-- A score past the game's 99.9th percentile is kept but never rewarded.
do $$
declare
  p uuid := '30000000-0000-4000-8000-000000000001';
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  n int; v record;
begin
  insert into "GameCuration"("gameSlug", "scoreOrder") values ('lim-up', 'DESC'), ('lim-down', 'ASC');
  insert into "Player"(id, "secretHash") select ('31000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, repeat('b', 64) from generate_series(1, 2000) i;
  insert into "Player"(id, "secretHash") values (p, repeat('c', 64));
  -- 2000 players scoring 1..2000 yesterday; 999 in a game that stays below the minimum.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", score, day, "occurredAt")
  select gen_random_uuid(), q.id, q.id, 'ROUND_END', g.slug, q.i, today - 1, now() - interval '1 day'
    from (select ('31000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid as id, i from generate_series(1, 2000) i) q
    cross join (values ('lim-up', 2000), ('lim-down', 2000), ('lim-few', 999)) g(slug, players)
   where q.i <= g.players;
  -- One player repeating a huge score adds one sample, not 50.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", score, day, "occurredAt")
  select gen_random_uuid(), p, p, 'ROUND_END', 'lim-up', 999999, today - 1, now() - interval '1 day' from generate_series(1, 50);

  perform app_private.nightly(now());
  select count(*) into n from "GameScoreLimit" where "gameSlug" like 'lim-%';
  if n <> 2 then raise exception 'L1 limits: %', n; end if;
  select * into v from "GameScoreLimit" where "gameSlug" = 'lim-up';
  if v."limitScore" <> 1999 or v.samples <> 2001 then raise exception 'L2 up: %', row_to_json(v); end if;
  select * into v from "GameScoreLimit" where "gameSlug" = 'lim-down';
  if v."limitScore" <> 2 then raise exception 'L3 down: %', row_to_json(v); end if;

  insert into "DailyChallenge"(day, "gameSlug", goal, target) values (today, 'lim-up', 'SCORE', 1990)
    on conflict (day) do update set "gameSlug" = excluded."gameSlug", goal = excluded.goal, target = excluded.target;
  perform app_private.ingest_events(p, (select jsonb_agg(jsonb_build_object('clientEventId', gen_random_uuid(),
    'originPlayerId', p, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', t.slug, 'score', t.score) order by t.o)
    from (values (1, 'lim-up', 100), (2, 'lim-up', 5000), (3, 'lim-down', 50), (4, 'lim-down', 1), (5, 'lim-few', 5000)) t(o, slug, score)));

  -- The raw scores are kept, flagged.
  select count(*) into n from "PlayEvent" where "playerId" = p and day = today and (flags & 2) <> 0 and score in (5000, 1);
  if n <> 2 then raise exception 'L4 flagged: %', n; end if;
  select * into v from "PlayerGameStat" where "playerId" = p and "gameSlug" = 'lim-up';
  if v."bestScore" <> 100 or v.rounds <> 2 then raise exception 'L5 up stat: %', row_to_json(v); end if;
  select * into v from "PlayerGameStat" where "playerId" = p and "gameSlug" = 'lim-down';
  if v."bestScore" <> 50 then raise exception 'L6 down stat: %', row_to_json(v); end if;
  select * into v from "PlayerGameStat" where "playerId" = p and "gameSlug" = 'lim-few';
  if v."bestScore" <> 5000 then raise exception 'L7 few samples must not flag: %', row_to_json(v); end if;
  select count(*) into n from "XpLedgerEntry" where "playerId" = p and "eventType" in ('PERSONAL_BEST', 'DAILY_CHALLENGE_DONE');
  if n <> 0 then raise exception 'L8 rewarded: %', n; end if;

  -- Exactly the limit is fine: a record, and the challenge is done.
  perform app_private.ingest_events(p, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(),
    'originPlayerId', p, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'lim-up', 'score', 1999)));
  select count(*) into n from "XpLedgerEntry" where "playerId" = p and "eventType" in ('PERSONAL_BEST', 'DAILY_CHALLENGE_DONE');
  if n <> 2 then raise exception 'L9 at the limit: %', n; end if;
end $$;
