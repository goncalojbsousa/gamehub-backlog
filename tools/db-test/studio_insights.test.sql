-- Studio insights: market numbers by category and hour, own game vs category,
-- the k = 10 threshold, and no personal data in any result.
create or replace function pg_temp.seed(p_slug text, p_n int, p_first date, p_back1 int, p_back7 int) returns void language plpgsql as $f$
declare i int; p uuid;
begin
  for i in 1..p_n loop
    p := gen_random_uuid();
    insert into "Player"(id, "secretHash") values (p, repeat('a', 64));
    insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "playMs", "firstPlayedAt", "lastPlayedAt")
    values (p, p_slug, 2, 240000, (p_first::timestamp + interval '20 hours') at time zone 'Asia/Ho_Chi_Minh', now());
    insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (p, p_slug, p_first, 2, 240000);
    if i <= p_back1 then insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (p, p_slug, p_first + 1, 1, 60000); end if;
    if i <= p_back7 then insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values (p, p_slug, p_first + 7, 1, 60000); end if;
    -- Opened at 20:00 Vietnam time on p_first.
    insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt")
    values (gen_random_uuid(), p, p, 'GAME_LOAD', p_slug, p_first, (p_first::timestamp + interval '20 hours') at time zone 'Asia/Ho_Chi_Minh');
  end loop;
end $f$;

do $$
declare
  dd date := date '2026-11-30'; -- a Monday
  slugs text[] := array['pz1', 'pz2', 'pz3', 'st-own00001', 'rc1', 'rc2', 'qz1', 'qz2', 'qz3'];
  cats  text[] := array['puzzle', 'puzzle', 'puzzle', 'puzzle', 'racing', 'racing', 'quiz', 'quiz', 'quiz'];
  v record; n int;
begin
  perform pg_temp.seed('pz1', 12, dd, 6, 3);
  perform pg_temp.seed('pz2', 20, dd, 2, 0);
  perform pg_temp.seed('pz3', 10, dd, 10, 5);
  perform pg_temp.seed('st-own00001', 15, dd, 9, 3);
  perform pg_temp.seed('rc1', 50, dd, 0, 0);
  perform pg_temp.seed('rc2', 5, dd, 0, 0);
  perform pg_temp.seed('qz1', 4, dd, 0, 0);
  perform pg_temp.seed('qz2', 4, dd, 0, 0);
  perform pg_temp.seed('qz3', 4, dd, 0, 0);

  -- Puzzle: 4 games over 10 players, 57 players, 4 min each (+ returns).
  select * into v from app_private.studio_insights_categories(slugs, cats, dd, dd + 27, 10) where category = 'puzzle';
  if v.games <> 4 or v.players <> 57 or v.sessions <> 57 + 27 + 11 then raise exception 'puzzle totals: %', row_to_json(v); end if;
  -- D1 = (6+2+10+9)/57 = 47%, D7 = (3+0+5+3)/57 = 19%.
  if v.d1_pct <> 47 or v.d7_pct <> 19 then raise exception 'puzzle D1/D7: %', row_to_json(v); end if;
  if v.minutes_pp is null then raise exception 'puzzle minutes missing'; end if;

  -- Racing: 55 players but only one game over 10, so it could stand for that game: hidden.
  select * into v from app_private.studio_insights_categories(slugs, cats, dd, dd + 27, 10) where category = 'racing';
  if v.players is not null or v.sessions is not null or v.d1_pct is not null or v.minutes_pp is not null then raise exception 'racing not hidden: %', row_to_json(v); end if;
  -- Quiz: 12 players over three games of 4: hidden, even when the caller asks for k = 1.
  select * into v from app_private.studio_insights_categories(slugs, cats, dd, dd + 27, 1) where category = 'quiz';
  if v.games <> 0 or v.players is not null then raise exception 'quiz not hidden at k<10: %', row_to_json(v); end if;
  -- D7 needs a cohort that had 7 days: a 5-day window has none.
  select * into v from app_private.studio_insights_categories(slugs, cats, dd, dd + 4, 10) where category = 'puzzle';
  if v.d7_pct is not null or v.d1_pct is null then raise exception 'short window D7: %', row_to_json(v); end if;

  -- Hours: 150 opens on Monday 20:00; 3 players on Tuesday 08:00 stay hidden.
  insert into "Player"(id, "secretHash") values
    ('35000000-0000-4000-8000-000000000001', repeat('b', 64)), ('35000000-0000-4000-8000-000000000002', repeat('b', 64)), ('35000000-0000-4000-8000-000000000003', repeat('b', 64));
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt")
  select gen_random_uuid(), p, p, 'GAME_LOAD', 'pz1', dd + 1, ((dd + 1)::timestamp + interval '8 hours') at time zone 'Asia/Ho_Chi_Minh'
    from unnest(array['35000000-0000-4000-8000-000000000001', '35000000-0000-4000-8000-000000000002', '35000000-0000-4000-8000-000000000003']::uuid[]) p;
  select * into v from app_private.studio_insights_hours(dd, dd + 27, 10) where dow = 1 and hour = 20;
  if v.players <> 124 or v.opens <> 124 then raise exception 'hour cell: %', row_to_json(v); end if;
  select * into v from app_private.studio_insights_hours(dd, dd + 27, 10) where dow = 2 and hour = 8;
  if v.players is not null or v.opens is not null then raise exception 'small hour cell shown: %', row_to_json(v); end if;
  select * into v from app_private.studio_insights_hours(dd, dd + 27, 10) where dow is null and hour = 8;
  if v.players is not null then raise exception 'small hour total shown: %', row_to_json(v); end if;
  select * into v from app_private.studio_insights_hours(dd, dd + 27, 10) where dow = 1 and hour is null;
  if v.players <> 124 then raise exception 'weekday total: %', row_to_json(v); end if;
  select count(*) into n from app_private.studio_insights_hours(dd, dd + 27, 10);
  if n <> 2 + 2 + 2 then raise exception 'hour rows: %', n; end if;

  -- Own game vs the 3 puzzle peers over 10 players (12, 20, 10 players): median 12.
  select * into v from app_private.studio_insights_rank(array['st-own00001'], slugs, cats, dd, dd + 27, 10) where metric = 'players';
  if v.value <> 15 or v.peers <> 3 or v.median <> 12 or v.percentile <> 67 then raise exception 'own players: %', row_to_json(v); end if;
  -- D1: own 60%; peers 50, 10, 100 → median 50, one above → 67th percentile.
  select * into v from app_private.studio_insights_rank(array['st-own00001'], slugs, cats, dd, dd + 27, 10) where metric = 'd1Pct';
  if v.value <> 60 or v.median <> 50 or v.percentile <> 67 then raise exception 'own d1: %', row_to_json(v); end if;
  -- A racing game: one peer over 10 players → no median, no percentile.
  select * into v from app_private.studio_insights_rank(array['rc2'], slugs, cats, dd, dd + 27, 10) where metric = 'players';
  if v.value is not null or v.median is not null or v.percentile is not null or v.peers <> 1 then raise exception 'small own game: %', row_to_json(v); end if;

  -- No personal data: no function returns a uuid, a date of birth, an email or a name.
  select count(*) into n
    from pg_proc p
    join pg_namespace s on s.oid = p.pronamespace and s.nspname = 'app_private'
    cross join lateral unnest(p.proallargtypes, p.proargmodes, p.proargnames) a(t, m, nm)
   where p.proname like 'studio_insights%' and a.m = 't'
     and (a.t = 'uuid'::regtype or a.nm ~* '^(player_?id|user_?id|email|name|birth.*|ip|city|location)$' );
  if n <> 0 then raise exception 'studio insights returns personal columns: %', n; end if;
  -- Callable by the server only; SECURITY DEFINER functions fix their search_path.
  select count(*) into n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
   where s.nspname = 'app_private' and p.proname like 'studio_insights%'
     and (not p.prosecdef or not coalesce(array_to_string(p.proconfig, ',') like '%search_path=%', false)
          or has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'));
  if n <> 0 then raise exception 'studio insights function open or without search_path: %', n; end if;
end $$;
