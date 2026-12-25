-- Catalogue check of 16/12/2026: eight games off the shelf, no scheduled day uses a removed game.
do $$
declare n int; s text;
begin
  select count(*) into n from "GameCuration" where "hiddenReason" like 'Gỡ: % (kiểm tra 16/12/2026)' and shelf = 'REMOVED';
  if n <> 8 then raise exception 'R1 removed: %', n; end if;
  select string_agg(d.day || ' ' || d."gameSlug", ', ') into s
    from "DailyChallenge" d join "GameCuration" c on c."gameSlug" = d."gameSlug"
   where c.shelf in ('REMOVED', 'HIDDEN') and d.day between '2026-12-18' and '2027-02-12';
  if s is not null then raise exception 'R2 scheduled but removed: %', s; end if;
  select string_agg("gameSlug" || ' ' || goal || ' ' || skill, ', ' order by day) into s from "DailyChallenge" where day in ('2026-12-22', '2026-12-24');
  -- Since 20261217160000_season_selected_games these days hold selected games.
  if s <> 'ski-king-2022 ROUNDS REFLEX, cut-the-rope ROUNDS LOGIC' then raise exception 'R3 replacements: %', s; end if;
end $$;
