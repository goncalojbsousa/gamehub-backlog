-- Demon-themed games go for good (owner decision 19/12/2026, A8): both are off
-- the shelf and none is pinned.
do $$
declare n int; s text;
begin
  select count(*) into n from "GameCuration" where "hiddenReason" = 'Gỡ hẳn: chủ đề ma quỷ, siêu nhiên' and shelf = 'REMOVED';
  if n <> 2 then raise exception 'D1 removed: %', n; end if;
  select string_agg("gameSlug", ', ') into s from "GameCuration"
   where "gameSlug" in ('ninja-hero-cats', 'jump-into-the-hell-inferno-leap') and shelf <> 'REMOVED';
  if s is not null then raise exception 'D2 left: %', s; end if;
  select string_agg(p."gameSlug", ', ') into s from "PlayerGameStat" p
   where p.pinned and p."gameSlug" in ('ninja-hero-cats', 'jump-into-the-hell-inferno-leap');
  if s is not null then raise exception 'D3 pinned: %', s; end if;
end $$;
