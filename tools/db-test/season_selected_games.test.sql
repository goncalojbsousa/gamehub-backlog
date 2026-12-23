-- C5: after 20261217160000_season_selected_games every Christmas and Tết day
-- holds a game from the selected catalogue (the games below), one per day.
DO $$
DECLARE missing text;
BEGIN
    SELECT string_agg(d."day"::text || '=' || d."gameSlug", ', ') INTO missing
      FROM "DailyChallenge" d
     WHERE (d."day" BETWEEN DATE '2026-12-18' AND DATE '2026-12-31' OR d."day" BETWEEN DATE '2027-01-30' AND DATE '2027-02-12')
       AND d."gameSlug" NOT IN (
           'jewel-christmas-mania','mr-santa-run-2','bff-christmas-cookie-challeng','block-ice-puzzle','ski-king-2022',
           'treasure-chests','cut-the-rope','super-candy-jewels','hockey-hero','poly-art','tangrams','pair-zoobies',
           'daily-word-search','2048','cute-little-dragon-creator','cake-shop-cafe-pastries-waffles-cooking-game',
           'fruit-flip','orange-ranch','water-me-please','diamond-painting-by-number','super-watermelon','ludo-legend',
           'gobang','snakes-and-ladders','treasures-of-montezuma-3','mining-rush','checkers-legend','jigsaw-jam-world',
           -- 20270126095000: own games in place of the two dice games.
           'g9k-o-an-quan','g9k-chip-taxi-puzzle');
    IF missing IS NOT NULL THEN RAISE EXCEPTION 'event days on unselected games: %', missing; END IF;
    IF (SELECT count(*) FROM "DailyChallenge" WHERE "day" BETWEEN DATE '2026-12-18' AND DATE '2026-12-31') <> 14 THEN
        RAISE EXCEPTION 'Christmas needs 14 days';
    END IF;
END $$;
