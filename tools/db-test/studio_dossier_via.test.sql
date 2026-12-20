-- G4 hồ sơ ra mắt và G5 link riêng (migration 20270120130000_studio_dossier_via):
-- bộ đếm gộp không có cột người chơi, mã phải đúng studio của game, gửi lại một lô không
-- đếm hai lần, ngưỡng 20 không hạ được, RLS bật, hàm có search_path rỗng.
do $$
declare
  a uuid; b uuid; off uuid;
  p uuid := 'f5700000-0000-4000-8000-000000000001';
  q uuid := 'f5700000-0000-4000-8000-000000000002';
  e1 uuid := gen_random_uuid(); e2 uuid := gen_random_uuid(); e3 uuid := gen_random_uuid();
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v record; n int; i int; pl uuid;
begin
  insert into "Studio"(name, "contactEmail") values ('Via A', 'a@example.com') returning id into a;
  insert into "Studio"(name, "contactEmail") values ('Via B', 'b@example.com') returning id into b;
  insert into "Studio"(name, "contactEmail", status, "suspendedReason", "suspendedAt") values ('Via Off', 'o@example.com', 'SUSPENDED', 'ADMIN', now()) returning id into off;
  insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt") values
    ('st-via00001', a, 'Via Game', 'https://example.com/a', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days'),
    ('st-via00002', b, 'Other Game', 'https://example.com/b', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days'),
    ('st-via00003', off, 'Off Game', 'https://example.com/o', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days');
  insert into "StudioViaCode"("studioId", code) values (a, 'aaaa1111'), (b, 'bbbb2222'), (off, 'cccc3333');

  -- Mã sai dạng bị chặn ở bảng.
  begin
    insert into "StudioViaCode"("studioId", code) values (gen_random_uuid(), 'ABC');
    raise exception 'via: a bad code was stored';
  exception when check_violation or foreign_key_violation then null; end;

  -- Lượt mở: đúng mã, đúng game; ứng viên đầu không phải game nào vẫn được.
  if not app_private.studio_via_open('aaaa1111', array['via-game-st-via00001', 'st-via00001']) then raise exception 'via: open not counted'; end if;
  perform app_private.studio_via_open('aaaa1111', array['st-via00001']);
  -- Mã của studio B trên game của A, mã lạ, mã viết hoa, studio tạm ngưng: không đếm.
  if app_private.studio_via_open('bbbb2222', array['st-via00001']) then raise exception 'via: another studio''s code counted'; end if;
  if app_private.studio_via_open('zzzz9999', array['st-via00001']) then raise exception 'via: unknown code counted'; end if;
  if app_private.studio_via_open('AAAA1111', array['st-via00001']) then raise exception 'via: upper-case code counted'; end if;
  if app_private.studio_via_open('cccc3333', array['st-via00003']) then raise exception 'via: suspended studio counted'; end if;
  select opens into n from "StudioViaDay" where "studioId" = a and "gameSlug" = 'st-via00001' and day = today;
  if n is distinct from 2 then raise exception 'via: opens = %', n; end if;
  if exists (select 1 from "StudioViaDay" where "studioId" in (b, off)) then raise exception 'via: wrong studio row'; end if;

  -- Phiên và thời gian: một lô vừa ghi (receivedAt = now()).
  insert into "Player"(id, "secretHash") values (p, repeat('a', 64)), (q, repeat('a', 64));
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt") values
    (e1, p, p, 'GAME_LOAD', 'st-via00001', 900, today, now()),
    (e2, p, p, 'PLAY_TIME', 'st-via00001', 120000, today, now()),
    (e3, p, p, 'PLAY_TIME', 'st-via00002', 60000, today, now());
  perform app_private.studio_via_play(p, 'aaaa1111', array['st-via00001'], array[e1, e2, e3]);
  select * into v from "StudioViaDay" where "studioId" = a and "gameSlug" = 'st-via00001' and day = today;
  if v.sessions <> 1 or v."playMs" <> 120000 then raise exception 'via: play counted wrong: %', row_to_json(v); end if;

  -- Gửi lại cùng lô ở giao dịch sau: các dòng đã có từ trước, không đếm lại.
  update "PlayEvent" set "receivedAt" = now() - interval '1 second' where "clientEventId" in (e1, e2, e3);
  perform app_private.studio_via_play(p, 'aaaa1111', array['st-via00001'], array[e1, e2, e3]);
  select * into v from "StudioViaDay" where "studioId" = a and "gameSlug" = 'st-via00001' and day = today;
  if v.sessions <> 1 or v."playMs" <> 120000 then raise exception 'via: retry counted twice: %', row_to_json(v); end if;

  -- Lần mở thứ hai trong ngày: thêm thời gian, không thêm phiên.
  e1 := gen_random_uuid(); e2 := gen_random_uuid();
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt") values
    (e1, p, p, 'GAME_LOAD', 'st-via00001', 800, today, now()),
    (e2, p, p, 'PLAY_TIME', 'st-via00001', 30000, today, now());
  perform app_private.studio_via_play(p, 'aaaa1111', array['st-via00001'], array[e1, e2]);
  select * into v from "StudioViaDay" where "studioId" = a and "gameSlug" = 'st-via00001' and day = today;
  if v.sessions <> 1 or v."playMs" <> 150000 then raise exception 'via: second open: %', row_to_json(v); end if;

  -- Sự kiện của người khác, hoặc cũ hơn 6 giờ, không được tính vào lô này.
  e1 := gen_random_uuid(); e2 := gen_random_uuid();
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", "durationMs", day, "occurredAt") values
    (e1, q, q, 'GAME_LOAD', 'st-via00001', 800, today, now()),
    (e2, p, p, 'PLAY_TIME', 'st-via00001', 999000, today - 1, now() - interval '30 hours');
  perform app_private.studio_via_play(p, 'aaaa1111', array['st-via00001'], array[e1, e2]);
  select * into v from "StudioViaDay" where "studioId" = a and "gameSlug" = 'st-via00001' and day = today;
  if v.sessions <> 1 or v."playMs" <> 150000 then raise exception 'via: foreign or stale events counted: %', row_to_json(v); end if;
  -- Mã của studio B không cộng gì vào game của A.
  if app_private.studio_via_play(q, 'bbbb2222', array['st-via00001'], array[e1]) <> 0 then raise exception 'via: wrong studio play'; end if;

  -- Ngưỡng: dưới 20 thì NULL, kể cả khi gọi với k = 1.
  select * into v from app_private.studio_via_stats(a, today - 27, today, 1) where slug = 'st-via00001';
  if v.opens is not null or v.sessions is not null or v.play_min is not null then raise exception 'via: under 20 shown: %', row_to_json(v); end if;
  update "StudioViaDay" set opens = 40, sessions = 25, "playMs" = 25 * 180000 where "studioId" = a and "gameSlug" = 'st-via00001';
  select * into v from app_private.studio_via_stats(a, today - 27, today, 20) where slug = 'st-via00001';
  if v.opens <> 40 or v.sessions <> 25 or v.play_min <> 75.0 or v.min_per_session <> 3.0 then raise exception 'via: stats: %', row_to_json(v); end if;
  -- Studio B không thấy số của A.
  if exists (select 1 from app_private.studio_via_stats(b, today - 27, today, 20) where slug = 'st-via00001') then raise exception 'via: B reads A'; end if;

  -- Không cột nào về người chơi.
  if exists (select 1 from information_schema.columns
              where table_name in ('StudioViaDay', 'StudioViaCode')
                and (data_type = 'uuid' and column_name <> 'studioId' or column_name ~* '(player|user|ip|agent|cookie)')) then
    raise exception 'via: a personal column exists';
  end if;

  -- Hồ sơ: 30 người chơi lần đầu 10 ngày trước, 12 quay lại ngày 1, 6 quay lại ngày 7.
  for i in 1..30 loop
    pl := gen_random_uuid();
    insert into "Player"(id, "secretHash") values (pl, repeat('a', 64));
    insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "playMs", "firstPlayedAt", "lastPlayedAt")
    values (pl, 'st-via00002', 2, 240000, ((today - 10)::timestamp + interval '20 hours') at time zone 'Asia/Ho_Chi_Minh', now());
    insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (pl, 'st-via00002', today - 10, 2, 240000);
    if i <= 12 then insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (pl, 'st-via00002', today - 9, 1, 60000); end if;
    if i <= 6 then insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (pl, 'st-via00002', today - 3, 1, 60000); end if;
    insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt")
    values (gen_random_uuid(), pl, pl, 'GAME_LOAD', 'st-via00002', today - 10, now() - interval '10 days');
  end loop;
  select * into v from app_private.studio_dossier_stats('st-via00002', today - 28, today - 1, 20);
  if v.players <> 30 or v.sessions <> 48 or v.loads <> 30 or v.d1_base <> 30 or v.d1_pct <> 40 or v.d7_base <> 30 or v.d7_pct <> 20 then
    raise exception 'dossier: %', row_to_json(v);
  end if;
  -- (30·240000 + 18·60000) ms ÷ 30 người = 4,6 phút.
  if v.minutes_pp <> 4.6 then raise exception 'dossier minutes: %', v.minutes_pp; end if;
  -- Cửa sổ chỉ có 5 ngày cuối: không ai chơi lần đầu trong đó, D1/D7 trống; 6 người dưới 20: trống.
  select * into v from app_private.studio_dossier_stats('st-via00002', today - 5, today - 1, 1);
  if v.players is not null or v.minutes_pp is not null or v.d1_pct is not null or v.d7_base is not null then raise exception 'dossier under 20 shown: %', row_to_json(v); end if;

  -- RLS bật; hàm có search_path rỗng và PUBLIC không gọi được.
  if exists (select 1 from pg_class where relname in ('StudioViaDay', 'StudioViaCode') and not relrowsecurity) then raise exception 'via: RLS off'; end if;
  if exists (
    select 1 from pg_proc p join pg_namespace s on s.oid = p.pronamespace
     where s.nspname = 'app_private'
       and p.proname in ('studio_via_open', 'studio_via_play', 'studio_via_stats', 'studio_dossier_stats')
       and (p.proconfig is null or not ('search_path=""' = any(p.proconfig)) or p.proacl is null or exists (select 1 from aclexplode(p.proacl) x where x.grantee = 0))
  ) then raise exception 'via: function hardening'; end if;
end $$;
