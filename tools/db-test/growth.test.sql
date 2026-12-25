-- E5 growth report: weekly K inputs, channel funnel, D1/D7/D30 by source and first game.
do $$
declare
  a uuid := '50000000-0000-4000-8000-000000000001';  -- inviter, direct, born 1/12
  b uuid := '50000000-0000-4000-8000-000000000002';  -- direct, born 1/12, never back
  c uuid := '50000000-0000-4000-8000-000000000003';  -- invitee via Zalo, born 14/12
  m uuid := '50000000-0000-4000-8000-000000000004';  -- merged, ignored
  vn text := 'Asia/Ho_Chi_Minh';
  u uuid;
  res jsonb; w jsonb; ch jsonb; src jsonb;
begin
  insert into "Player"(id, "secretHash", "createdAt") values
    (a, repeat('a', 64), timestamp '2026-12-01 09:00' at time zone vn),
    (b, repeat('b', 64), timestamp '2026-12-01 09:00' at time zone vn),
    (c, repeat('c', 64), timestamp '2026-12-14 10:00' at time zone vn);
  insert into "User"(id) values (gen_random_uuid()) returning id into u;
  insert into "Player"(id, status, "userId", "mergedIntoId", "createdAt") values (m, 'MERGED', u, a, timestamp '2026-12-02 09:00' at time zone vn);

  insert into "PlayerDay"("playerId", day, rounds) values
    (a, '2026-12-02', 1), (a, '2026-12-08', 1), (a, '2026-12-14', 2),
    (b, '2026-12-15', 1),
    (c, '2026-12-14', 3), (c, '2026-12-15', 1),
    (m, '2026-12-14', 1);
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (c, 'g-x', '2026-12-14', 3, 60000);

  insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug", "createdAt", "openCount")
  values ('GrowZalo01', 'GAME', a, 'zalo', 'g-x', timestamp '2026-12-14 09:00' at time zone vn, 4);
  insert into "Referral"("shareCode", "inviteePlayerId", status, "visitedAt", "firstPlayAt", "qualifiedAt")
  values ('GrowZalo01', c, 'QUALIFIED', timestamp '2026-12-14 10:00' at time zone vn,
          timestamp '2026-12-14 11:00' at time zone vn, timestamp '2026-12-15 08:00' at time zone vn);
  insert into "TrackEvent"("clientEventId", "playerId", name, props, day, "occurredAt") values
    (gen_random_uuid(), a, 'share_click', '{"channel":"zalo","kind":"GAME"}', '2026-12-14', now()),
    (gen_random_uuid(), a, 'share_click', '{"channel":"zalo","kind":"GAME"}', '2026-12-14', now()),
    (gen_random_uuid(), a, 'share_click', '{"channel":"copy","kind":"GAME"}', '2026-12-07', now());

  res := app_private.growth_report(timestamp '2026-12-16 10:00' at time zone vn, 4);
  if jsonb_array_length(res->'weeks') <> 4 then raise exception 'G1 weeks: %', res->'weeks'; end if;
  w := res->'weeks'->0;
  if w->>'week' <> '2026-12-14' or (w->>'active')::int <> 3 or (w->>'shareClicks')::int <> 2
     or (w->>'firstPlays')::int <> 1 or (w->>'qualified')::int <> 1 then
    raise exception 'G2 this week: %', w;
  end if;
  w := res->'weeks'->1;
  if w->>'week' <> '2026-12-07' or (w->>'active')::int <> 1 or (w->>'shareClicks')::int <> 1 or (w->>'firstPlays')::int <> 0 then
    raise exception 'G3 last week: %', w;
  end if;

  select x into ch from jsonb_array_elements(res->'channels') x where x->>'channel' = 'zalo';
  if (ch->>'clicks')::int <> 2 or (ch->>'links')::int <> 1 or (ch->>'opens')::int <> 4
     or (ch->>'firstPlays')::int <> 1 or (ch->>'qualified')::int <> 1 then
    raise exception 'G4 zalo funnel: %', ch;
  end if;

  select x into src from jsonb_array_elements(res->'retentionBySource') x where x->>'key' = 'direct';
  if (src->>'players')::int <> 2 or (src->>'n1')::int <> 2 or (src->>'d1')::int <> 1
     or (src->>'n7')::int <> 2 or (src->>'d7')::int <> 1 or (src->>'n30')::int <> 0 then
    raise exception 'G5 direct retention: %', src;
  end if;
  select x into src from jsonb_array_elements(res->'retentionBySource') x where x->>'key' = 'link';
  if (src->>'players')::int <> 1 or (src->>'n1')::int <> 1 or (src->>'d1')::int <> 1 or (src->>'n7')::int <> 0 then
    raise exception 'G6 link retention: %', src;
  end if;
  src := res->'retentionByGame'->0;
  if src->>'key' <> 'g-x' or (src->>'d1')::int <> 1 then raise exception 'G7 by game: %', res->'retentionByGame'; end if;
end $$;
