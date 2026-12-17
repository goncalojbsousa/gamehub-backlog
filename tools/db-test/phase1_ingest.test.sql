-- app_private.ingest_events: idempotency, projections, XP caps, daily challenge,
-- referral progress, clock correction, origin check, play-time ceiling.
do $$
declare
  g uuid := '10000000-0000-4000-8000-000000000001';
  other uuid := '10000000-0000-4000-8000-000000000002';
  inviter uuid := '10000000-0000-4000-8000-000000000003';
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  e1 uuid := gen_random_uuid(); e2 uuid := gen_random_uuid(); e3 uuid := gen_random_uuid();
  e4 uuid := gen_random_uuid(); e5 uuid := gen_random_uuid(); e6 uuid := gen_random_uuid();
  batch jsonb; res jsonb; v record; n int; i int;
begin
  insert into "Player"(id, "secretHash") values (g, repeat('b', 64)), (other, repeat('c', 64)), (inviter, repeat('d', 64));
  insert into "GameCuration"("gameSlug", "scoreOrder") values ('tetrix', 'DESC');
  -- Seasonal migrations seed real days (Giáng Sinh from 18/12/2026, Tết): this test owns today.
  delete from "DailyChallenge" where day = today;
  insert into "DailyChallenge"(day, "gameSlug", goal, target) values (today, 'tetrix', 'SCORE', 120);
  insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug") values ('Inv1te0001', 'GAME', inviter, 'zalo', 'tetrix');
  insert into "Referral"("shareCode", "inviteePlayerId", "visitedAt") values ('Inv1te0001', g, now());

  batch := jsonb_build_array(
    jsonb_build_object('clientEventId', e1, 'originPlayerId', g, 'occurredAt', now(), 'kind', 'play', 'type', 'GAME_LOAD', 'gameSlug', 'tetrix', 'durationMs', 900),
    jsonb_build_object('clientEventId', e2, 'originPlayerId', g, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'tetrix', 'score', 100),
    jsonb_build_object('clientEventId', e3, 'originPlayerId', g, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'tetrix', 'score', 150),
    jsonb_build_object('clientEventId', e4, 'originPlayerId', g, 'occurredAt', now() + interval '2 hours', 'kind', 'play', 'type', 'PLAY_TIME', 'gameSlug', 'tetrix', 'durationMs', 120000),
    jsonb_build_object('clientEventId', e5, 'originPlayerId', other, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'tetrix', 'score', 1),
    jsonb_build_object('clientEventId', e6, 'originPlayerId', g, 'occurredAt', now(), 'kind', 'track', 'name', 'share_click', 'props', jsonb_build_object('channel', 'zalo'))
  );
  res := app_private.ingest_events(g, batch);
  if jsonb_array_length(res->'accepted') <> 5 then raise exception 'I1 accepted: %', res; end if;
  if res->'rejected'->0->>'reason' <> 'foreign_origin' then raise exception 'I1 rejected: %', res; end if;

  select * into v from "PlayerGameStat" where "playerId" = g and "gameSlug" = 'tetrix';
  if v.rounds <> 2 or v."bestScore" <> 150 or v."playMs" <> 120000 then raise exception 'I2 stat: %', row_to_json(v); end if;
  select flags into n from "PlayEvent" where "clientEventId" = e4;
  if n <> 1 then raise exception 'I3 future clock not corrected, flags=%', n; end if;

  -- XP: new game 5 + 2 rounds x2 + personal best 5 + daily challenge 20 = 34
  select * into v from "PlayerProgress" where "playerId" = g;
  if v."totalXp" <> 34 then raise exception 'I4 xp: %', row_to_json(v); end if;
  if v."currentStreak" <> 1 then raise exception 'I4 streak: %', row_to_json(v); end if;
  select "challengeDoneAt" is not null as done into v from "PlayerDay" where "playerId" = g and day = today;
  if not v.done then raise exception 'I5 challenge not done'; end if;
  select status into v from "Referral" where "inviteePlayerId" = g;
  if v.status <> 'PLAYED' then raise exception 'I6 referral: %', v.status; end if;
  select count(*) into n from "TrackEvent" where "playerId" = g;
  if n <> 1 then raise exception 'I7 track events: %', n; end if;

  -- Re-sending the same batch changes nothing.
  res := app_private.ingest_events(g, batch);
  select rounds into n from "PlayerGameStat" where "playerId" = g and "gameSlug" = 'tetrix';
  if n <> 2 then raise exception 'I8 duplicate re-applied: rounds=%', n; end if;
  select "totalXp" into n from "PlayerProgress" where "playerId" = g;
  if n <> 34 then raise exception 'I8 duplicate paid XP: %', n; end if;

  -- 25 more rounds: only 18 more pay (cap 20/day).
  batch := '[]'::jsonb;
  for i in 1..25 loop
    batch := batch || jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', g,
      'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'tetrix', 'score', 10));
  end loop;
  res := app_private.ingest_events(g, batch);
  select count(*) into n from "XpLedgerEntry" where "playerId" = g and "eventType" = 'ROUND_FINISHED';
  if n <> 20 then raise exception 'I9 round cap: %', n; end if;

  -- Play time over 24 h in a day is stored but not counted.
  res := app_private.ingest_events(g, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(),
    'originPlayerId', g, 'occurredAt', now(), 'kind', 'play', 'type', 'PLAY_TIME', 'gameSlug', 'tetrix', 'durationMs', 3600000)));
  update "PlayerDay" set "playMs" = 86000000 where "playerId" = g and day = today;
  res := app_private.ingest_events(g, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(),
    'originPlayerId', g, 'occurredAt', now(), 'kind', 'play', 'type', 'PLAY_TIME', 'gameSlug', 'tetrix', 'durationMs', 3600000)));
  select "playMs" into n from "PlayerDay" where "playerId" = g and day = today;
  if n <> 86000000 then raise exception 'I10 ceiling not applied: %', n; end if;

  -- A merged player is not writable.
  begin
    perform app_private.ingest_events('00000000-0000-0000-0000-00000000ffff'::uuid, '[]'::jsonb);
    raise exception 'I11 should have failed';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Events recorded by a guest before it was merged are accepted for the account.
do $$
declare
  u uuid; p uuid := gen_random_uuid(); g uuid := gen_random_uuid(); res jsonb; n int;
begin
  insert into "User"(id) values (gen_random_uuid()) returning id into u;
  insert into "Player"(id, status, "userId") values (p, 'LINKED', u);
  insert into "Player"(id, "secretHash") values (g, repeat('e', 64));
  perform app_private.link_player(g, u);
  res := app_private.ingest_events(p, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(),
    'originPlayerId', g, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'mahjong', 'score', 3)));
  if jsonb_array_length(res->'accepted') <> 1 then raise exception 'M1 merged origin refused: %', res; end if;
  select count(*) into n from "XpLedgerEntry" where "playerId" = p and "userId" = u;
  if n < 2 then raise exception 'M2 account XP rows should carry userId: %', n; end if;
  begin
    perform app_private.ingest_events(g, '[]'::jsonb);
    raise exception 'M3 merged guest must not be writable';
  exception when insufficient_privilege then null;
  end;
end $$;
