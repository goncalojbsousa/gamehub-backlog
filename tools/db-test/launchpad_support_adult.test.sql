-- Launchpad (migration 20270120090000_launchpad_support_adult): only adults with a known birth
-- year keep a pledge or a playtest request, in the database too, not only in the API.
do $$
declare
  s uuid; r uuid;
  adult uuid := 'f2000000-0000-4000-8000-000000000001';
  kid   uuid := 'f2000000-0000-4000-8000-000000000002';
  nobody uuid := 'f2000000-0000-4000-8000-000000000003';
  y int := extract(year from (now() at time zone 'Asia/Ho_Chi_Minh'))::int;
begin
  insert into "User"(id, "birthYear") values (adult, 1990), (kid, y - 12), (nobody, null);
  insert into "Studio"(name, "contactEmail") values ('Adult Studio', 'a@example.com') returning id into s;
  insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt")
  values ('st-adlt0001', s, 'Adult Game', 'https://example.com/a', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', now() + interval '14 days');
  insert into "VersionRound"("studioId", "gameSlug", version, title, goals, "budgetVnd", "budgetUse", risks)
  values (s, 'st-adlt0001', '1.1', 'Thêm 20 màn', 'Mục tiêu', 20000000, 'Chi phí', 'Rủi ro') returning id into r;

  -- Following only is open to everyone.
  insert into "RoundSupport"("roundId", "userId") values (r, kid), (r, nobody);

  begin
    update "RoundSupport" set "amountVnd" = 50000 where "roundId" = r and "userId" = kid;
    raise exception 'launchpad: a minor pledged';
  exception when check_violation then null; end;
  begin
    update "RoundSupport" set "wantsTest" = true where "roundId" = r and "userId" = kid;
    raise exception 'launchpad: a minor asked to playtest';
  exception when check_violation then null; end;
  begin
    update "RoundSupport" set "amountVnd" = 50000 where "roundId" = r and "userId" = nobody;
    raise exception 'launchpad: someone without a birth year pledged';
  exception when check_violation then null; end;

  -- Born exactly 18 years ago counts as 18 on the safe side: still not an adult (isMinor).
  update "User" set "birthYear" = y - 18 where id = nobody;
  begin
    update "RoundSupport" set "amountVnd" = 50000 where "roundId" = r and "userId" = nobody;
    raise exception 'launchpad: an 18-in-this-year pledged';
  exception when check_violation then null; end;

  insert into "RoundSupport"("roundId", "userId", "amountVnd", "wantsTest") values (r, adult, 200000, true);

  -- The adult changes the birth year to a minor's: the pledge and the playtest request go.
  update "User" set "birthYear" = y - 15 where id = adult;
  if exists (select 1 from "RoundSupport" where "userId" = adult and ("amountVnd" > 0 or "wantsTest")) then
    raise exception 'launchpad: a pledge outlived the birth year change';
  end if;
  if not exists (select 1 from "RoundSupport" where "userId" = adult) then
    raise exception 'launchpad: following was dropped with the pledge';
  end if;

  -- Back to an adult year: pledging works again.
  update "User" set "birthYear" = 1990 where id = adult;
  update "RoundSupport" set "amountVnd" = 100000 where "roundId" = r and "userId" = adult;

  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'app_private'
       and p.proname in ('launchpad_is_adult', 'round_support_adult_guard', 'round_support_birth_year_reset')
       and (p.proconfig is null or not ('search_path=""' = any(p.proconfig)))
  ) then
    raise exception 'launchpad: a guard function has no empty search_path';
  end if;
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'app_private'
       and p.proname in ('launchpad_is_adult', 'round_support_adult_guard', 'round_support_birth_year_reset')
       and has_function_privilege('public', p.oid, 'EXECUTE')
  ) then
    raise exception 'launchpad: PUBLIC may still run a guard function';
  end if;
end $$;
