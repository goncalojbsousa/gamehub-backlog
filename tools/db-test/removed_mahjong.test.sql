-- Mahjong goes for good: every game of the list is off the shelf and no event day uses one.
do $$
declare n int; s text;
begin
  select count(*) into n from "GameCuration" where "hiddenReason" = 'Gỡ hẳn: game mạt chược' and shelf = 'REMOVED';
  if n <> 129 then raise exception 'M1 removed: %', n; end if;
  select string_agg("gameSlug", ', ') into s from "GameCuration" where "gameSlug" ~ 'mah-?jong|mahjon' and shelf <> 'REMOVED';
  if s is not null then raise exception 'M2 mahjong left: %', s; end if;
  select string_agg("gameSlug" || ' ' || goal, ', ' order by day) into s from "DailyChallenge" where day in ('2026-12-18', '2026-12-26', '2026-12-29');
  -- Since 20261217160000_season_selected_games the event days hold selected games.
  if s <> 'jewel-christmas-mania ROUNDS, hockey-hero ROUNDS, pair-zoobies ROUNDS' then raise exception 'M3 Christmas: %', s; end if;
  select string_agg("gameSlug" || ' ' || goal, ', ' order by day) into s from "DailyChallenge" where day in ('2027-01-30', '2027-02-02', '2027-02-05', '2027-02-09');
  if s <> 'cute-little-dragon-creator PLAY_MINUTES, orange-ranch ROUNDS, super-watermelon ROUNDS, treasures-of-montezuma-3 ROUNDS' then raise exception 'M4 Tết: %', s; end if;
  select count(distinct "gameSlug") into n from "DailyChallenge" where day between '2026-12-18' and '2026-12-31';
  if n <> 14 then raise exception 'M5 Christmas games not distinct: %', n; end if;
  select count(*) into n from "GameCuration" c join "DailyChallenge" d on d."gameSlug" = c."gameSlug"
   where d.day between '2026-12-18' and '2027-02-12' and c."ageRating" <> 'ALL';
  if n <> 0 then raise exception 'M6 age rating: %', n; end if;
end $$;
