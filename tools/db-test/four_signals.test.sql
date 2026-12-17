-- Chiến dịch "Bốn tín hiệu": decodes only once the chapter has started (database clock), chapter 1
-- needs the sparks (≤ 3 rounds a person a day), chapter 3 needs 5 days taken part; answers one a
-- day, never ahead of their day, never changed; the Earth base freezes on 28/12; SIGNAL share links.
--
-- The calendar is shifted around today inside this test's transaction (rolled back afterwards):
-- chapter 1 started 14 days ago, 2 seven days ago, 3 five days ago, 4 starts in 2 days.

-- The real calendar first.
do $$
begin
  if app_private.four_signals_start(1::smallint) <> timestamptz '2026-12-20 17:00:00+00' then raise exception 'calendar: chapter 1'; end if;
  if app_private.four_signals_day(2::smallint) <> date '2026-12-28' then raise exception 'calendar: chapter 2 day'; end if;
  if app_private.four_signals_day(3::smallint) <> date '2027-01-04' then raise exception 'calendar: chapter 3 day'; end if;
  if app_private.four_signals_day(4::smallint) <> date '2027-01-11' then raise exception 'calendar: chapter 4 day'; end if;
  if app_private.four_signals_day(5::smallint) <> date '2027-01-18' then raise exception 'calendar: end'; end if;
end $$;

create or replace function app_private.four_signals_start(p_n smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-14, -7, -5, 2, 9, 20])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
$$;

do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  lone uuid := gen_random_uuid();
  g uuid;
  t date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  ch1 date := app_private.four_signals_day(1::smallint);
  n int;
  v_at timestamptz;
begin
  insert into "Player"("id", "secretHash") select x, repeat('a', 64) from unnest(array[a, b, c, lone]) x;
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Nhà mình', a) returning "id" into g;
  insert into "FriendGroupMember"("groupId", "playerId", "nickname", "role") values (g, a, 'Bố', 'OWNER'), (g, b, 'Bé', 'MEMBER');

  -- Chapter 1: a group of 2 counts 2 → 20 sparks; at most 3 a person a day.
  insert into "PlayerDay"("playerId", "day", "rounds") values (a, ch1, 50), (a, ch1 + 1, 2), (b, ch1, 3);
  -- 3 + 2 + 3 = 8 sparks: not enough, however many rounds in one day.
  begin
    insert into "FourSignalsDecode"("groupId", "chapter") values (g, 1);
    raise exception 'decode: chapter 1 accepted with 8 sparks';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_met' then raise; end if;
  end;
  -- Rounds before or after the chapter's week do not count.
  insert into "PlayerDay"("playerId", "day", "rounds") values (a, ch1 - 1, 3), (b, ch1 + 7, 3);
  begin
    insert into "FourSignalsDecode"("groupId", "chapter") values (g, 1);
    raise exception 'decode: rounds outside the week counted';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_met' then raise; end if;
  end;
  insert into "PlayerDay"("playerId", "day", "rounds") values (b, ch1 + 1, 4), (b, ch1 + 2, 3), (a, ch1 + 2, 3);
  -- 8 + 3 + 3 + 3 = 17: still short.
  begin
    insert into "FourSignalsDecode"("groupId", "chapter") values (g, 1);
    raise exception 'decode: 17 sparks accepted';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_met' then raise; end if;
  end;
  insert into "PlayerDay"("playerId", "day", "rounds") values (a, ch1 + 3, 1), (b, ch1 + 3, 2);
  insert into "FourSignalsDecode"("groupId", "chapter", "decodedAt") values (g, 1, now() - interval '9 days') returning "decodedAt" into v_at;
  if v_at <> now() then raise exception 'decode: client time kept (%)', v_at; end if;
  -- Once per ship and chapter; never changed.
  begin
    insert into "FourSignalsDecode"("groupId", "chapter") values (g, 1);
    raise exception 'decode: twice for one chapter';
  exception when unique_violation then null; end;
  begin
    update "FourSignalsDecode" set "chapter" = 2 where "groupId" = g;
    raise exception 'decode: update accepted';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.frozen' then raise; end if;
  end;
  -- A ship is a group or a player, never both or neither.
  begin
    insert into "FourSignalsDecode"("groupId", "playerId", "chapter") values (g, a, 2);
    raise exception 'decode: both group and player accepted';
  exception when check_violation then null; end;

  -- A player alone needs 10 sparks: "Bé" has 3+3+3+3+2 = 14.
  insert into "FourSignalsDecode"("playerId", "chapter") values (b, 1);
  begin
    insert into "FourSignalsDecode"("playerId", "chapter") values (lone, 1);
    raise exception 'decode: a player without rounds decoded chapter 1';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_met' then raise; end if;
  end;

  -- Chapter 2: server-checked, open since 7 days ago.
  insert into "FourSignalsDecode"("groupId", "chapter") values (g, 2);
  -- Chapter 4 starts in 2 days: refused today.
  begin
    insert into "FourSignalsDecode"("groupId", "chapter") values (g, 4);
    raise exception 'decode: chapter 4 accepted before it starts';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_open' then raise; end if;
  end;

  -- Chapter 3 answers: days t-5 .. t are open; tomorrow is not; one answer a day, never changed.
  insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick", "answeredAt") values (a, t - 5, 0, 1, now() - interval '3 days') returning "answeredAt" into v_at;
  if v_at <> now() then raise exception 'answer: client time kept'; end if;
  begin
    insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (a, t + 1, 0, 1);
    raise exception 'answer: tomorrow accepted';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_answer.not_open' then raise; end if;
  end;
  begin
    insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (a, t - 6, 0, 1);
    raise exception 'answer: a day before chapter 3 accepted';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_answer.day' then raise; end if;
  end;
  begin
    insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (a, t - 5, 0, 2);
    raise exception 'answer: second answer for a day accepted';
  exception when unique_violation then null; end;
  begin
    update "FourSignalsAnswer" set "pick" = 2 where "playerId" = a;
    raise exception 'answer: changed';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_answer.frozen' then raise; end if;
  end;
  begin
    insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (a, t, 0, 3);
    raise exception 'answer: pick 3 accepted';
  exception when check_violation then null; end;

  -- Group: 5 different days among its members, right or wrong ("Bé" fills two of them).
  insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (a, t - 4, 0, 0), (a, t - 3, 0, 2), (b, t - 3, 0, 0);
  begin
    insert into "FourSignalsDecode"("groupId", "chapter") values (g, 3);
    raise exception 'decode: chapter 3 with 3 days';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_met' then raise; end if;
  end;
  insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (b, t - 2, 1, 0), (b, t, 2, 1);
  insert into "FourSignalsDecode"("groupId", "chapter") values (g, 3);
  -- "Bố" alone has 3 days: not enough for his own ship.
  begin
    insert into "FourSignalsDecode"("playerId", "chapter") values (a, 3);
    raise exception 'decode: player chapter 3 with 3 days';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.not_met' then raise; end if;
  end;

  -- SIGNAL share links: the chapter in "score", no game.
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('SIG0000001', 'SIGNAL', a, 'copy', 3);
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('SIG0000002', 'SIGNAL', a, 'copy', 5);
    raise exception 'share: chapter 5 accepted';
  exception when check_violation then null; end;
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score", "gameSlug") values ('SIG0000003', 'SIGNAL', a, 'copy', 1, 'x');
    raise exception 'share: game on a signal card accepted';
  exception when check_violation then null; end;
  -- Older kinds still accepted.
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('AST0000001', 'ASTRO', a, 'copy', 1);
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel") values ('PLN0000001', 'PLAN', a, 'copy');

  -- Deleting the group takes its decodes; the player's own stay.
  delete from "FriendGroup" where "id" = g;
  select count(*) into n from "FourSignalsDecode" where "groupId" is not null;
  if n <> 0 then raise exception 'decode: group rows left after delete (%)', n; end if;
  select count(*) into n from "FourSignalsDecode" where "playerId" = b;
  if n <> 1 then raise exception 'decode: player rows lost (%)', n; end if;
end $$;

-- Earth base: follows the group before chapter 2, may still be written once during chapter 2,
-- frozen from chapter 2 on, closed from chapter 3.
create or replace function app_private.four_signals_start(p_n smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-3, 4, 11, 18, 25, 39])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
$$;
do $$
declare
  p uuid := gen_random_uuid();
  g uuid;
  h uuid;
  n int;
begin
  insert into "Player"("id", "secretHash") values (p, repeat('c', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 6B', p) returning "id" into g;
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 6C', p) returning "id" into h;
  insert into "FourSignalsEarthBase"("groupId", "opened") values (g, 2);
  update "FourSignalsEarthBase" set "opened" = 5 where "groupId" = g;
  select "opened" into n from "FourSignalsEarthBase" where "groupId" = g;
  if n <> 5 then raise exception 'base: not updated before chapter 2'; end if;
  -- Chapter 2 began yesterday.
  create or replace function app_private.four_signals_start(p_n smallint) returns timestamptz
  language sql stable set search_path = '' as $f$
    select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-8, -1, 6, 13, 20, 34])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
  $f$;
  begin
    update "FourSignalsEarthBase" set "opened" = 9 where "groupId" = g;
    raise exception 'base: changed after chapter 2 started';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_base.frozen' then raise; end if;
  end;
  -- A group seen for the first time during chapter 2 still gets its base, once.
  insert into "FourSignalsEarthBase"("groupId", "opened") values (h, 4);
end $$;

-- After the last day for writes, nothing is decoded; after chapter 3 ends, no answer.
create or replace function app_private.four_signals_start(p_n smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Asia/Ho_Chi_Minh')::date + (array[-40, -33, -26, -19, -12, -1])[p_n])::timestamp at time zone 'Asia/Ho_Chi_Minh'
$$;
do $$
declare
  p uuid := gen_random_uuid();
begin
  insert into "Player"("id", "secretHash") values (p, repeat('b', 64));
  begin
    insert into "FourSignalsDecode"("playerId", "chapter") values (p, 2);
    raise exception 'decode: accepted after the close';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_decode.closed' then raise; end if;
  end;
  begin
    insert into "FourSignalsAnswer"("playerId", "day", "setNo", "pick") values (p, app_private.four_signals_day(3::smallint), 0, 0);
    raise exception 'answer: accepted after chapter 3';
  exception when raise_exception then
    if sqlerrm <> 'four_signals_answer.closed' then raise; end if;
  end;
  begin
    insert into "FourSignalsEarthBase"("groupId", "opened") select "id", 1 from "FriendGroup" limit 1;
  exception when raise_exception then
    if sqlerrm <> 'four_signals_base.closed' then raise; end if;
  end;
end $$;
