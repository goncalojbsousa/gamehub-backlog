-- S14: the racing and action games join the shelf with a skill; shooters are 12+; gun games stay off.
do $$
declare n int; s text;
begin
  select count(*) into n from "GameCuration" where "gameSlug" in ('kart-racer-vs', 'mini-car-racing') and shelf = 'SHELF' and "primarySkill" = 'REFLEX';
  if n <> 2 then raise exception 'S14-1 new games on the shelf: %', n; end if;
  -- Space Defender and Star Wing fight aliens: removed on 18/12/2026 (20270109090000, rule A8).
  select count(*) into n from "GameCuration" where "gameSlug" in ('space-defender', '45swv56gi') and shelf = 'REMOVED';
  if n <> 2 then raise exception 'S14-1b alien shooters still shown: %', n; end if;
  select "ageRating" into s from "GameCuration" where "gameSlug" = '45swv56gi'; -- Star Wing
  if s is distinct from '12+' then raise exception 'S14-2 shooter age: %', s; end if;
  select "ageRating" into s from "GameCuration" where "gameSlug" = 'kart-racer-vs';
  if s is distinct from 'ALL' then raise exception 'S14-3 racing age: %', s; end if;
  if exists (select 1 from "GameCuration" where "gameSlug" = 'cover-shooting-gun-game' and shelf = 'SHELF') then raise exception 'S14-4 a gun game moved'; end if;
end $$;
