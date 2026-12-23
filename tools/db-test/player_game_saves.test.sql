-- Bản lưu toàn cục (docs/nghiep-vu/100): one row per player and game, the rule between two machines, one copy kept
-- behind, the size limit, account deletion, no access for the public roles, and no effect on any ranking.
do $$
declare
  acc uuid := gen_random_uuid();
  p uuid := '98000000-0000-4000-8000-000000000001';
  guest uuid := '98000000-0000-4000-8000-000000000002';
  g text := 'g9k-molecule-lab';
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); d uuid := gen_random_uuid(); e uuid := gen_random_uuid();
  t timestamptz := now() - interval '1 hour';
  r public."PlayerGameSave"; n int;
begin
  insert into "User"(id, email) values (acc, 'u98@example.test');
  insert into "Player"(id, status, "userId", "linkedAt") values (p, 'LINKED', acc, now());
  insert into "Player"(id, "secretHash") values (guest, repeat('a', 64));

  r := app_private.save_player_game(p, g, a, '{"n":1}', 5, t, null, false);
  if r."rev" <> a or r."prevRev" is not null then raise exception 'S1 first save %', r; end if;
  r := app_private.save_player_game(p, g, a, '{"n":1}', 5, t, null, false);
  if r."rev" <> a or r."prevRev" is not null then raise exception 'S2 a retry changes nothing %', r; end if;
  r := app_private.save_player_game(p, g, b, '{"n":2}', 6, now() + interval '3 days', a, false);
  if r."rev" <> b or r."prevRev" is not null or r."savedAt" > now() then raise exception 'S3 follows, never in the future %', r; end if;

  -- Another machine, further on but saved earlier: it wins and the other copy stays behind.
  r := app_private.save_player_game(p, g, c, '{"n":9}', 9, t, a, false);
  if r."rev" <> c or r."prevRev" <> b or r."prevState" <> '{"n":2}' then raise exception 'S4 the further copy wins %', r; end if;
  -- Newer but not as far: it is kept as the previous copy.
  r := app_private.save_player_game(p, g, d, '{"n":3}', 7, now(), b, false);
  if r."rev" <> c or r."prevRev" <> d then raise exception 'S5 the less far copy stays behind %', r; end if;
  r := app_private.save_player_game(p, g, d, '{"n":3}', 7, now(), b, false);
  if r."rev" <> c or r."prevRev" <> d then raise exception 'S6 retry of a lost save %', r; end if;
  -- A restart follows from the current copy with less progress: allowed, and the old run is behind.
  r := app_private.save_player_game(p, g, e, '{"n":0}', 0, now(), c, true);
  if r."rev" <> e or r."prevRev" <> c or r."prevProgress" <> 9 then raise exception 'S7 restart %', r; end if;

  -- A game that does not say how far: the newer save wins, both ways.
  perform app_private.save_player_game(p, 'st-demo', a, '"x"', null, t, null, false);
  r := app_private.save_player_game(p, 'st-demo', b, '"y"', null, t - interval '1 day', null, false);
  if r."rev" <> a or r."prevRev" <> b then raise exception 'S8 older loses %', r; end if;
  r := app_private.save_player_game(p, 'st-demo', c, '"z"', 3, now(), null, false);
  if r."rev" <> c or r."prevRev" <> a then raise exception 'S9 newer wins %', r; end if;
  r := app_private.save_player_game(p, 'st-demo', d, '"z"', 3, now(), null, false);
  if r."rev" <> c or r."prevRev" <> a then raise exception 'S10 the same content is no conflict %', r; end if;

  begin
    perform app_private.save_player_game(p, g, gen_random_uuid(), repeat('ạ', 11000), 1, now(), e, false);
    raise exception 'S11 33 000 bytes were kept';
  exception when check_violation then null; end;
  begin
    perform app_private.save_player_game(guest, g, a, '{}', 1, now(), null, false);
    raise exception 'S12 a guest was written on the server';
  exception when insufficient_privilege then null; end;
  insert into "PlayerGameSave"("playerId", "gameSlug", "rev", "state", "savedAt") select p, 'x-' || i, gen_random_uuid(), '1', now() from generate_series(1, 298) i;
  begin
    perform app_private.save_player_game(p, 'one-more', a, '{}', 1, now(), null, false);
    raise exception 'S13 more than 300 games';
  exception when raise_exception then if sqlerrm <> 'too_many_saves' then raise; end if; end;

  -- A save, whatever it claims, is no score: no record, no day, no XP.
  select (select count(*) from "PlayerGameStat" where "playerId" = p) + (select count(*) from "PlayerGameDay" where "playerId" = p)
       + (select count(*) from "PlayEvent" where "playerId" = p) + (select count(*) from "XpLedgerEntry" where "playerId" = p) into n;
  if n <> 0 then raise exception 'S14 a save touched the rankings: %', n; end if;
  -- And no function that ranks or awards reads the table.
  select count(*) into n from pg_proc f join pg_namespace s on s.oid = f.pronamespace
   where s.nspname in ('app_private', 'public') and f.prosrc like '%PlayerGameSave%' and f.proname <> 'save_player_game';
  if n <> 0 then raise exception 'S15 another function reads the saves'; end if;

  if not (select relrowsecurity from pg_class where oid = '"PlayerGameSave"'::regclass) then raise exception 'S16 RLS is off'; end if;
  if has_function_privilege('public', 'app_private.save_player_game(uuid,text,uuid,text,integer,timestamptz,uuid,boolean)', 'execute') then raise exception 'S17 anyone may call it'; end if;
  if exists (select 1 from pg_roles where rolname = 'anon') and (has_table_privilege('anon', '"PlayerGameSave"', 'select') or has_table_privilege('authenticated', '"PlayerGameSave"', 'insert')) then
    raise exception 'S18 the public roles reach the saves';
  end if;

  delete from "User" where id = acc;
  select count(*) into n from "PlayerGameSave" where "playerId" = p;
  if n <> 0 then raise exception 'S19 saves outlive the account'; end if;
end $$;
