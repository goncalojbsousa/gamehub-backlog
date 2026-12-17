-- Tuần lễ Ba Vật Thể: runs keep the database clock and a daily cap, Fermi answers stay inside the
-- group, missions only count during the week (database clock) and with their proof, ORBIT links.
do $$
declare
  me uuid := gen_random_uuid();
  other uuid := gen_random_uuid();
  g uuid;
  run bigint;
  ans bigint;
  v_at timestamptz;
  n int;
  b jsonb := '[{"m":1,"p":{"x":0.97,"y":-0.24,"z":0},"v":{"x":0.46,"y":0.43,"z":0}},{"m":1,"p":{"x":-0.97,"y":0.24,"z":0},"v":{"x":0.46,"y":0.43,"z":0}},{"m":1,"p":{"x":0,"y":0,"z":0},"v":{"x":-0.93,"y":-0.86,"z":0}}]';
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64)), (other, repeat('b', 64));
  insert into "FriendGroup"("name", "ownerPlayerId") values ('Lớp 10A', me) returning "id" into g;
  insert into "FriendGroupMember"("groupId", "playerId", "role", "nickname") values (g, me, 'OWNER', 'Bống');

  -- A run: the database clock whatever is sent; bad presets, outcomes and shapes refused.
  insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime", "createdAt")
    values (me, 'figure-eight', b, 'stable', 18.97, now() - interval '30 days') returning "id", "createdAt" into run, v_at;
  if v_at <> now() then raise exception 'run: client time kept (%)', v_at; end if;
  begin
    insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'dark-woods', b, 'stable', 1);
    raise exception 'run: unknown preset accepted';
  exception when check_violation then null; end;
  begin
    insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'figure-eight', b, 'won', 1);
    raise exception 'run: unknown outcome accepted';
  exception when check_violation then null; end;
  begin
    insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'figure-eight', '[1,2]', 'stable', 1);
    raise exception 'run: two bodies accepted';
  exception when check_violation then null; end;
  begin
    update "ThreeBodyRun" set "outcome" = 'escape' where "id" = run;
    raise exception 'run: update accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_run.frozen' then raise; end if;
  end;
  -- 200 a day, then refused.
  insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime")
    select other, 'figure-eight', b, 'stable', 1 from generate_series(1, 200);
  begin
    insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime") values (other, 'figure-eight', b, 'stable', 1);
    raise exception 'run: 201st run of the day accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_run.limit' then raise; end if;
  end;

  -- Fermi answers: one line, no links, 2–280 characters; inside a group only for members.
  insert into "FermiAnswer"("playerId", "body") values (me, 'Có lẽ họ ở quá xa, tín hiệu chưa kịp tới.') returning "id" into ans;
  begin
    insert into "FermiAnswer"("playerId", "groupId", "body") values (other, g, 'Mình nghĩ họ đang nghe');
    raise exception 'answer: non-member accepted';
  exception when raise_exception then
    if sqlerrm <> 'fermi_answer.not_member' then raise; end if;
  end;
  insert into "FermiAnswer"("playerId", "groupId", "body") values (me, g, 'Vũ trụ rộng lắm, cứ kiên nhẫn');
  begin
    insert into "FermiAnswer"("playerId", "body") values (me, 'lần hai một mình');
    raise exception 'answer: two answers alone accepted';
  exception when unique_violation then null; end;
  begin
    insert into "FermiAnswer"("playerId", "body") values (other, 'xem http://example.com');
    raise exception 'answer: link accepted';
  exception when check_violation then null; end;
  begin
    insert into "FermiAnswer"("playerId", "body") values (other, E'hai\ndòng');
    raise exception 'answer: new line accepted';
  exception when check_violation then null; end;
  begin
    insert into "FermiAnswer"("playerId", "body") values (other, ' a ');
    raise exception 'answer: one letter accepted';
  exception when check_violation then null; end;
  -- An admin hides one; its author editing it keeps it hidden.
  update "FermiAnswer" set "hidden" = true where "id" = ans;
  update "FermiAnswer" set "body" = 'Có lẽ sự sống thông minh hiếm lắm' where "id" = ans;
  if not (select "hidden" from "FermiAnswer" where "id" = ans) then raise exception 'answer: edit un-hid it'; end if;
  begin
    update "FermiAnswer" set "groupId" = g where "id" = ans;
    raise exception 'answer: moved to a group';
  exception when raise_exception then
    if sqlerrm <> 'fermi_answer.frozen' then raise; end if;
  end;

  -- Missions: outside the week (today is before 11/01/2027 or after 17/01/2027) they are refused.
  if now() <@ app_private.three_body_week() then
    raise notice 'three_body_week: test run during the week, skipping the outside-week check';
  else
    begin
      insert into "ThreeBodyStep"("playerId", "step") values (me, 'LIGHT');
      raise exception 'step: accepted outside the week';
    exception when raise_exception then
      if sqlerrm <> 'three_body_step.window' then raise; end if;
    end;
  end if;

  -- Now pretend the week is on (this transaction only): LIGHT needs nothing, LAB a run, FERMI an answer.
  execute $f$create or replace function app_private.three_body_week() returns tstzrange
    language sql stable set search_path = '' as 'select tstzrange(now() - interval ''1 hour'', now() + interval ''1 hour'', ''[)'')'$f$;
  insert into "ThreeBodyStep"("playerId", "step", "doneAt") values (me, 'LIGHT', now() - interval '9 days') returning "doneAt" into v_at;
  if v_at <> now() then raise exception 'step: client time kept'; end if;
  insert into "ThreeBodyStep"("playerId", "step") values (me, 'LAB'), (me, 'FERMI');
  -- COMET ("Lái Khối Lạnh") needs a cold-block run the server worked out as 'comet'.
  begin
    insert into "ThreeBodyStep"("playerId", "step") values (me, 'COMET');
    raise exception 'step: COMET without a comet run accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_step.no_comet' then raise; end if;
  end;
  insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'cold-block', b, 'missed', 1461);
  begin
    insert into "ThreeBodyStep"("playerId", "step") values (me, 'COMET');
    raise exception 'step: COMET with a missed run accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_step.no_comet' then raise; end if;
  end;
  insert into "ThreeBodyRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'cold-block', b, 'comet', 1461);
  insert into "ThreeBodyStep"("playerId", "step") values (me, 'COMET');
  select count(*) into n from "ThreeBodyStep" where "playerId" = me;
  if n <> 4 then raise exception 'step: expected 4 missions, got %', n; end if;
  begin
    insert into "ThreeBodyStep"("playerId", "step") values (gen_random_uuid(), 'LIGHT');
    raise exception 'step: unknown player accepted';
  exception when foreign_key_violation then null; end;
  -- "other" has runs but no answer.
  begin
    insert into "ThreeBodyStep"("playerId", "step") values (other, 'FERMI');
    raise exception 'step: FERMI without an answer accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_step.no_answer' then raise; end if;
  end;
  delete from "ThreeBodyRun" where "playerId" = other;
  begin
    insert into "ThreeBodyStep"("playerId", "step") values (other, 'LAB');
    raise exception 'step: LAB without a run accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_step.no_run' then raise; end if;
  end;
  begin
    insert into "ThreeBodyStep"("playerId", "step") values (me, 'GUESS');
    raise exception 'step: unknown mission accepted';
  exception when check_violation then null; end;
  begin
    update "ThreeBodyStep" set "doneAt" = now() where "playerId" = me and "step" = 'LAB';
    raise exception 'step: update accepted';
  exception when raise_exception then
    if sqlerrm <> 'three_body_step.frozen' then raise; end if;
  end;

  -- ORBIT share links name a run in "score", never a game.
  insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score") values ('orb12345', 'ORBIT', me, 'copy', run);
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel") values ('orb12346', 'ORBIT', me, 'copy');
    raise exception 'share: ORBIT without a run accepted';
  exception when check_violation then null; end;
  begin
    insert into "ShareLink"("code", "kind", "creatorPlayerId", "channel", "score", "gameSlug") values ('orb12347', 'ORBIT', me, 'copy', run, 'snake');
    raise exception 'share: ORBIT with a game accepted';
  exception when check_violation then null; end;

  -- The kind list keeps every kind already allowed (another migration's 'SIGNAL' too), plus 'ORBIT'.
  if (select pg_get_constraintdef(c.oid) from pg_constraint c where c.conname = 'ShareLink_kind_check') !~ 'ASTRO' then
    raise exception 'share: ASTRO lost from the kind list';
  end if;

  -- Nothing is granted to the browser roles.
  if has_table_privilege('anon', '"ThreeBodyRun"', 'select') or has_table_privilege('authenticated', '"FermiAnswer"', 'select')
     or has_table_privilege('anon', '"ThreeBodyStep"', 'insert') then
    raise exception 'grants: browser roles can read or write';
  end if;
end $$;
