-- A group is a friend group unless it says family; nothing else is accepted.
do $$
declare p uuid := gen_random_uuid(); g uuid; k text;
begin
  insert into "Player"("id") values (p);
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 10A', p) returning "id", "kind" into g, k;
  if k <> 'FRIENDS' then raise exception 'kind: default is %', k; end if;
  update "FriendGroup" set "kind" = 'FAMILY' where "id" = g;
  begin
    update "FriendGroup" set "kind" = 'CLAN' where "id" = g;
    raise exception 'kind: unknown kind accepted';
  exception when check_violation then null; end;
  delete from "Player" where "id" = p;
end $$;
