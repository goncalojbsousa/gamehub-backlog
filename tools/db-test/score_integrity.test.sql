-- Chống gian lận điểm (docs/nghiep-vu/115): the nightly pace ceiling and the helpers. The ingest rules
-- are in tests/player/score-integrity.test.ts.
do $$
declare
  p uuid := '50000000-0000-4000-8000-000000000001';
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  t0 timestamptz := now() - interval '2 hours';
  v record; n int;
begin
  insert into "GameCuration"("gameSlug", "scoreOrder") values ('pace-up', 'DESC'), ('pace-time', 'ASC'), ('pace-few', 'DESC'), ('pace-zero', 'DESC');
  insert into "Player"(id, "secretHash") select ('51000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid, repeat('b', 64) from generate_series(1, 100) i;
  insert into "Player"(id, "secretHash") values (p, repeat('c', 64));
  -- 100 players: i points in 10 seconds, so 0.1 to 10 points a second. One of them cheats at a million.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", score, "roundMs", day, "occurredAt")
  select gen_random_uuid(), q.id, q.id, 'ROUND_END', g.slug, case when g.slug = 'pace-zero' then 0 when q.i = 100 then 1000000 else q.i end, 10000, today - 1, now() - interval '1 day'
    from (select ('51000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid as id, i from generate_series(1, 100) i) q
    cross join (values ('pace-up', 100), ('pace-time', 100), ('pace-few', 99), ('pace-zero', 100)) g(slug, players)
   where q.i <= g.players;
  -- Rounds from before this rule (no length) are no sample.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", score, day, "occurredAt")
  values (gen_random_uuid(), p, p, 'ROUND_END', 'pace-few', 5, today - 1, now() - interval '1 day');

  perform app_private.nightly(now());
  select count(*) into n from "GamePaceLimit" where "gameSlug" like 'pace-%';
  if n <> 1 then raise exception 'P1 games with a ceiling: %', n; end if;
  select * into v from "GamePaceLimit" where "gameSlug" = 'pace-up';
  if v."minScore" <> 99 or abs(v."maxPerSecond" - 99) > 0.001 or v.samples <> 100 then raise exception 'P2 ceiling moved by one cheat: %', row_to_json(v); end if;

  -- 99 a second is the ceiling: at it is fine, past it is not, and a short game score never is.
  if app_private.score_too_fast(p, 'pace-up', 'DESC', 990, now(), 10000) then raise exception 'P3 at the ceiling'; end if;
  if not app_private.score_too_fast(p, 'pace-up', 'DESC', 991, now(), 10000) then raise exception 'P4 past the ceiling'; end if;
  if app_private.score_too_fast(p, 'pace-up', 'DESC', 99, now(), 0) then raise exception 'P5 an ordinary score'; end if;
  if app_private.score_too_fast(p, 'pace-few', 'DESC', 1000000, now(), 0) then raise exception 'P6 too few samples to judge'; end if;

  -- Two tabs: starts at 0 and 60 s, ends at 100 and 200 s. The second end is timed from the first start, never shorter.
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt")
  select gen_random_uuid(), p, p, x.type, 'pace-up', today, t0 + x.s * interval '1 second'
    from (values ('ROUND_START', 0), ('ROUND_START', 60), ('ROUND_END', 100)) x(type, s);
  if app_private.round_ms(p, 'pace-up', t0 + interval '100 seconds') <> 40000 then raise exception 'P7 round length'; end if;
  if app_private.round_ms(p, 'pace-up', t0 + interval '200 seconds') <> 200000 then raise exception 'P8 two tabs'; end if;
  if app_private.round_ms(p, 'pace-few', now()) is not null then raise exception 'P9 no start'; end if;
end $$;
