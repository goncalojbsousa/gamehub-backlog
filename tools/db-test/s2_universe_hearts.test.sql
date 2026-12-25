-- S2 · 9K universe: hearts (3 a week, 1 per planet, never to your own group,
-- only to planets on the map), Hành tinh tuần (top 3 of last week, once a
-- quarter) and reports.
do $$
declare
  me uuid := gen_random_uuid();
  other uuid := gen_random_uuid();
  fan uuid := gen_random_uuid();
  mine uuid; a uuid; b uuid; c uuid; d uuid; hidden uuid; fam uuid;
  wk date := date '2027-01-11';   -- a Monday
  prev date := date '2027-01-04';
  n int; r record;
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64)), (other, repeat('b', 64)), (fan, repeat('c', 64));
  insert into "FriendGroup"("name", "ownerPlayerId", "posX", "posY", "posZ", "onMap") values ('Của tôi', me, 20, 0, 0, true) returning "id" into mine;
  insert into "FriendGroupMember"("groupId", "playerId", "role", "nickname") values (mine, me, 'OWNER', 'Tôi');
  insert into "FriendGroup"("name", "ownerPlayerId", "posX", "posY", "posZ", "onMap") values ('A', other, 30, 0, 0, true) returning "id" into a;
  insert into "FriendGroup"("name", "ownerPlayerId", "posX", "posY", "posZ", "onMap") values ('B', other, 40, 0, 0, true) returning "id" into b;
  insert into "FriendGroup"("name", "ownerPlayerId", "posX", "posY", "posZ", "onMap") values ('C', other, 50, 0, 0, true) returning "id" into c;
  insert into "FriendGroup"("name", "ownerPlayerId", "posX", "posY", "posZ", "onMap") values ('D', other, 60, 0, 0, true) returning "id" into d;
  insert into "FriendGroup"("name", "ownerPlayerId", "posX", "posY", "posZ") values ('Ẩn', other, 70, 0, 0) returning "id" into hidden;
  insert into "FriendGroup"("name", "ownerPlayerId", "kind") values ('Cả nhà', other, 'FAMILY') returning "id" into fam;

  -- Hearts must be dated on a Monday.
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, date '2027-01-12', a);
    raise exception 'heart: a Tuesday week start accepted';
  exception when check_violation then null; end;

  -- Not to my own group.
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, mine);
    raise exception 'heart: own group accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.own' then raise; end if;
  end;

  -- Not to a planet off the map, nor to a family group.
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, hidden);
    raise exception 'heart: hidden planet accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.hidden' then raise; end if;
  end;
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, fam);
    raise exception 'heart: family group accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.hidden' then raise; end if;
  end;

  -- One heart per planet per person per week.
  insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, a);
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, a);
    raise exception 'heart: twice to one planet';
  exception when unique_violation then null; end;

  -- Three a week.
  insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, b), (me, wk, c);
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, d);
    raise exception 'heart: a fourth heart accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.limit' then raise; end if;
  end;
  -- A new week gives three again, and the same planet can get one again.
  insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk + 7, a), (me, wk + 7, d);

  -- Hành tinh tuần for wk + 7 counts the hearts of wk:
  -- A: me, other, fan (3) · B: me, fan (2) · C: me (1) · D: other, fan, then hidden (2, later).
  insert into "PlanetHeart"("playerId", "weekStart", "groupId", "createdAt") values
    (other, wk, a, '2027-01-11 10:00+07'), (fan, wk, a, '2027-01-11 11:00+07'),
    (fan, wk, b, '2027-01-12 09:00+07'),
    (other, wk, d, '2027-01-13 09:00+07'), (fan, wk, d, '2027-01-14 09:00+07');
  update "PlanetHeart" set "createdAt" = '2027-01-11 09:00+07' where "playerId" = me and "weekStart" = wk;

  begin
    perform app_private.pick_planets_of_week(date '2027-01-19');
    raise exception 'pick: a Tuesday accepted';
  exception when raise_exception then
    if sqlerrm not like '%not a Monday%' then raise; end if;
  end;

  n := app_private.pick_planets_of_week(wk + 7);
  if n <> 3 then raise exception 'pick: % planets', n; end if;
  -- B and D both have 2; B reached 2 first.
  for r in select "rank", "groupId", "hearts" from "PlanetOfWeek" where "weekStart" = wk + 7 order by "rank" loop
    if (r."rank" = 1 and (r."groupId" <> a or r."hearts" <> 3))
       or (r."rank" = 2 and (r."groupId" <> b or r."hearts" <> 2))
       or (r."rank" = 3 and (r."groupId" <> d or r."hearts" <> 2)) then
      raise exception 'pick: rank % is % with % hearts', r."rank", r."groupId", r."hearts";
    end if;
  end loop;
  -- Picking again changes nothing.
  n := app_private.pick_planets_of_week(wk + 7);
  if n <> 0 then raise exception 'pick: second run picked %', n; end if;

  -- Next week, same quarter: A, B, D already picked; C (1 heart in wk+7? none) —
  -- give hearts in wk + 7 to A (already: me) and C.
  insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (fan, wk + 7, c);
  n := app_private.pick_planets_of_week(wk + 14);
  if n <> 1 then raise exception 'pick: quarter rule let % planets in', n; end if;
  select "groupId" into r from "PlanetOfWeek" where "weekStart" = wk + 14;
  if r."groupId" <> c then raise exception 'pick: quarter rule picked the wrong planet'; end if;

  -- The quarter key refuses a second pick in the same quarter written by hand.
  begin
    insert into "PlanetOfWeek"("weekStart", "rank", "groupId", "hearts") values (wk + 21, 1, a, 5);
    raise exception 'pick: twice in one quarter';
  exception when unique_violation then null; end;
  -- A new quarter is fine.
  insert into "PlanetOfWeek"("weekStart", "rank", "groupId", "hearts") values (date '2027-04-05', 1, a, 5);

  -- A planet turned off the map is not picked.
  insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (other, date '2027-04-05', b);
  update "FriendGroup" set "onMap" = false where "id" = b;
  n := app_private.pick_planets_of_week(date '2027-04-12');
  if n <> 0 then raise exception 'pick: a hidden planet was picked'; end if;
  -- ...and gets no new hearts.
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (fan, date '2027-04-12', b);
    raise exception 'heart: planet off the map accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.hidden' then raise; end if;
  end;

  -- No rank 0 or 4, no empty pick.
  begin
    insert into "PlanetOfWeek"("weekStart", "rank", "groupId", "hearts") values (date '2027-05-03', 4, d, 1);
    raise exception 'pick: rank 4 accepted';
  exception when check_violation then null; end;
  begin
    insert into "PlanetOfWeek"("weekStart", "rank", "groupId", "hearts") values (date '2027-05-03', 1, d, 0);
    raise exception 'pick: 0 hearts accepted';
  exception when check_violation then null; end;

  -- Reports: one per person and planet, fixed reasons.
  insert into "PlanetReport"("groupId", "playerId", "reason") values (a, me, 'NAME');
  begin
    insert into "PlanetReport"("groupId", "playerId", "reason") values (a, me, 'SCAM');
    raise exception 'report: twice';
  exception when unique_violation then null; end;
  begin
    insert into "PlanetReport"("groupId", "playerId", "reason") values (a, fan, 'SPAM');
    raise exception 'report: free reason accepted';
  exception when check_violation then null; end;

  -- Deleting a group takes its hearts, picks and reports with it.
  delete from "FriendGroup" where "id" = a;
  select count(*) into n from "PlanetHeart" where "groupId" = a;
  if n <> 0 then raise exception 'cascade: % hearts left', n; end if;
  select count(*) into n from "PlanetOfWeek" where "groupId" = a;
  if n <> 0 then raise exception 'cascade: % picks left', n; end if;
  select count(*) into n from "PlanetReport" where "groupId" = a;
  if n <> 0 then raise exception 'cascade: % reports left', n; end if;

  -- RLS on, no policy.
  select count(*) into n from pg_class where relname in ('PlanetHeart', 'PlanetOfWeek', 'PlanetReport') and relrowsecurity;
  if n <> 3 then raise exception 'rls: on for % tables', n; end if;
  select count(*) into n from pg_policies where tablename in ('PlanetHeart', 'PlanetOfWeek', 'PlanetReport');
  if n <> 0 then raise exception 'rls: % policies', n; end if;
end $$;
