-- Bảng xếp hạng (Poki/CrazyGames + bản sắc Game9K), một migration cho cả tính năng.
--
--   · User."leaderboardName": người chơi tự tắt "hiện tên tôi trên bảng". Mặc định bật,
--     nhưng tên chỉ hiện khi người chơi đủ 18, hồ sơ công khai, có tên người dùng và không
--     ở nhóm gia đình nào (luật trong src/lib/leaderboard/names.ts). Còn lại là ẩn danh.
--   · Chỉ mục cho bảng "Mọi lúc": khoá chính của PlayerGameStat bắt đầu bằng playerId nên
--     không dùng được khi đọc theo game. Bảng "Hôm nay"/"Tuần này" dùng sẵn
--     idx_player_game_day_game_day (20270101090000_s12_game_day_rank).
--   · app_private.leaderboard_scores: điểm hợp lệ của một game trong một khoảng ngày (NULL =
--     mọi lúc), theo hướng điểm GameCuration.scoreOrder (ASC = thấp hơn là tốt hơn). Bỏ điểm
--     vượt GameScoreLimit hiện tại (ngưỡng tính lại mỗi đêm, nên kỷ lục cũ cũng bị lọc),
--     người chơi bị khoá và người chơi đã gộp. Game tính giờ (ASC) bỏ điểm <= 0.
--   · app_private.leaderboard: một trang bảng + dòng của mình + người ngay trên mình + các
--     mốc chia vùng Hành trình (9 vị trí ceil(i·total/10)). Hạng kiểu thi đấu (hoà điểm cùng
--     hạng: 1, 2, 2, 4).
--   · app_private.leaderboard_standing: tổng số người và số người hơn một điểm cho trước
--     (thẻ kết quả "Bạn đứng thứ N hôm nay").
--   · app_private.leaderboard_overview: top N hôm nay của nhiều game một lượt (/leaderboard).

ALTER TABLE "User" ADD COLUMN "leaderboardName" BOOLEAN NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS "idx_player_game_stat_game_best" ON "PlayerGameStat" ("gameSlug", "bestScore");

CREATE FUNCTION app_private.leaderboard_scores(p_game TEXT, p_from DATE, p_to DATE)
RETURNS TABLE ("playerId" UUID, "score" BIGINT, "sortKey" NUMERIC)
LANGUAGE sql STABLE SET search_path = '' AS $$
    WITH cfg AS (
        SELECT coalesce((SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = p_game), 'DESC') AS ord
    ), lim AS (
        SELECT l."limitScore" FROM public."GameScoreLimit" l, cfg
         WHERE l."gameSlug" = p_game AND l."scoreOrder" = cfg.ord
    ), raw AS (
        SELECT d."playerId",
               CASE WHEN cfg.ord = 'ASC' THEN min(d."bestScore") ELSE max(d."bestScore") END AS score
          FROM public."PlayerGameDay" d, cfg
         WHERE p_from IS NOT NULL AND d."gameSlug" = p_game
           AND d."day" BETWEEN p_from AND p_to AND d."bestScore" IS NOT NULL
         GROUP BY d."playerId", cfg.ord
        UNION ALL
        SELECT s."playerId", s."bestScore"
          FROM public."PlayerGameStat" s
         WHERE p_from IS NULL AND s."gameSlug" = p_game AND s."bestScore" IS NOT NULL
    )
    SELECT r."playerId", r.score,
           CASE WHEN cfg.ord = 'ASC' THEN r.score::numeric ELSE -r.score::numeric END
      FROM raw r
      JOIN public."Player" p ON p."id" = r."playerId"
      LEFT JOIN public."User" u ON u."id" = p."userId"
     CROSS JOIN cfg
     WHERE p."status" <> 'MERGED'
       AND NOT coalesce(u."isBanned", false)
       AND (cfg.ord = 'DESC' OR r.score > 0)
       AND NOT EXISTS (
            SELECT 1 FROM lim
             WHERE CASE WHEN cfg.ord = 'ASC' THEN r.score < lim."limitScore" ELSE r.score > lim."limitScore" END)
$$;

CREATE FUNCTION app_private.leaderboard(
    p_game TEXT, p_from DATE, p_to DATE,
    p_players UUID[], -- NULL = mọi người (Toàn Game9K); danh sách = bảng nhóm
    p_me UUID, p_offset INTEGER, p_limit INTEGER)
RETURNS TABLE ("playerId" UUID, "score" BIGINT, "rank" BIGINT, "pos" BIGINT, "total" BIGINT)
LANGUAGE sql STABLE SET search_path = '' AS $$
    WITH ranked AS (
        SELECT s."playerId", s."score",
               rank()       OVER (ORDER BY s."sortKey") AS rk,
               row_number() OVER (ORDER BY s."sortKey", s."playerId") AS pos,
               count(*)     OVER () AS total
          FROM app_private.leaderboard_scores(p_game, p_from, p_to) s
         WHERE p_players IS NULL OR s."playerId" = ANY (p_players)
    ), me AS (
        SELECT r.pos FROM ranked r WHERE r."playerId" = p_me
    )
    SELECT r."playerId", r."score", r.rk, r.pos, r.total
      FROM ranked r
     WHERE (r.pos > greatest(p_offset, 0) AND r.pos <= greatest(p_offset, 0) + least(greatest(p_limit, 0), 50))
        OR r."playerId" = p_me
        OR r.pos = (SELECT me.pos - 1 FROM me)
        OR r.pos IN (SELECT (i * r.total + 9) / 10 FROM generate_series(1, 9) i)
     ORDER BY r.pos
$$;

CREATE FUNCTION app_private.leaderboard_standing(p_game TEXT, p_from DATE, p_to DATE, p_score BIGINT)
RETURNS TABLE ("total" BIGINT, "above" BIGINT)
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT count(*),
           count(*) FILTER (WHERE s."sortKey" < CASE
               WHEN coalesce((SELECT c."scoreOrder" FROM public."GameCuration" c WHERE c."gameSlug" = p_game), 'DESC') = 'ASC'
               THEN p_score::numeric ELSE -p_score::numeric END)
      FROM app_private.leaderboard_scores(p_game, p_from, p_to) s
$$;

CREATE FUNCTION app_private.leaderboard_overview(p_games TEXT[], p_day DATE, p_per INTEGER)
RETURNS TABLE ("gameSlug" TEXT, "playerId" UUID, "score" BIGINT, "rank" BIGINT, "total" BIGINT)
LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT g.slug, x."playerId", x."score", x.rk, x.total
      FROM unnest(p_games) AS g(slug)
     CROSS JOIN LATERAL (
        SELECT s."playerId", s."score",
               rank()       OVER (ORDER BY s."sortKey") AS rk,
               row_number() OVER (ORDER BY s."sortKey", s."playerId") AS pos,
               count(*)     OVER () AS total
          FROM app_private.leaderboard_scores(g.slug, p_day, p_day) s
     ) x
     WHERE x.pos <= least(greatest(p_per, 1), 5)
$$;

REVOKE ALL ON FUNCTION app_private.leaderboard_scores(TEXT, DATE, DATE) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.leaderboard(TEXT, DATE, DATE, UUID[], UUID, INTEGER, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.leaderboard_standing(TEXT, DATE, DATE, BIGINT) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.leaderboard_overview(TEXT[], DATE, INTEGER) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.leaderboard_scores(TEXT, DATE, DATE) FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.leaderboard(TEXT, DATE, DATE, UUID[], UUID, INTEGER, INTEGER) FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.leaderboard_standing(TEXT, DATE, DATE, BIGINT) FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON FUNCTION app_private.leaderboard_overview(TEXT[], DATE, INTEGER) FROM anon, authenticated';
    END IF;
END $$;
