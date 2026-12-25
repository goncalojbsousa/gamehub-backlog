-- S1 · group planet progress: deputies, greeting, weekly goal, level-ups, change log.
do $$
declare
  o uuid := gen_random_uuid();
  d1 uuid := gen_random_uuid();
  d2 uuid := gen_random_uuid();
  d3 uuid := gen_random_uuid();
  g uuid; n int;
begin
  insert into "Player"("id", "secretHash") values (o, repeat('a', 64)), (d1, repeat('b', 64)), (d2, repeat('c', 64)), (d3, repeat('d', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 10A', o) returning "id" into g;
  insert into "FriendGroupMember"("groupId", "playerId", "role", "nickname") values
    (g, o, 'OWNER', 'Khánh'), (g, d1, 'MEMBER', 'Na'), (g, d2, 'MEMBER', 'Tuấn'), (g, d3, 'MEMBER', 'Linh');

  -- Deputies: a new role, two at most.
  update "FriendGroupMember" set "role" = 'DEPUTY' where "groupId" = g and "playerId" in (d1, d2);
  begin
    update "FriendGroupMember" set "role" = 'DEPUTY' where "groupId" = g and "playerId" = d3;
    raise exception 'deputy: a third one accepted';
  exception when check_violation then null; end;
  -- Saving a deputy again is not a third one.
  update "FriendGroupMember" set "role" = 'DEPUTY', "nickname" = 'Bé Na' where "groupId" = g and "playerId" = d1;
  begin
    update "FriendGroupMember" set "role" = 'BOSS' where "groupId" = g and "playerId" = d3;
    raise exception 'role: unknown role accepted';
  exception when check_violation then null; end;
  update "FriendGroupMember" set "role" = 'MEMBER' where "groupId" = g and "playerId" = d2;
  update "FriendGroupMember" set "role" = 'DEPUTY' where "groupId" = g and "playerId" = d3;

  -- Greeting: one line.
  update "FriendGroup" set "planetGreeting" = 'Chào mừng tới Lớp 10A!' where "id" = g;
  begin
    update "FriendGroup" set "planetGreeting" = E'hai\ndòng' where "id" = g;
    raise exception 'greeting: a line break accepted';
  exception when check_violation then null; end;

  -- Weekly goal: Mondays only, goal at least 500, reached only with enough XP.
  insert into "GroupPlanetWeek"("groupId", "weekStart", "goal", "activePlayers", "xp") values (g, date '2026-12-14', 1000, 4, 300);
  begin
    insert into "GroupPlanetWeek"("groupId", "weekStart", "goal") values (g, date '2026-12-15', 500);
    raise exception 'week: a Tuesday accepted';
  exception when check_violation then null; end;
  begin
    insert into "GroupPlanetWeek"("groupId", "weekStart", "goal") values (g, date '2026-12-07', 250);
    raise exception 'week: goal under 500 accepted';
  exception when check_violation then null; end;
  begin
    update "GroupPlanetWeek" set "reachedAt" = now() where "groupId" = g;
    raise exception 'week: reached below the goal';
  exception when check_violation then null; end;
  update "GroupPlanetWeek" set "xp" = 1020, "reachedAt" = now() where "groupId" = g;

  -- Level-ups: one per week, level 2..99.
  insert into "GroupPlanetLevelUp"("groupId", "level", "weekStart", "xp", "contributors", "days") values (g, 2, date '2026-12-14', 1020, 4, 5);
  begin
    insert into "GroupPlanetLevelUp"("groupId", "level", "weekStart", "xp", "contributors", "days") values (g, 3, date '2026-12-14', 1020, 4, 5);
    raise exception 'level-up: two in one week';
  exception when unique_violation then null; end;
  begin
    insert into "GroupPlanetLevelUp"("groupId", "level", "weekStart", "xp", "contributors", "days") values (g, 1, date '2026-12-07', 0, 0, 1);
    raise exception 'level-up: level 1 accepted';
  exception when check_violation then null; end;

  -- Log: fixed actions; a player who goes keeps the line with its nickname.
  insert into "GroupPlanetLog"("groupId", "playerId", "nickname", "action", "detail") values (g, o, 'Khánh', 'BORN', '12,-40,7'), (g, d3, 'Linh', 'THEME', 'ngo');
  begin
    insert into "GroupPlanetLog"("groupId", "action") values (g, 'HACK');
    raise exception 'log: unknown action accepted';
  exception when check_violation then null; end;
  delete from "Player" where "id" = d3;
  select count(*) into n from "GroupPlanetLog" where "groupId" = g and "playerId" is null and "nickname" = 'Linh';
  if n <> 1 then raise exception 'log: line lost with its player (%)', n; end if;

  -- Deleting the group takes its planet rows with it.
  delete from "FriendGroup" where "id" = g;
  select (select count(*) from "GroupPlanetWeek" where "groupId" = g) + (select count(*) from "GroupPlanetLevelUp" where "groupId" = g)
       + (select count(*) from "GroupPlanetLog" where "groupId" = g) into n;
  if n <> 0 then raise exception 'cascade: % rows left', n; end if;
end $$;
