-- J4 · Bản đồ 9K: một nhóm bạn không có toạ độ vẫn nhận tim và vào Hành tinh tuần
-- khi đã bật hiện; nhóm tắt hiện và nhóm gia đình vẫn bị từ chối.
do $$
declare
  me uuid := gen_random_uuid();
  other uuid := gen_random_uuid();
  a uuid; off uuid; fam uuid;
  wk date := date '2027-01-11';
  prev date := date '2027-01-04';
  n int;
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64)), (other, repeat('b', 64));
  insert into "FriendGroup"("name", "ownerPlayerId", "onMap") values ('Không toạ độ', other, true) returning "id" into a;
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Tắt hiện', other) returning "id" into off;
  insert into "FriendGroup"("name", "ownerPlayerId", "kind", "onMap") values ('Cả nhà', other, 'FAMILY', false) returning "id" into fam;
  if (select "posX" from "FriendGroup" where "id" = a) is not null then raise exception 'new group got a position'; end if;

  insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, prev, a);

  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, off);
    raise exception 'heart: group off the map accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.hidden' then raise; end if;
  end;
  begin
    insert into "PlanetHeart"("playerId", "weekStart", "groupId") values (me, wk, fam);
    raise exception 'heart: family group accepted';
  exception when raise_exception then
    if sqlerrm <> 'planet_heart.hidden' then raise; end if;
  end;

  n := app_private.pick_planets_of_week(wk);
  if n <> 1 then raise exception 'planet of week: expected 1, got %', n; end if;
  if (select "groupId" from "PlanetOfWeek" where "weekStart" = wk and "rank" = 1) <> a then
    raise exception 'planet of week: wrong group';
  end if;
end $$;
