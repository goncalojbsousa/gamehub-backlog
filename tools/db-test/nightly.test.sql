-- Nightly job: skill percentiles (B2), quality Q (A2/E3), guest cleanup.
do $$
declare
  wk date := date '2026-12-07';            -- a Monday
  me uuid := '30000000-0000-4000-8000-000000000001';
  lazy uuid := '30000000-0000-4000-8000-000000000002';
  old_guest uuid := '30000000-0000-4000-8000-000000000003';
  keep_guest uuid := '30000000-0000-4000-8000-000000000004';
  other uuid; i int; v record; res jsonb;
begin
  insert into "GameCuration"("gameSlug", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk", "panelScore")
  values ('nj-memo', 'MEMORY', 'LOGIC', 'DESC', true, 90),
         ('nj-golf', 'LOGIC', null, 'ASC', false, null);
  insert into "Player"(id, "secretHash") values (me, repeat('a', 64)), (lazy, repeat('b', 64));

  -- Pool: eight others on each game, scores 10..80 (golf: lower is better).
  for i in 1..8 loop
    other := gen_random_uuid();
    insert into "Player"(id, "secretHash") values (other, repeat('c', 64));
    insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs", "bestScore")
    values (other, 'nj-memo', wk - 3, 2, 60000, i * 10), (other, 'nj-golf', wk + 2, 1, 30000, i * 10);
  end loop;

  -- me: memory 75 (beats 7 of 8, plus self = 8 of 9), golf 15 (beats 7 of 8 → 8 of 9).
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs", "bestScore")
  values (me, 'nj-memo', wk + 1, 2, 120000, 75), (me, 'nj-golf', wk + 4, 2, 90000, 15);
  -- lazy: one round only, not enough for a score.
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs", "bestScore")
  values (lazy, 'nj-memo', wk + 1, 1, 10000, 80);

  res := app_private.nightly(((wk + 7)::timestamp + interval '2 hours') at time zone 'Asia/Ho_Chi_Minh');
  if res->>'week' <> wk::text or res->>'day' <> (wk + 6)::text then raise exception 'N1 window: %', res; end if;

  select score, samples into v from "PlayerSkillSnapshot" where "playerId" = me and skill = 'MEMORY' and "weekStart" = wk;
  -- MEMORY: only nj-memo. Samples = 2 rounds → < 3 → no row.
  if found then raise exception 'N2 memory needs 3 rounds: %', row_to_json(v); end if;
  select score, samples into v from "PlayerSkillSnapshot" where "playerId" = me and skill = 'LOGIC' and "weekStart" = wk;
  -- LOGIC: golf (w 1, 8/9) + memo secondary (w 0.5, 8/10 with lazy in the pool)
  -- → (0.889 + 0.4) / 1.5 = 86, samples 4.
  if not found or v.score <> 86 or v.samples <> 4 then raise exception 'N3 logic: %', row_to_json(v); end if;
  if exists (select 1 from "PlayerSkillSnapshot" where "playerId" = lazy) then raise exception 'N4 lazy scored'; end if;

  -- Quality rows for both games, the result-SDK game scoring higher S.
  select q, s, p, "sampleSessions" into v from "GameQualitySnapshot" where "gameSlug" = 'nj-memo' and "computedOn" = wk + 6;
  if not found or v.p <> 90 or v.s < 20 then raise exception 'N5 memo quality: %', row_to_json(v); end if;
  select q, s, p into v from "GameQualitySnapshot" where "gameSlug" = 'nj-golf' and "computedOn" = wk + 6;
  if not found or v.p <> 50 or v.s > 80 then raise exception 'N6 golf quality: %', row_to_json(v); end if;

  -- Monday run removes only the idle, progress-less, link-less guest.
  insert into "Player"(id, "secretHash", "lastSeenAt") values
    (old_guest, repeat('d', 64), now() - interval '500 days'),
    (keep_guest, repeat('e', 64), now() - interval '500 days');
  insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug") values ('NjKeep0001', 'GAME', keep_guest, 'copy', 'nj-memo');
  if extract(isodow from (wk + 7)) <> 1 then raise exception 'test date not Monday'; end if;
  res := app_private.nightly(now() - (extract(isodow from (now() at time zone 'Asia/Ho_Chi_Minh'))::int - 1) * interval '1 day');
  if exists (select 1 from "Player" where id = old_guest) then raise exception 'N7 old guest kept: %', res; end if;
  if not exists (select 1 from "Player" where id = keep_guest) then raise exception 'N8 guest with link removed'; end if;
end $$;
