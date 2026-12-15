-- Push reminders: subscriptions belong to a player and go with it.
do $$
declare pl uuid := 'f1000000-0000-4000-8000-000000000001';
begin
  insert into "Player"(id, "secretHash") values (pl, repeat('e', 64));
  insert into "PushSubscription"("playerId", endpoint, p256dh, auth) values (pl, 'https://push.example/1', 'BNcRdreALRFX', 'tBHItJI5svbp');
  begin
    insert into "PushSubscription"("playerId", endpoint, p256dh, auth) values (pl, 'https://push.example/1', 'x', 'y');
    raise exception 'push: duplicate endpoint accepted';
  exception when unique_violation then null; end;
  begin
    insert into "PushSubscription"("playerId", endpoint, p256dh, auth) values (pl, 'http://push.example/2', 'x', 'y');
    raise exception 'push: http endpoint accepted';
  exception when check_violation then null; end;
  delete from "Player" where id = pl;
  if exists (select 1 from "PushSubscription" where endpoint = 'https://push.example/1') then raise exception 'push: subscription outlived player'; end if;
end $$;
