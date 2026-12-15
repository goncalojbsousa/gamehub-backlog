-- B6: player stars feed P in Q as a Bayesian average (m = 50).
do $$
declare
  dd date := date '2026-12-15';
  pl uuid := '60000000-0000-4000-8000-000000000001';
  u1 uuid; u2 uuid; v record;
begin
  insert into "GameCuration"("gameSlug", "panelScore") values ('qs-a', 80), ('qs-b', null), ('qs-c', 70);
  insert into "Player"(id, "secretHash") values (pl, repeat('a', 64));
  insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs")
  values (pl, 'qs-a', dd, 2, 60000), (pl, 'qs-b', dd, 2, 60000), (pl, 'qs-c', dd, 2, 60000);
  insert into "User"(id) values (gen_random_uuid()) returning id into u1;
  insert into "User"(id) values (gen_random_uuid()) returning id into u2;
  -- Mean of all arcade stars = (5+5+1+1)/4 = 3.
  insert into "Review"("userId", "playComboId", source, rating, "updatedAt") values
    (u1, 'qs-a', 'PLAYCOMBO', 5, now()), (u2, 'qs-a', 'PLAYCOMBO', 5, now()),
    (u1, 'qs-b', 'PLAYCOMBO', 1, now()), (u2, 'qs-b', 'PLAYCOMBO', 1, now());

  perform app_private.compute_quality(dd);
  -- qs-a: stars (3·50 + 10) / 52 = 3.077 → 52; P = (80 + 52) / 2 = 66.
  select q, p into v from "GameQualitySnapshot" where "gameSlug" = 'qs-a' and "computedOn" = dd;
  if not found or v.p <> 66 then raise exception 'S1 panel + stars: %', row_to_json(v); end if;
  -- qs-b: no panel → stars alone: (150 + 2) / 52 = 2.923 → 48.
  select q, p into v from "GameQualitySnapshot" where "gameSlug" = 'qs-b' and "computedOn" = dd;
  if not found or v.p <> 48 then raise exception 'S2 stars only: %', row_to_json(v); end if;
  -- qs-c: no reviews → panel unchanged.
  select q, p into v from "GameQualitySnapshot" where "gameSlug" = 'qs-c' and "computedOn" = dd;
  if not found or v.p <> 70 then raise exception 'S3 panel only: %', row_to_json(v); end if;
end $$;
