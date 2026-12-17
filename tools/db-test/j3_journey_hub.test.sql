-- H1 · J3: the H3 moment is marked seen only for completed stages; JOURNEY share links name a stage.
do $$
declare
  me uuid := gen_random_uuid();
  s1 bigint;
  s2 bigint;
  n int;
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64));
  insert into "JourneyStage"("playerId", "stage") values (me, 1) returning "id" into s1;

  -- An open stage has no moment yet.
  begin
    insert into "JourneyMomentSeen"("stageId", "playerId") values (s1, me);
    raise exception 'seen: open stage accepted';
  exception when check_violation then null; end;

  update "JourneyStage" set "completedAt" = now(), "target" = 1500, "memberCount" = 1 where "id" = s1;
  insert into "JourneyMomentSeen"("stageId", "playerId") values (s1, me);
  insert into "JourneyMomentSeen"("stageId", "playerId") values (s1, me) on conflict do nothing;
  select count(*) into n from "JourneyMomentSeen" where "playerId" = me;
  if n <> 1 then raise exception 'seen: expected one row, got %', n; end if;

  -- JOURNEY links carry the stage row in score and no game.
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('Jrny0001', 'JOURNEY', me, 'copy', s1);
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel") values ('Jrny0002', 'JOURNEY', me, 'copy');
    raise exception 'share: journey without stage accepted';
  exception when check_violation then null; end;
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score", "gameSlug") values ('Jrny0003', 'JOURNEY', me, 'copy', s1, 'snake');
    raise exception 'share: journey with a game accepted';
  exception when check_violation then null; end;
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel") values ('Jrny0004', 'WHATEVER', me, 'copy');
    raise exception 'share: unknown kind accepted';
  exception when check_violation then null; end;

  -- The ship going away takes its moments with it.
  insert into "JourneyStage"("playerId", "stage") values (me, 2) returning "id" into s2;
  delete from "Player" where "id" = me;
  select count(*) into n from "JourneyMomentSeen" where "stageId" in (s1, s2);
  if n <> 0 then raise exception 'cascade: % rows left', n; end if;
end $$;
