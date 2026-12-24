-- Ôn cùng Chip (docs/nghiep-vu/100): learn_review goes through ingest_events, a retry changes nothing, the latest
-- look counts, it follows a guest into the account and gives no XP. No migration of its own.
do $$
declare
  guest uuid := '10000000-0000-4000-8000-000000000001';
  account uuid := '10000000-0000-4000-8000-000000000002';
  acc uuid := gen_random_uuid();
  e1 uuid := gen_random_uuid();
  res jsonb; n int; step text; xp int;
begin
  insert into "User"(id, email) values (acc, 'u100@example.test');
  insert into "Player"(id, "secretHash") values (guest, repeat('b', 64));
  insert into "Player"(id, status, "userId", "linkedAt") values (account, 'LINKED', acc, now());
  for i in 1..2 loop
    res := app_private.ingest_events(guest, jsonb_build_array(jsonb_build_object('clientEventId', e1, 'originPlayerId', guest, 'occurredAt', now() - interval '3 days',
      'kind', 'track', 'name', 'learn_review', 'props', jsonb_build_object('gameSlug', 'g9k-molecule-lab', 'note', 'hands-o', 'step', 1))));
    if jsonb_array_length(res->'accepted') <> 1 then raise exception 'R1 not accepted: %', res; end if;
  end loop;
  perform app_private.ingest_events(account, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', account, 'occurredAt', now(),
    'kind', 'track', 'name', 'learn_review', 'props', jsonb_build_object('gameSlug', 'g9k-molecule-lab', 'note', 'hands-o', 'step', 2))));
  perform app_private.link_player(guest, acc);
  -- The query of playerReviews (src/lib/learn/server.ts).
  select count(*), max(t.step) into n, step from (
    select distinct on (1, 2) props->>'gameSlug' as game, props->>'note' as note, props->>'step' as step, "occurredAt" as at from "TrackEvent"
     where "playerId" = account and name = 'learn_review' order by 1, 2, "occurredAt" desc) t;
  if n <> 1 or step <> '2' then raise exception 'R2 schedule after sign-in: % %', n, step; end if;
  select coalesce(sum("totalXp"), 0) into xp from "PlayerProgress" where "playerId" in (guest, account);
  if xp <> 0 then raise exception 'R3 a review gave XP: %', xp; end if;
end $$;
