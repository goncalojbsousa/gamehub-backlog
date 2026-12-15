-- E2: studio games in the catalogue and the raw stats behind the dashboard.
do $$
declare
  s uuid; g uuid; v record;
  dd date := date '2026-12-10';
  p1 uuid := 'e2000000-0000-4000-8000-000000000001';
  p2 uuid := 'e2000000-0000-4000-8000-000000000002';
begin
  insert into "Studio"(name, "contactEmail") values ('Studio B', 'b@example.com') returning id into s;
  insert into "GameSubmission"("studioId", title, "playUrl", category, description, "imageUrl")
  values (s, 'Game Two', 'https://example.com/g2', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.', 'https://example.com/g2.png') returning id into g;

  begin
    update "GameSubmission" set "imageUrl" = 'http://example.com/x.png' where id = g;
    raise exception 'E2: http image accepted';
  exception when check_violation then null; end;

  begin
    insert into "CatalogGame"(slug, title, url, description, category, "trialEndsAt")
    values ('abc', 'x', 'https://example.com', 'd', 'puzzle', now() + interval '14 days');
    raise exception 'E2: bad slug accepted';
  exception when check_violation then null; end;

  insert into "CatalogGame"(slug, "submissionId", "studioId", title, url, image, description, category, "trialEndsAt")
  values ('st-a1b2c3d4', g, s, 'Game Two', 'https://example.com/g2', 'https://example.com/g2.png', 'Mô tả', 'puzzle', now() + interval '14 days');
  update "GameSubmission" set status = 'APPROVED', "gameSlug" = 'st-a1b2c3d4',
    "qaGates" = '{"legal": "pass", "safety": "pass", "fair": "pass", "tech": "pass"}' where id = g;

  -- Two players: both load (one fast, one slow), p1 comes back the next day.
  insert into "Player"(id, "secretHash") values (p1, repeat('c', 64)), (p2, repeat('d', 64));
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt") values
    (gen_random_uuid(), p1, p1, 'GAME_LOAD', 'st-a1b2c3d4', 1500, dd, now()),
    (gen_random_uuid(), p2, p2, 'GAME_LOAD', 'st-a1b2c3d4', 8000, dd, now()),
    (gen_random_uuid(), p1, p1, 'GAME_LOAD', 'st-a1b2c3d4', null, dd + 1, now());
  insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "playMs", "firstPlayedAt", "lastPlayedAt") values
    (p1, 'st-a1b2c3d4', 5, 300000, (dd::timestamp + interval '10 hours') at time zone 'Asia/Ho_Chi_Minh', now()),
    (p2, 'st-a1b2c3d4', 1, 60000, (dd::timestamp + interval '10 hours') at time zone 'Asia/Ho_Chi_Minh', now());
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values
    (p1, 'st-a1b2c3d4', dd, 3, 180000), (p1, 'st-a1b2c3d4', dd + 1, 2, 120000), (p2, 'st-a1b2c3d4', dd, 1, 60000);

  select * into v from app_private.game_raw_stats(array['st-a1b2c3d4', 'st-none0000'], dd, dd + 3) where slug = 'st-a1b2c3d4';
  if v.loads <> 3 or v.fast_pct <> 50 or v.players <> 2 or v.rounds <> 6 or v.minutes_pp <> 3.0 or v.d1_pct <> 50 or v.shares <> 0 then
    raise exception 'E2 stats: %', row_to_json(v);
  end if;
  select * into v from app_private.game_raw_stats(array['st-none0000'], dd, dd + 3);
  if v.loads <> 0 or v.fast_pct is not null or v.minutes_pp is not null then raise exception 'E2 empty stats: %', row_to_json(v); end if;

  -- The catalogue row outlives its submission; deleting the studio keeps the game.
  delete from "Studio" where id = s;
  if (select "studioId" from "CatalogGame" where slug = 'st-a1b2c3d4') is not null then raise exception 'E2: studio id kept'; end if;
end $$;
