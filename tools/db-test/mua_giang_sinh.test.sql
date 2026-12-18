-- Sự kiện "Đêm Giáng Sinh" (tên cũ "Mùa Giáng Sinh"): a chapter is written only once it has started (database clock); chapter 1
-- needs the sparks (≤ 3 rounds a person a day), chapter 3 needs 5 of 8 days taken part; answers one a
-- day, never ahead of their day, never changed; SEASON share links.
--
-- The calendar is shifted around today inside this test's transaction (rolled back afterwards):
-- chapter 1 started 14 days ago, chapter 2 seven days ago, chapter 3 five days ago, the event ends in
-- 3 days.

-- The real calendar first.
do $$
begin
  if app_private.love_season_start(1::smallint) <> timestamptz '2026-12-22 17:00:00+00' then raise exception 'calendar: chapter 1'; end if;
  if app_private.love_season_day(2::smallint) <> date '2026-12-28' then raise exception 'calendar: chapter 2 day'; end if;
  if app_private.love_season_day(3::smallint) <> date '2027-01-03' then raise exception 'calendar: chapter 3 day'; end if;
  if app_private.love_season_day(4::smallint) <> date '2027-01-11' then raise exception 'calendar: end'; end if;
  if app_private.love_season_day(5::smallint) <> date '2027-02-01' then raise exception 'calendar: close'; end if;
end $$;

create or replace function app_private.love_season_start(p_n smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-14, -7, -5, 3, 20])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
$$;

do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  lone uuid := gen_random_uuid();
  g uuid;
  t date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  ch1 date := app_private.love_season_day(1::smallint);
  n int;
  v_at timestamptz;
begin
  insert into "Player"("id", "secretHash") select x, repeat('a', 64) from unnest(array[a, b, lone]) x;
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Nhà mình', a) returning "id" into g;
  insert into "FriendGroupMember"("groupId", "playerId", "nickname", "role") values (g, a, 'Bố', 'OWNER'), (g, b, 'Bé', 'MEMBER');

  -- Chapter 1: a group of 2 counts 2 → 20 sparks; at most 3 a person a day.
  insert into "PlayerDay"("playerId", "day", "rounds") values (a, ch1, 50), (a, ch1 + 1, 2), (b, ch1, 3);
  begin
    insert into "LoveSeasonChapter"("groupId", "chapter") values (g, 1);
    raise exception 'chapter 1 accepted with 8 sparks';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.not_met' then raise; end if;
  end;
  -- Rounds before or after the chapter's week do not count.
  insert into "PlayerDay"("playerId", "day", "rounds") values (a, ch1 - 1, 3), (b, ch1 + 7, 3);
  begin
    insert into "LoveSeasonChapter"("groupId", "chapter") values (g, 1);
    raise exception 'rounds outside the week counted';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.not_met' then raise; end if;
  end;
  insert into "PlayerDay"("playerId", "day", "rounds") values (b, ch1 + 1, 4), (b, ch1 + 2, 3), (a, ch1 + 2, 3), (a, ch1 + 3, 1), (b, ch1 + 3, 2);
  insert into "LoveSeasonChapter"("groupId", "chapter", "doneAt") values (g, 1, now() - interval '9 days') returning "doneAt" into v_at;
  if v_at <> now() then raise exception 'client time kept (%)', v_at; end if;
  begin
    insert into "LoveSeasonChapter"("groupId", "chapter") values (g, 1);
    raise exception 'twice for one chapter';
  exception when unique_violation then null; end;
  begin
    update "LoveSeasonChapter" set "chapter" = 2 where "groupId" = g;
    raise exception 'update accepted';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.frozen' then raise; end if;
  end;
  begin
    insert into "LoveSeasonChapter"("groupId", "playerId", "chapter") values (g, a, 2);
    raise exception 'both group and player accepted';
  exception when check_violation then null; end;
  begin
    insert into "LoveSeasonChapter"("playerId", "chapter") values (a, 4);
    raise exception 'chapter 4 accepted';
  exception
    when check_violation then null;
    when raise_exception then
      if sqlerrm = 'chapter 4 accepted' then raise; end if;
  end;

  -- A player alone needs 10 sparks: "Bé" has 3+3+3+2 = 11 (the 4-round day counts 3).
  insert into "LoveSeasonChapter"("playerId", "chapter") values (b, 1);
  begin
    insert into "LoveSeasonChapter"("playerId", "chapter") values (lone, 1);
    raise exception 'a player without rounds completed chapter 1';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.not_met' then raise; end if;
  end;

  -- Chapter 2: server-checked, open since 7 days ago.
  insert into "LoveSeasonChapter"("groupId", "chapter") values (g, 2);

  -- Chapter 3 answers: days t-5 .. t are open; tomorrow is not; one answer a day, never changed.
  insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick", "answeredAt") values (a, t - 5, 0, 1, now() - interval '3 days') returning "answeredAt" into v_at;
  if v_at <> now() then raise exception 'answer: client time kept'; end if;
  begin
    insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (a, t + 1, 0, 1);
    raise exception 'answer: tomorrow accepted';
  exception when raise_exception then
    if sqlerrm <> 'love_season_answer.not_open' then raise; end if;
  end;
  begin
    insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (a, t - 6, 0, 1);
    raise exception 'answer: a day before chapter 3 accepted';
  exception when raise_exception then
    if sqlerrm <> 'love_season_answer.day' then raise; end if;
  end;
  begin
    insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (a, t - 5, 0, 2);
    raise exception 'answer: second answer for a day accepted';
  exception when unique_violation then null; end;
  begin
    update "LoveSeasonAnswer" set "pick" = 2 where "playerId" = a;
    raise exception 'answer: changed';
  exception when raise_exception then
    if sqlerrm <> 'love_season_answer.frozen' then raise; end if;
  end;
  begin
    insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (a, t, 0, 3);
    raise exception 'answer: pick 3 accepted';
  exception when check_violation then null; end;

  -- Group: 5 different days among its members, right or wrong ("Bé" fills some of them).
  insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (a, t - 4, 0, 0), (a, t - 3, 0, 2), (b, t - 3, 0, 0);
  begin
    insert into "LoveSeasonChapter"("groupId", "chapter") values (g, 3);
    raise exception 'chapter 3 with 3 days';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.not_met' then raise; end if;
  end;
  insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (b, t - 2, 1, 0), (b, t, 2, 1);
  insert into "LoveSeasonChapter"("groupId", "chapter") values (g, 3);
  begin
    insert into "LoveSeasonChapter"("playerId", "chapter") values (a, 3);
    raise exception 'player chapter 3 with 3 days';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.not_met' then raise; end if;
  end;

  -- SEASON share links: the chapter in "score", no game.
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('SEA0000001', 'SEASON', a, 'copy', 3);
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('SEA0000002', 'SEASON', a, 'copy', 4);
    raise exception 'share: chapter 4 accepted';
  exception when check_violation then null; end;
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score", "gameSlug") values ('SEA0000003', 'SEASON', a, 'copy', 1, 'x');
    raise exception 'share: game on a season card accepted';
  exception when check_violation then null; end;
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('AST0000001', 'ASTRO', a, 'copy', 1);
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel") values ('PLN0000001', 'PLAN', a, 'copy');

  -- Deleting the group takes its chapters; the player's own stay.
  delete from "FriendGroup" where "id" = g;
  select count(*) into n from "LoveSeasonChapter" where "groupId" is not null;
  if n <> 0 then raise exception 'group rows left after delete (%)', n; end if;
  select count(*) into n from "LoveSeasonChapter" where "playerId" = b;
  if n <> 1 then raise exception 'player rows lost (%)', n; end if;
end $$;

-- A chapter not started yet is refused; after the last day for writes nothing is written; after
-- chapter 3 ends, no answer.
create or replace function app_private.love_season_start(p_n smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-3, 2, 9, 17, 30])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
$$;
do $$
declare
  p uuid := gen_random_uuid();
begin
  insert into "Player"("id", "secretHash") values (p, repeat('c', 64));
  begin
    insert into "LoveSeasonChapter"("playerId", "chapter") values (p, 2);
    raise exception 'chapter 2 accepted before it starts';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.not_open' then raise; end if;
  end;
end $$;

create or replace function app_private.love_season_start(p_n smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-40, -33, -27, -19, -1])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
$$;
do $$
declare
  p uuid := gen_random_uuid();
begin
  insert into "Player"("id", "secretHash") values (p, repeat('b', 64));
  begin
    insert into "LoveSeasonChapter"("playerId", "chapter") values (p, 2);
    raise exception 'accepted after the close';
  exception when raise_exception then
    if sqlerrm <> 'love_season_chapter.closed' then raise; end if;
  end;
  begin
    insert into "LoveSeasonAnswer"("playerId", "day", "setNo", "pick") values (p, app_private.love_season_day(3::smallint), 0, 0);
    raise exception 'answer accepted after chapter 3';
  exception when raise_exception then
    if sqlerrm <> 'love_season_answer.closed' then raise; end if;
  end;
end $$;
