-- Family groups: kind, parent and child flags, and games sent between members.
do $$
declare
  ba uuid := gen_random_uuid(); con uuid := gen_random_uuid(); la uuid := gen_random_uuid();
  g uuid; k text; n int;
begin
  insert into "Player"("id", "secretHash") values (ba, repeat('a', 64)), (con, repeat('b', 64)), (la, repeat('c', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Cả nhà', ba) returning "id", "kind" into g, k;
  if k <> 'FRIENDS' then raise exception 'kind: default is %', k; end if;
  update "FriendGroup" set "kind" = 'FAMILY' where "id" = g;
  begin
    update "FriendGroup" set "kind" = 'CLAN' where "id" = g;
    raise exception 'kind: unknown kind accepted';
  exception when check_violation then null; end;

  insert into "FriendGroupMember"("groupId", "playerId", "role", "nickname") values (g, ba, 'OWNER', 'Ba'), (g, con, 'MEMBER', 'Na');
  select count(*) into n from "FriendGroupMember" where "groupId" = g and ("guardian" or "guided" or "dailyMinutes" is not null);
  if n <> 0 then raise exception 'member: following is on by default'; end if;
  update "FriendGroupMember" set "guardian" = true where "groupId" = g and "playerId" = ba;
  update "FriendGroupMember" set "guided" = true, "dailyMinutes" = 60 where "groupId" = g and "playerId" = con;
  begin
    update "FriendGroupMember" set "dailyMinutes" = 45 where "groupId" = g and "playerId" = con;
    raise exception 'member: odd limit accepted';
  exception when check_violation then null; end;
  begin
    update "FriendGroupMember" set "guided" = true where "groupId" = g and "playerId" = ba;
    raise exception 'member: a parent cannot be guided';
  exception when check_violation then null; end;

  insert into "FamilyGameGift"("groupId", "fromPlayerId", "toPlayerId", "gameSlug") values (g, ba, con, 'golfy');
  begin
    insert into "FamilyGameGift"("groupId", "fromPlayerId", "toPlayerId", "gameSlug") values (g, ba, con, 'golfy');
    raise exception 'gift: same game twice';
  exception when unique_violation then null; end;
  update "FamilyGameGift" set "closedAt" = now() where "groupId" = g;
  insert into "FamilyGameGift"("groupId", "fromPlayerId", "toPlayerId", "gameSlug", "note") values (g, con, ba, 'golfy', 'TOGETHER'), (g, ba, con, 'golfy', 'BEAT');
  begin
    insert into "FamilyGameGift"("groupId", "fromPlayerId", "toPlayerId", "gameSlug") values (g, la, con, 'sudoku');
    raise exception 'gift: outsider could send';
  exception when foreign_key_violation then null; end;
  begin
    insert into "FamilyGameGift"("groupId", "fromPlayerId", "toPlayerId", "gameSlug", "note") values (g, ba, con, 'sudoku', 'HELLO');
    raise exception 'gift: free note accepted';
  exception when check_violation then null; end;

  delete from "FriendGroupMember" where "groupId" = g and "playerId" = con;
  select count(*) into n from "FamilyGameGift" where "groupId" = g;
  if n <> 0 then raise exception 'gift: % left after leaving', n; end if;
  if not (select relrowsecurity from pg_class where relname = 'FamilyGameGift') then raise exception 'gift: RLS off'; end if;
  delete from "Player" where "id" in (ba, con, la);
end $$;
