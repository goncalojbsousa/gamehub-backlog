-- S3 storyline: read marks, festival days (a met day stays met), group reward, badges.
do $$
declare
  p uuid := gen_random_uuid();
  q uuid := gen_random_uuid();
  outsider uuid := gen_random_uuid();
  g uuid; n int; m boolean; pl int; b uuid;
begin
  insert into "Player"("id", "secretHash") values (p, repeat('a', 64)), (q, repeat('b', 64)), (outsider, repeat('c', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 10A', p) returning "id" into g;
  insert into "FriendGroupMember"("groupId", "playerId", "role", "nickname") values (g, p, 'OWNER', 'An'), (g, q, 'MEMBER', 'Bình');

  -- Read marks: members only, chapter 1..99, once per chapter.
  insert into "StoryChapterRead"("playerId", "groupId", "chapter") values (p, g, 1), (p, g, 2);
  insert into "StoryChapterRead"("playerId", "groupId", "chapter") values (p, g, 2) on conflict do nothing;
  select count(*) into n from "StoryChapterRead" where "playerId" = p;
  if n <> 2 then raise exception 'read: % marks', n; end if;
  begin
    insert into "StoryChapterRead"("playerId", "groupId", "chapter") values (outsider, g, 1);
    raise exception 'read: a non-member marked a chapter';
  exception when foreign_key_violation then null; end;
  begin
    insert into "StoryChapterRead"("playerId", "groupId", "chapter") values (p, g, 0);
    raise exception 'read: chapter 0 accepted';
  exception when check_violation then null; end;

  -- Festival days.
  insert into "StoryFestivalDay"("groupId", "festival", "day", "players", "members", "met")
    values (g, 'lunar-new-year-2027', '2027-01-30', 1, 2, true);
  begin
    insert into "StoryFestivalDay"("groupId", "festival", "day", "players", "members", "met")
      values (g, 'lunar-new-year-2027', '2027-01-31', 1, 3, true);
    raise exception 'day: met with less than half';
  exception when check_violation then null; end;
  begin
    insert into "StoryFestivalDay"("groupId", "festival", "day", "players", "members")
      values (g, 'lunar-new-year-2027', '2027-02-01', 3, 2);
    raise exception 'day: more players than members';
  exception when check_violation then null; end;
  begin
    insert into "StoryFestivalDay"("groupId", "festival", "day") values (g, 'Tết 2027', '2027-02-01');
    raise exception 'day: bad festival slug';
  exception when check_violation then null; end;

  -- A met day stays met when a later count is lower (someone joined or left).
  insert into "StoryFestivalDay"("groupId", "festival", "day", "players", "members", "met")
    values (g, 'lunar-new-year-2027', '2027-01-30', 1, 3, false)
    on conflict ("groupId", "festival", "day") do update
      set "players" = excluded."players", "members" = excluded."members", "met" = excluded."met", "updatedAt" = now();
  select "met", "players" into m, pl from "StoryFestivalDay" where "groupId" = g and "day" = '2027-01-30';
  if not m or pl <> 1 then raise exception 'day: met undone (met %, players %)', m, pl; end if;
  -- An unmet day can become met.
  insert into "StoryFestivalDay"("groupId", "festival", "day", "players", "members") values (g, 'lunar-new-year-2027', '2027-01-31', 0, 2);
  update "StoryFestivalDay" set "players" = 2, "met" = true where "groupId" = g and "day" = '2027-01-31';
  select "met" into m from "StoryFestivalDay" where "groupId" = g and "day" = '2027-01-31';
  if not m then raise exception 'day: could not become met'; end if;

  -- Reward: once per group and festival.
  insert into "StoryFestivalReward"("groupId", "festival", "metDays", "lanternUntil") values (g, 'lunar-new-year-2027', 9, '2027-03-07');
  insert into "StoryFestivalReward"("groupId", "festival", "metDays", "lanternUntil") values (g, 'lunar-new-year-2027', 10, '2027-03-07') on conflict do nothing;
  select "metDays" into pl from "StoryFestivalReward" where "groupId" = g;
  if pl <> 9 then raise exception 'reward: overwritten (%)', pl; end if;

  -- Badges: one per player, kept after the group is deleted.
  insert into "StoryBadge"("playerId", "badge", "groupId") values (p, 'tet2027_group', g), (q, 'tet2027_group', g);
  insert into "StoryBadge"("playerId", "badge", "groupId") values (p, 'tet2027_group', g) on conflict do nothing;
  begin
    insert into "StoryBadge"("playerId", "badge") values (p, 'Bad Badge');
    raise exception 'badge: bad id accepted';
  exception when check_violation then null; end;

  -- Leaving the group removes the member's read marks, not their badge.
  insert into "StoryChapterRead"("playerId", "groupId", "chapter") values (q, g, 1);
  delete from "FriendGroupMember" where "groupId" = g and "playerId" = q;
  select count(*) into n from "StoryChapterRead" where "playerId" = q;
  if n <> 0 then raise exception 'leave: % read marks left', n; end if;
  select count(*) into n from "StoryBadge" where "playerId" = q;
  if n <> 1 then raise exception 'leave: badge lost'; end if;
end $$;

do $$
declare
  p uuid := gen_random_uuid();
  g uuid; n int; b uuid;
begin
  insert into "Player"("id", "secretHash") values (p, repeat('e', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Cả nhà', p) returning "id" into g;
  insert into "FriendGroupMember"("groupId", "playerId", "role", "nickname") values (g, p, 'OWNER', 'Mẹ');
  insert into "StoryChapterRead"("playerId", "groupId", "chapter") values (p, g, 1);
  insert into "StoryFestivalDay"("groupId", "festival", "day", "players", "members", "met") values (g, 'lunar-new-year-2027', '2027-02-06', 1, 1, true);
  insert into "StoryFestivalReward"("groupId", "festival", "metDays", "lanternUntil") values (g, 'lunar-new-year-2027', 9, '2027-03-07');
  insert into "StoryBadge"("playerId", "badge", "groupId") values (p, 'tet2027_group', g);

  delete from "FriendGroup" where "id" = g;
  select count(*) into n from "StoryChapterRead" where "groupId" = g;
  if n <> 0 then raise exception 'delete: read marks left'; end if;
  select count(*) into n from "StoryFestivalDay" where "groupId" = g;
  if n <> 0 then raise exception 'delete: festival days left'; end if;
  select count(*) into n from "StoryFestivalReward" where "groupId" = g;
  if n <> 0 then raise exception 'delete: reward left'; end if;
  select "groupId" into b from "StoryBadge" where "playerId" = p and "badge" = 'tet2027_group';
  if not found then raise exception 'delete: the badge went with the group'; end if;
  if b is not null then raise exception 'delete: badge still points at the group'; end if;

  -- RLS is on for every story table.
  select count(*) into n from pg_class where relname in ('StoryChapterRead', 'StoryFestivalDay', 'StoryFestivalReward', 'StoryBadge') and relrowsecurity;
  if n <> 4 then raise exception 'rls: % of 4 tables', n; end if;
end $$;
