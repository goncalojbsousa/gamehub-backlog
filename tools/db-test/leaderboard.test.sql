-- Bảng xếp hạng: hướng điểm, hoà điểm, lọc điểm vượt giới hạn, người bị khoá, tuần, nhóm, mốc vùng.
do $$
declare
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  a uuid := '40000000-0000-4000-8000-000000000001';
  b uuid := '40000000-0000-4000-8000-000000000002';
  c uuid := '40000000-0000-4000-8000-000000000003';
  d uuid := '40000000-0000-4000-8000-000000000004';
  e uuid := '40000000-0000-4000-8000-000000000005';
  banned_user uuid := '41000000-0000-4000-8000-000000000001';
  n int; v record; s text;
begin
  -- New column: on by default.
  insert into "User"(id, email) values (banned_user, 'lb-banned@example.test');
  select "leaderboardName" into v from "User" where id = banned_user;
  if v."leaderboardName" is distinct from true then raise exception 'B0 default: %', row_to_json(v); end if;
  update "User" set "isBanned" = true where id = banned_user;

  insert into "Player"(id, "secretHash") values (a, repeat('a', 64)), (b, repeat('a', 64)), (c, repeat('a', 64)), (d, repeat('a', 64));
  insert into "Player"(id, status, "userId") values (e, 'LINKED', banned_user);
  insert into "GameCuration"("gameSlug", "scoreOrder") values ('lb-up', 'DESC'), ('lb-time', 'ASC');

  -- lb-up today: a 500, b 300, c 300 (tie), d 100, e (banned) 900.
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "bestScore") values
    (a, 'lb-up', today, 1, 500), (b, 'lb-up', today, 1, 300), (c, 'lb-up', today, 1, 300),
    (d, 'lb-up', today, 1, 100), (e, 'lb-up', today, 1, 900);

  select string_agg(format('%s:%s:%s', score, rank, pos), ',' order by pos) into s
    from app_private.leaderboard('lb-up', today, today, null, null, 0, 10);
  if s <> '500:1:1,300:2:2,300:2:3,100:4:4' then raise exception 'B1 ranks: %', s; end if;
  select max(total) into n from app_private.leaderboard('lb-up', today, today, null, null, 0, 10);
  if n <> 4 then raise exception 'B2 banned counted: %', n; end if;

  -- Page 2 of size 1 + me (d) + the one just above me (pos 3) + zone edges ceil(i*4/10) = 1,1,2,2,2,3,3,4,4.
  select string_agg(pos::text, ',' order by pos) into s
    from app_private.leaderboard('lb-up', today, today, null, d, 1, 1);
  if s <> '1,2,3,4' then raise exception 'B3 window: %', s; end if;

  -- Standing of a score: total and how many are better.
  select * into v from app_private.leaderboard_standing('lb-up', today, today, 300);
  if v.total <> 4 or v.above <> 1 then raise exception 'B4 standing: %', row_to_json(v); end if;

  -- A limit computed tonight drops an older record that is now over it.
  insert into "GameScoreLimit"("gameSlug", "scoreOrder", "limitScore", samples, "computedOn") values ('lb-up', 'DESC', 400, 1000, today);
  select string_agg(score::text, ',' order by pos) into s from app_private.leaderboard('lb-up', today, today, null, null, 0, 10);
  if s <> '300,300,100' then raise exception 'B5 limit: %', s; end if;
  -- A limit for the other direction does not apply.
  update "GameScoreLimit" set "scoreOrder" = 'ASC' where "gameSlug" = 'lb-up';
  select count(*) into n from app_private.leaderboard('lb-up', today, today, null, null, 0, 10);
  if n <> 4 then raise exception 'B6 limit direction: %', n; end if;

  -- Lower is better: 0 is not a time, the fastest is first.
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "bestScore") values
    (a, 'lb-time', today, 1, 90), (b, 'lb-time', today, 1, 45), (c, 'lb-time', today, 1, 0);
  select string_agg(format('%s:%s', score, rank), ',' order by pos) into s
    from app_private.leaderboard('lb-time', today, today, null, null, 0, 10);
  if s <> '45:1,90:2' then raise exception 'B7 asc: %', s; end if;
  select * into v from app_private.leaderboard_standing('lb-time', today, today, 60);
  if v.total <> 2 or v.above <> 1 then raise exception 'B8 asc standing: %', row_to_json(v); end if;

  -- Week: a player's best over the days of the range.
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "bestScore") values
    (d, 'lb-up', today - 1, 1, 350), (a, 'lb-up', today - 30, 1, 50);
  select string_agg(format('%s', score), ',' order by pos) into s
    from app_private.leaderboard('lb-up', today - 6, today, null, null, 0, 10);
  if s <> '500,350,300,300' then raise exception 'B9 week: %', s; end if;

  -- All time reads PlayerGameStat.
  insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "bestScore", "firstPlayedAt", "lastPlayedAt") values
    (a, 'lb-up', 3, 700, now(), now()), (b, 'lb-up', 1, 200, now(), now());
  select string_agg(format('%s', score), ',' order by pos) into s
    from app_private.leaderboard('lb-up', null, null, null, null, 0, 10);
  if s <> '700,200' then raise exception 'B10 all time: %', s; end if;

  -- Group scope: only the listed players, ranks among them.
  select string_agg(format('%s:%s', score, rank), ',' order by pos) into s
    from app_private.leaderboard('lb-up', today, today, array[b, d], d, 0, 10);
  if s <> '300:1,100:2' then raise exception 'B11 group: %', s; end if;

  -- Overview: top 2 per game today.
  select string_agg(format('%s/%s/%s', "gameSlug", score, total), ',' order by "gameSlug", rank, score) into s
    from app_private.leaderboard_overview(array['lb-up', 'lb-time', 'lb-none'], today, 2);
  if s <> 'lb-time/45/2,lb-time/90/2,lb-up/500/4,lb-up/300/4' then raise exception 'B12 overview: %', s; end if;

  -- The index for all-time boards exists.
  select count(*) into n from pg_indexes where indexname = 'idx_player_game_stat_game_best';
  if n <> 1 then raise exception 'B13 index'; end if;
end $$;
