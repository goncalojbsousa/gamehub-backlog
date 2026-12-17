-- S9 · Xưởng hành tinh: the saved world and the space planets of a group.
do $$
declare
  me uuid := gen_random_uuid();
  g uuid;
  n int;
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Xưởng', me) returning "id" into g;

  insert into "GroupPlanetWorld"("groupId", "world", "updatedBy")
  values (g, '{"v":1,"name":"","theme":"meadow","time":"auto","actions":[{"t":"tree","d":[0,1,0]}],"planets":[]}', me);

  -- One world per group.
  begin
    insert into "GroupPlanetWorld"("groupId", "world") values (g, '{}');
    raise exception 'world: a second row accepted';
  exception when unique_violation then null; end;

  -- An object, never an array or a number.
  begin
    update "GroupPlanetWorld" set "world" = '[1,2]' where "groupId" = g;
    raise exception 'world: an array accepted';
  exception when check_violation then null; end;

  -- At most 64 KiB.
  begin
    update "GroupPlanetWorld" set "world" = jsonb_build_object('name', repeat('x', 70000)) where "groupId" = g;
    raise exception 'world: 70 kB accepted';
  exception when check_violation then null; end;

  -- Saving with the revision seen: the second writer with the old revision changes nothing.
  update "GroupPlanetWorld" set "rev" = "rev" + 1 where "groupId" = g and "rev" = 1;
  update "GroupPlanetWorld" set "rev" = "rev" + 1 where "groupId" = g and "rev" = 1;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'world: stale revision wrote'; end if;

  -- Space planets: six slots, scene ranges, known rings.
  insert into "GroupSpacePlanet"("groupId", "slot", "name", "x", "y", "z", "radius", "themeId", "ring")
  values (g, 1, 'Kepler', 3.4, 1.2, -1.8, 0.65, 'saturn', 'saturn');
  begin
    insert into "GroupSpacePlanet"("groupId", "slot", "x", "y", "z", "radius", "themeId") values (g, 1, 0, 0, 0, 0.5, 'meadow');
    raise exception 'space: two planets in one slot';
  exception when unique_violation then null; end;
  begin
    insert into "GroupSpacePlanet"("groupId", "slot", "x", "y", "z", "radius", "themeId") values (g, 7, 0, 0, 0, 0.5, 'meadow');
    raise exception 'space: a seventh slot accepted';
  exception when check_violation then null; end;
  begin
    insert into "GroupSpacePlanet"("groupId", "slot", "x", "y", "z", "radius", "themeId") values (g, 2, 0, 9, 0, 0.5, 'meadow');
    raise exception 'space: y outside -8..8 accepted';
  exception when check_violation then null; end;
  begin
    insert into "GroupSpacePlanet"("groupId", "slot", "x", "y", "z", "radius", "themeId", "ring") values (g, 2, 0, 0, 0, 0.5, 'meadow', 'disco');
    raise exception 'space: unknown ring accepted';
  exception when check_violation then null; end;
  begin
    insert into "GroupSpacePlanet"("groupId", "slot", "x", "y", "z", "radius", "themeId") values (g, 2, 0, 0, 0, 3, 'meadow');
    raise exception 'space: radius 3 accepted';
  exception when check_violation then null; end;
  begin
    insert into "GroupSpacePlanet"("groupId", "slot", "name", "x", "y", "z", "radius", "themeId") values (g, 2, e'a\nb', 0, 0, 0, 0.5, 'meadow');
    raise exception 'space: a two-line name accepted';
  exception when check_violation then null; end;

  -- RLS on, nothing for anon.
  if not (select relrowsecurity from pg_class where relname = 'GroupPlanetWorld') then raise exception 'world: RLS off'; end if;
  if not (select relrowsecurity from pg_class where relname = 'GroupSpacePlanet') then raise exception 'space: RLS off'; end if;
  if has_table_privilege('anon', '"GroupPlanetWorld"', 'select') or has_table_privilege('anon', '"GroupSpacePlanet"', 'select') then
    raise exception 'anon can read the workshop';
  end if;

  -- Deleting the group takes its world and planets with it; deleting the player keeps the world.
  delete from "Player" where "id" = me;
  select count(*) into n from "GroupPlanetWorld" where "groupId" = g;
  if n <> 0 then raise exception 'world outlived its group (owner cascade)'; end if;
  select count(*) into n from "GroupSpacePlanet" where "groupId" = g;
  if n <> 0 then raise exception 'space planets outlived their group'; end if;
end $$;
