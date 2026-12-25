-- H1 · Hành trình: one road for every ship, completed stages are final.
do $$
declare
  me uuid := gen_random_uuid();
  other uuid := gen_random_uuid();
  g uuid;
  s1 bigint;
  n int;
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64)), (other, repeat('b', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 10A', me) returning "id" into g;

  -- A ship is a group or a player, never both or neither.
  begin
    insert into "JourneyStage"("groupId", "playerId", "stage") values (g, me, 1);
    raise exception 'ship: both accepted';
  exception when check_violation then null; end;
  begin
    insert into "JourneyStage"("stage") values (1);
    raise exception 'ship: none accepted';
  exception when check_violation then null; end;

  -- Stage 2 cannot open before stage 1 is complete.
  begin
    insert into "JourneyStage"("groupId", "stage") values (g, 2);
    raise exception 'order: stage 2 first accepted';
  exception when check_violation then null; end;

  insert into "JourneyStage"("groupId", "stage") values (g, 1) returning "id" into s1;
  begin
    insert into "JourneyStage"("groupId", "stage") values (g, 2);
    raise exception 'order: stage 2 before stage 1 completed accepted';
  exception when check_violation then null; end;

  -- One row per ship and stage.
  begin
    insert into "JourneyStage"("groupId", "stage") values (g, 1);
    raise exception 'unique: second stage 1 accepted';
  exception when unique_violation then null; end;

  -- Completing needs target and member count; a group counts at least 2.
  begin
    update "JourneyStage" set "completedAt" = now() where "id" = s1;
    raise exception 'done: no target accepted';
  exception when check_violation then null; end;
  begin
    update "JourneyStage" set "completedAt" = now(), "target" = 1500, "memberCount" = 1 where "id" = s1;
    raise exception 'done: group of 1 accepted';
  exception when check_violation then null; end;

  update "JourneyStage" set "completedAt" = now(), "target" = 3000, "memberCount" = 2 where "id" = s1;

  -- Completed is final: no undo, no new numbers, no delete on its own.
  begin
    update "JourneyStage" set "completedAt" = null, "target" = null, "memberCount" = null where "id" = s1;
    raise exception 'final: undo accepted';
  exception when check_violation then null; end;
  begin
    update "JourneyStage" set "target" = 10 where "id" = s1;
    raise exception 'final: target change accepted';
  exception when check_violation then null; end;
  begin
    delete from "JourneyStage" where "id" = s1;
    raise exception 'final: delete accepted';
  exception when check_violation then null; end;

  -- Now stage 2 opens.
  insert into "JourneyStage"("groupId", "stage", "xpAtStart") values (g, 2, 3000);

  -- Another ship has its own road: a player alone starts at 1, counts as 1.
  begin
    insert into "JourneyStage"("playerId", "stage") values (other, 2);
    raise exception 'order: other ship skipped';
  exception when check_violation then null; end;
  insert into "JourneyStage"("playerId", "stage") values (other, 1);
  begin
    update "JourneyStage" set "completedAt" = now(), "target" = 3000, "memberCount" = 2 where "playerId" = other;
    raise exception 'done: player counted 2';
  exception when check_violation then null; end;
  update "JourneyStage" set "completedAt" = now(), "target" = 1500, "memberCount" = 1 where "playerId" = other;

  -- A stage cannot be born complete.
  begin
    insert into "JourneyStage"("playerId", "stage", "completedAt", "target", "memberCount") values (other, 2, now(), 600, 1);
    raise exception 'insert: born complete accepted';
  exception when check_violation then null; end;

  -- Deleting the ship takes its stages with it.
  delete from "FriendGroup" where "id" = g;
  select count(*) into n from "JourneyStage" where "groupId" = g;
  if n <> 0 then raise exception 'cascade: % rows left', n; end if;
  delete from "Player" where "id" = other;
  select count(*) into n from "JourneyStage" where "playerId" = other;
  if n <> 0 then raise exception 'cascade: player rows left'; end if;

  delete from "Player" where "id" = me;
end $$;
