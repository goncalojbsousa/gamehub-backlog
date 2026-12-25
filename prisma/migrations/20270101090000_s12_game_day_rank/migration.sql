-- S12 · "top X% hôm nay" trên thẻ kết quả: đếm người chơi một game trong ngày.
-- Khoá chính của PlayerGameDay bắt đầu bằng playerId nên không dùng được cho truy vấn theo game.
CREATE INDEX IF NOT EXISTS "idx_player_game_day_game_day" ON "PlayerGameDay" ("gameSlug", "day");
