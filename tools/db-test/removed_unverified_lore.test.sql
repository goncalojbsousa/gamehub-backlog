-- Aliens, UFOs and haunted places go for good (owner rule 18/12/2026): every game of the list is
-- off the shelf, none is pinned, and no daily challenge uses one.
do $$
declare n int; s text;
begin
  select count(*) into n from "GameCuration" where "hiddenReason" = 'Gỡ hẳn: người ngoài hành tinh, chuyện kỳ bí' and shelf = 'REMOVED';
  if n <> 37 then raise exception 'L1 removed: %', n; end if;
  select string_agg("gameSlug", ', ') into s from "GameCuration" where "gameSlug" ~* 'alien|ufo|haunted' and shelf <> 'REMOVED';
  if s is not null then raise exception 'L2 left: %', s; end if;
  select string_agg(d."gameSlug" || ' ' || d.day, ', ') into s from "DailyChallenge" d
    join "GameCuration" c on c."gameSlug" = d."gameSlug"
   where c."hiddenReason" = 'Gỡ hẳn: người ngoài hành tinh, chuyện kỳ bí';
  if s is not null then raise exception 'L3 challenge days: %', s; end if;
end $$;
