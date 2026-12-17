-- S12 "top X% hôm nay": today's players of a game are counted through an index on (gameSlug, day).
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes
         WHERE tablename = 'PlayerGameDay' AND indexname = 'idx_player_game_day_game_day'
           AND indexdef LIKE '%("gameSlug", day)%'
    ) THEN
        RAISE EXCEPTION 'missing index idx_player_game_day_game_day on PlayerGameDay(gameSlug, day)';
    END IF;
END $$;
