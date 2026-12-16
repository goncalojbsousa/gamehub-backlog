-- Every selected game is on the shelf with a skill; an admin's own choice is kept on a second run.
do $$
declare n int; s text;
begin
  select count(*) into n from "GameCuration" where "gameSlug" in ('kobadoo-flags', 'slope-racing-3d', 'cut-the-rope-2', 'worms-zone') and shelf = 'SHELF' and "primarySkill" is not null;
  if n <> 4 then raise exception 'S1 new games: %', n; end if;
  select "ageRating" into s from "GameCuration" where "gameSlug" = 'merge-battle-tactics';
  if s is distinct from '12+' then raise exception 'S2 age: %', s; end if;
  select shelf into s from "GameCuration" where "gameSlug" = 'demolition-derby-life';
  if s <> 'SHELF' then raise exception 'S3 left trial: %', s; end if;
  select shelf into s from "GameCuration" where "gameSlug" = 'cover-shooting-gun-game';
  if s <> 'TRIAL' then raise exception 'S4 a game outside the selection moved: %', s; end if;
  if exists (select 1 from "GameCuration" where "gameSlug" like 'g9k-%' and shelf <> 'SHELF') then raise exception 'S5 own games'; end if;
end $$;
