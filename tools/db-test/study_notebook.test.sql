-- Sổ tay học tập (docs/nghiep-vu/101): learn_note goes through ingest_events, a retry and a second device
-- change nothing, and the notes follow a guest into the account. No migration of its own.
do $$
declare
  guest uuid := '97000000-0000-4000-8000-000000000001';
  account uuid := '97000000-0000-4000-8000-000000000002';
  acc uuid := gen_random_uuid();
  e1 uuid := gen_random_uuid();
  first_at timestamptz := now() - interval '2 days';
  res jsonb; n int; at_first timestamptz; xp int;
begin
  insert into "User"(id, email) values (acc, 'u97@example.test');
  insert into "Player"(id, "secretHash") values (guest, repeat('a', 64));
  insert into "Player"(id, status, "userId", "linkedAt") values (account, 'LINKED', acc, now());

  for i in 1..2 loop
    res := app_private.ingest_events(guest, jsonb_build_array(jsonb_build_object('clientEventId', e1, 'originPlayerId', guest, 'occurredAt', first_at,
      'kind', 'track', 'name', 'learn_note', 'props', jsonb_build_object('gameSlug', 'g9k-molecule-lab', 'note', 'hands-o'))));
    if jsonb_array_length(res->'accepted') <> 1 then raise exception 'N1 not accepted: %', res; end if;
  end loop;
  res := app_private.ingest_events(account, jsonb_build_array(jsonb_build_object('clientEventId', gen_random_uuid(), 'originPlayerId', account, 'occurredAt', now(),
    'kind', 'track', 'name', 'learn_note', 'props', jsonb_build_object('gameSlug', 'g9k-molecule-lab', 'note', 'hands-o'))));
  perform app_private.link_player(guest, acc);

  -- The query of src/lib/learn/server.ts.
  select count(*), min(t.at) into n, at_first from (
    select props->>'gameSlug' as game, props->>'note' as note, min("occurredAt") as at from "TrackEvent"
     where "playerId" = account and name = 'learn_note' group by 1, 2) t;
  if n <> 1 or at_first <> first_at then raise exception 'N2 notebook after sign-in: % %', n, at_first; end if;
  -- Learning is its own reward: no XP.
  select coalesce(sum("totalXp"), 0) into xp from "PlayerProgress" where "playerId" in (guest, account);
  if xp <> 0 then raise exception 'N3 a note gave XP: %', xp; end if;
end $$;
