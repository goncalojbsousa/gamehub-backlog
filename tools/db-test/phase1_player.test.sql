-- Scenario tests for link_player / merge_player / recompute_progress.
-- Raises on the first failed expectation.
do $$
declare
  u_old uuid; u_new uuid; p_old uuid; g1 uuid := '00000000-0000-4000-8000-000000000001';
  g2 uuid := '00000000-0000-4000-8000-000000000002'; g3 uuid := '00000000-0000-4000-8000-000000000003';
  g4 uuid := '00000000-0000-4000-8000-000000000004';
  r uuid; n int; v record; today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  h char(64) := repeat('a', 64);
begin
  -- existing account from before Phase 1 (backfill must give it a player)
  insert into "User"(id, email) values (gen_random_uuid(), 'old@example.test') returning id into u_old;
  insert into "User"(id, email) values (gen_random_uuid(), 'new@example.test') returning id into u_new;
  insert into "Player"(id, status, "userId", "linkedAt") values (gen_random_uuid(), 'LINKED', u_old, now() - interval '30 days')
    returning id into p_old;
  update "Player" set "createdAt" = now() - interval '30 days' where id = p_old;

  insert into "GameCuration"("gameSlug", "scoreOrder") values ('speed-run', 'ASC'), ('tetrix', 'DESC');

  -- guests
  insert into "Player"(id, "secretHash") values (g1, h), (g2, h), (g3, h), (g4, h);

  -- g1 plays: 3 days in a row ending today, best 500 on tetrix, 40s on speed-run
  insert into "PlayerGameStat" values
    (g1, 'tetrix', 5, 600000, 500, now() - interval '1 day', now() - interval '2 days', now(), true, false, now()),
    (g1, 'speed-run', 2, 120000, 40, now(), now(), now(), false, false, now());
  insert into "PlayerDay"("playerId", day, rounds, "playMs") values
    (g1, today - 2, 2, 1000), (g1, today - 1, 2, 1000), (g1, today, 3, 1000);
  insert into "PlayerGameDay" values (g1, 'tetrix', today, 3, 1000, 500);
  insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", score, day, "occurredAt")
    values (gen_random_uuid(), g1, g1, 'ROUND_END', 'tetrix', 500, today, now());
  insert into "XpLedgerEntry"("playerId", "eventType", xp, "playComboId", "utcDay", "idempotencyKey")
    values (g1, 'GAME_COMPLETED', 30, 'tetrix', current_date, 'g1-complete-tetrix'),
           (g1, 'ROUND_FINISHED', 2, 'tetrix', current_date, 'g1-round-1');

  -- old account already completed tetrix (earlier) with best 900, and speed-run best 55 (ASC: 40 is better)
  insert into "PlayerGameStat" values
    (p_old, 'tetrix', 10, 900000, 900, now() - interval '10 days', now() - interval '20 days', now() - interval '5 days', false, true, now()),
    (p_old, 'speed-run', 1, 60000, 55, now() - interval '9 days', now() - interval '9 days', now() - interval '9 days', false, false, now());
  insert into "XpLedgerEntry"("userId", "playerId", "eventType", xp, "playComboId", "utcDay", "idempotencyKey", "createdAt")
    values (u_old, p_old, 'GAME_COMPLETED', 30, 'tetrix', current_date - 20, 'old-complete-tetrix', now() - interval '20 days');
  insert into "PlayerDay"("playerId", day, rounds, "playMs") values (p_old, today - 4, 1, 1000);

  -- share link by old account, opened by g2 (self-invite once g2 logs into the old account)
  insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug") values ('AbCdEfGh', 'GAME', p_old, 'zalo', 'tetrix');
  insert into "Referral"("shareCode", "inviteePlayerId") values ('AbCdEfGh', g2);
  -- link by g3 opened by g4: valid referral (g4 then creates a brand-new account)
  insert into "ShareLink"(code, kind, "creatorPlayerId", channel) values ('ZzYyXxWw', 'GAME', g3, 'copy');
  insert into "Referral"("shareCode", "inviteePlayerId") values ('ZzYyXxWw', g4);

  -- 1) g1 signs into the OLD account -> merged into p_old
  r := app_private.link_player(g1, u_old);
  if r <> p_old then raise exception 'T1 expected primary player, got %', r; end if;
  select * into v from "Player" where id = g1;
  if v.status <> 'MERGED' or v."mergedIntoId" <> p_old or v."userId" <> u_old or v."secretHash" is not null then
    raise exception 'T1 guest row wrong: %', row_to_json(v); end if;
  select * into v from "PlayerGameStat" where "playerId" = p_old and "gameSlug" = 'tetrix';
  if v.rounds <> 15 or v."bestScore" <> 900 or not v.favorite or not v.pinned then raise exception 'T1 tetrix merge wrong: %', row_to_json(v); end if;
  select * into v from "PlayerGameStat" where "playerId" = p_old and "gameSlug" = 'speed-run';
  if v."bestScore" <> 40 then raise exception 'T1 ASC best score wrong: %', v."bestScore"; end if;
  select count(*) into n from "PlayerGameStat" where "playerId" = g1;
  if n <> 0 then raise exception 'T1 guest stats left behind'; end if;
  select count(*) into n from "PlayEvent" where "playerId" = p_old and "originPlayerId" = g1;
  if n <> 1 then raise exception 'T1 events not re-keyed'; end if;
  -- XP: 30 (old) + 30 (g1 dup) - 30 (dedup) + 2 = 32
  select * into v from "PlayerProgress" where "playerId" = p_old;
  if v."totalXp" <> 32 then raise exception 'T1 xp wrong: %', v."totalXp"; end if;
  -- today-4 · (today-3 bridged as the week's rest day) · today-2 · today-1 · today = 4
  if v."currentStreak" <> 4 then raise exception 'T1 streak wrong: %', row_to_json(v); end if;

  -- idempotent: repeat
  r := app_private.link_player(g1, u_old);
  if r <> p_old then raise exception 'T2 repeat link wrong'; end if;
  perform app_private.merge_player(g1, p_old);
  select "totalXp" into n from "PlayerProgress" where "playerId" = p_old;
  if n <> 32 then raise exception 'T2 repeat merge changed xp: %', n; end if;

  -- 3) g2 signs into the old account: its referral came from the same account -> self
  r := app_private.link_player(g2, u_old);
  select status into v from "Referral" where "inviteePlayerId" = g2;
  if v.status <> 'REJECTED_SELF' then raise exception 'T3 referral should be self, got %', v.status; end if;

  -- 4) g4 signs into a BRAND-NEW account -> keeps its UUID, referral stays valid
  r := app_private.link_player(g4, u_new);
  if r <> g4 then raise exception 'T4 new account must keep guest uuid'; end if;
  select status into v from "Referral" where "inviteePlayerId" = g4;
  if v.status <> 'VISITED' then raise exception 'T4 referral changed: %', v.status; end if;

  -- 5) a linked player cannot be claimed by another account
  begin
    r := app_private.link_player(g4, u_old);
    raise exception 'T5 should have failed';
  exception when insufficient_privilege then null;
  end;

  -- 6) constraint: guest must have a secret hash
  begin
    insert into "Player"(id) values (gen_random_uuid());
    raise exception 'T6 should have failed';
  exception when check_violation then null;
  end;

  -- 7) a second LINKED player for the same account is impossible
  begin
    insert into "Player"(id, status, "userId") values (gen_random_uuid(), 'LINKED', u_old);
    raise exception 'T7 should have failed';
  exception when unique_violation then null;
  end;

  raise notice 'all merge scenarios passed';
end $$;

-- streak rule unit checks: rest day bridged once per ISO week
do $$
declare p uuid := gen_random_uuid(); u uuid; t date := (now() at time zone 'Asia/Ho_Chi_Minh')::date; v record;
begin
  insert into "User"(id) values (gen_random_uuid()) returning id into u;
  insert into "Player"(id, status, "userId") values (p, 'LINKED', u);
  -- played today, yesterday skipped, the day before played => bridged (if same-week rest unused)
  insert into "PlayerDay"("playerId", day, rounds) values (p, t, 1), (p, t - 2, 1);
  perform app_private.recompute_progress(p);
  select * into v from "PlayerProgress" where "playerId" = p;
  if v."currentStreak" <> 2 then raise exception 'S1 bridged streak expected 2, got %', v."currentStreak"; end if;
  -- three-day gap breaks the streak
  delete from "PlayerDay" where "playerId" = p;
  insert into "PlayerDay"("playerId", day, rounds) values (p, t, 1), (p, t - 4, 1);
  perform app_private.recompute_progress(p);
  select * into v from "PlayerProgress" where "playerId" = p;
  if v."currentStreak" <> 1 or v."longestStreak" <> 2 then raise exception 'S2 got %', row_to_json(v); end if;
  -- last played 3 days ago: dead streak
  delete from "PlayerDay" where "playerId" = p;
  insert into "PlayerDay"("playerId", day, rounds) values (p, t - 3, 1);
  perform app_private.recompute_progress(p);
  select * into v from "PlayerProgress" where "playerId" = p;
  if v."currentStreak" <> 0 then raise exception 'S3 got %', row_to_json(v); end if;
  raise notice 'streak checks passed';
end $$;

select count(*) as players_backfilled from "Player";
