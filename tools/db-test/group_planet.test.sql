-- Group planet core: theme, level, XP, coordinates and the map flag.
do $$
declare
  p uuid := gen_random_uuid();
  a uuid; b uuid; f uuid; n int; lvl int; xp int; t text;
begin
  insert into "Player"("id", "secretHash") values (p, repeat('d', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Nhóm A', p) returning "id", "planetLevel", "planetXp", "planetTheme" into a, lvl, xp, t;
  if lvl <> 1 or xp <> 0 or t is not null then raise exception 'defaults: level %, xp %, theme %', lvl, xp, t; end if;
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Nhóm B', p) returning "id" into b;
  insert into "FriendGroup"("name", "ownerPlayerId", "kind") values ('Cả nhà', p, 'FAMILY') returning "id" into f;

  update "FriendGroup" set "planetTheme" = 'ty_ran' where "id" = a;
  begin
    update "FriendGroup" set "planetTheme" = 'Bad Theme!' where "id" = a;
    raise exception 'theme: bad id accepted';
  exception when check_violation then null; end;

  begin
    update "FriendGroup" set "planetLevel" = 0 where "id" = a;
    raise exception 'level: 0 accepted';
  exception when check_violation then null; end;
  begin
    update "FriendGroup" set "planetXp" = -1 where "id" = a;
    raise exception 'xp: negative accepted';
  exception when check_violation then null; end;

  update "FriendGroup" set "posX" = 12, "posY" = -40, "posZ" = 7 where "id" = a;
  begin
    update "FriendGroup" set "posX" = 12, "posY" = -40, "posZ" = 7 where "id" = b;
    raise exception 'pos: two planets on one point';
  exception when unique_violation then null; end;
  begin
    update "FriendGroup" set "posX" = 1 where "id" = b;
    raise exception 'pos: partial coordinates accepted';
  exception when check_violation then null; end;
  begin
    update "FriendGroup" set "posX" = 100, "posY" = 0, "posZ" = 0 where "id" = b;
    raise exception 'pos: out of range accepted';
  exception when check_violation then null; end;
  begin
    update "FriendGroup" set "posX" = 4, "posY" = 4, "posZ" = 4 where "id" = b;
    raise exception 'pos: the centre kept for Game9K was taken';
  exception when check_violation then null; end;
  update "FriendGroup" set "posX" = 9, "posY" = 0, "posZ" = 0 where "id" = b;
  begin
    update "FriendGroup" set "posChangedAt" = now() where "id" = f;
    raise exception 'pos: change time without a position';
  exception when check_violation then null; end;
  -- Planets without a place do not collide.
  select count(*) into n from "FriendGroup" where "posX" is null and "id" in (f);
  if n <> 1 then raise exception 'pos: null positions %', n; end if;

  update "FriendGroup" set "onMap" = true where "id" = a;
  begin
    update "FriendGroup" set "onMap" = true where "id" = f;
    raise exception 'map: a family group was put on the map';
  exception when check_violation then null; end;
  begin
    update "FriendGroup" set "kind" = 'FAMILY' where "id" = a;
    raise exception 'map: a group on the map became a family';
  exception when check_violation then null; end;

  delete from "Player" where "id" = p;
end $$;
