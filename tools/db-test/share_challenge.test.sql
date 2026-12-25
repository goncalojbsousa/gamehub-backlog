-- C1 reward cap (5 per inviter per Vietnam month) and C2 challenge attempts.
do $$
declare
  inviter uuid := '20000000-0000-4000-8000-000000000001';
  taker uuid := '20000000-0000-4000-8000-000000000002';
  invitee uuid;
  yesterday timestamptz := now() - interval '1 day 1 hour';
  res jsonb; v record; n int; i int;
begin
  insert into "Player"(id, "secretHash") values (inviter, repeat('e', 64)), (taker, repeat('f', 64));
  insert into "GameCuration"("gameSlug", "scoreOrder") values ('golfy', 'ASC');
  insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug") values ('CapLink001', 'GAME', inviter, 'copy', 'golfy');

  -- Seven invitees, each visited yesterday, played yesterday, back today.
  for i in 1..7 loop
    invitee := gen_random_uuid();
    insert into "Player"(id, "secretHash") values (invitee, repeat('a', 64));
    insert into "Referral"("shareCode", "inviteePlayerId", "visitedAt") values ('CapLink001', invitee, yesterday);
    res := app_private.ingest_events(invitee, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(),
      'originPlayerId', invitee, 'occurredAt', yesterday, 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'golfy', 'score', 40)));
    res := app_private.ingest_events(invitee, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(),
      'originPlayerId', invitee, 'occurredAt', now(), 'kind', 'play', 'type', 'GAME_LOAD', 'gameSlug', 'golfy', 'durationMs', 500)));
  end loop;
  select count(*) filter (where status = 'QUALIFIED' and "rewardGrantedAt" is not null) as q,
         count(*) filter (where status = 'REJECTED_CAP' and "rewardGrantedAt" is null) as capped
    into v from "Referral" where "shareCode" = 'CapLink001';
  -- Both "yesterday" and "now" may fall in different months on the 1st; the cap
  -- counts by the qualifying month, which is "now" for all seven.
  if v.q <> 5 or v.capped <> 2 then raise exception 'S1 cap: %', row_to_json(v); end if;

  -- C2: a challenge (lower is better), accepted by the taker.
  insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug", score, "expiresAt")
  values ('Chall00001', 'CHALLENGE', inviter, 'zalo', 'golfy', 50, now() + interval '7 days'),
         ('Chall00002', 'CHALLENGE', inviter, 'zalo', 'golfy', 50, now() - interval '1 minute');
  insert into "ChallengeAttempt"("shareCode", "playerId", "firstAt", "lastAt")
  values ('Chall00001', taker, now() - interval '1 minute', now() - interval '1 minute'),
         ('Chall00002', taker, now() - interval '1 minute', now() - interval '1 minute');
  res := app_private.ingest_events(taker, jsonb_build_array(
    jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', taker, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'golfy', 'score', 60),
    jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', taker, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'golfy', 'score', 45),
    jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', taker, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'golfy'),
    jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', taker, 'occurredAt', now(), 'kind', 'play', 'type', 'ROUND_END', 'gameSlug', 'tetrix', 'score', 1)));
  select * into v from "ChallengeAttempt" where "shareCode" = 'Chall00001' and "playerId" = taker;
  if v.rounds <> 3 or v."bestScore" <> 45 then raise exception 'S2 attempt: %', row_to_json(v); end if;
  select * into v from "ChallengeAttempt" where "shareCode" = 'Chall00002' and "playerId" = taker;
  if v.rounds <> 0 or v."bestScore" is not null then raise exception 'S3 expired link counted: %', row_to_json(v); end if;
end $$;
