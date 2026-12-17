-- Phòng thí nghiệm quỹ đạo: runs keep the database clock and a daily cap, the two badge steps only
-- count within 03–10/01/2027 (database clock) and LAB needs a run, ORBIT share links, and the
-- ShareLink kind list keeps every kind already allowed.
do $$
declare
  me uuid := gen_random_uuid();
  other uuid := gen_random_uuid();
  run bigint;
  v_at timestamptz;
  n int;
  b jsonb := '[{"m":1,"p":{"x":0.97,"y":-0.24,"z":0},"v":{"x":0.46,"y":0.43,"z":0}},{"m":1,"p":{"x":-0.97,"y":0.24,"z":0},"v":{"x":0.46,"y":0.43,"z":0}},{"m":1,"p":{"x":0,"y":0,"z":0},"v":{"x":-0.93,"y":-0.86,"z":0}}]';
begin
  insert into "Player"("id", "secretHash") values (me, repeat('a', 64)), (other, repeat('b', 64));

  -- A run: the database clock whatever is sent; bad presets, outcomes and shapes refused.
  insert into "OrbitLabRun"("playerId", "preset", "bodies", "outcome", "simTime", "createdAt")
    values (me, 'figure-eight', b, 'stable', 18.97, now() - interval '30 days') returning "id", "createdAt" into run, v_at;
  if v_at <> now() then raise exception 'run: client time kept (%)', v_at; end if;
  begin
    insert into "OrbitLabRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'cold-block', b, 'stable', 1);
    raise exception 'run: unknown preset accepted';
  exception when check_violation then null; end;
  begin
    insert into "OrbitLabRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'figure-eight', b, 'won', 1);
    raise exception 'run: unknown outcome accepted';
  exception when check_violation then null; end;
  begin
    insert into "OrbitLabRun"("playerId", "preset", "bodies", "outcome", "simTime") values (me, 'figure-eight', '[1,2]', 'stable', 1);
    raise exception 'run: two bodies accepted';
  exception when check_violation then null; end;
  begin
    update "OrbitLabRun" set "outcome" = 'escape' where "id" = run;
    raise exception 'run: update accepted';
  exception when raise_exception then
    if sqlerrm <> 'orbit_lab_run.frozen' then raise; end if;
  end;
  -- 200 a day, then refused.
  insert into "OrbitLabRun"("playerId", "preset", "bodies", "outcome", "simTime")
    select other, 'figure-eight', b, 'stable', 1 from generate_series(1, 200);
  begin
    insert into "OrbitLabRun"("playerId", "preset", "bodies", "outcome", "simTime") values (other, 'figure-eight', b, 'stable', 1);
    raise exception 'run: 201st run of the day accepted';
  exception when raise_exception then
    if sqlerrm <> 'orbit_lab_run.limit' then raise; end if;
  end;

  -- Steps: outside the window (today is before 03/01/2027 or after 10/01/2027) they are refused.
  if now() <@ app_private.orbit_lab_window() then
    raise notice 'orbit_lab: test run during the window, skipping the outside-window check';
  else
    begin
      insert into "OrbitLabStep"("playerId", "step") values (me, 'LIGHT');
      raise exception 'step: accepted outside the window';
    exception when raise_exception then
      if sqlerrm <> 'orbit_lab_step.window' then raise; end if;
    end;
  end if;

  -- Now pretend the window is open (this transaction only): LIGHT needs nothing, LAB a run.
  execute $f$create or replace function app_private.orbit_lab_window() returns tstzrange
    language sql stable set search_path = '' as 'select tstzrange(now() - interval ''1 hour'', now() + interval ''1 hour'', ''[)'')'$f$;
  insert into "OrbitLabStep"("playerId", "step", "doneAt") values (me, 'LIGHT', now() - interval '9 days') returning "doneAt" into v_at;
  if v_at <> now() then raise exception 'step: client time kept'; end if;
  insert into "OrbitLabStep"("playerId", "step") values (me, 'LAB');
  select count(*) into n from "OrbitLabStep" where "playerId" = me;
  if n <> 2 then raise exception 'step: expected 2 steps, got %', n; end if;
  begin
    insert into "OrbitLabStep"("playerId", "step") values (gen_random_uuid(), 'LIGHT');
    raise exception 'step: unknown player accepted';
  exception when foreign_key_violation then null; end;
  delete from "OrbitLabRun" where "playerId" = other;
  begin
    insert into "OrbitLabStep"("playerId", "step") values (other, 'LAB');
    raise exception 'step: LAB without a run accepted';
  exception when raise_exception then
    if sqlerrm <> 'orbit_lab_step.no_run' then raise; end if;
  end;
  begin
    insert into "OrbitLabStep"("playerId", "step") values (me, 'FERMI');
    raise exception 'step: unknown step accepted';
  exception when check_violation then null; end;
  begin
    update "OrbitLabStep" set "doneAt" = now() where "playerId" = me and "step" = 'LAB';
    raise exception 'step: update accepted';
  exception when raise_exception then
    if sqlerrm <> 'orbit_lab_step.frozen' then raise; end if;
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
  -- The kind list keeps every kind already allowed, plus 'ORBIT'.
  if (select pg_get_constraintdef(c.oid) from pg_constraint c where c.conname = 'ShareLink_kind_check') !~ 'ASTRO' then
    raise exception 'share: ASTRO lost from the kind list';
  end if;

  -- Nothing is granted to the browser roles.
  if has_table_privilege('anon', '"OrbitLabRun"', 'select') or has_table_privilege('anon', '"OrbitLabStep"', 'insert') then
    raise exception 'grants: browser roles can read or write';
  end if;
end $$;
