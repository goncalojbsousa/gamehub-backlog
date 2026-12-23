-- H-16: bảng xếp hạng tuần. Một ngày có điểm vô lý (lưu trước khi có giới hạn) từng làm người chơi
-- mất khỏi cả bảng tuần, vì hàm lấy điểm cao nhất tuần rồi mới lọc. Nay lọc từng ngày trước.
-- Bảng ngày không đổi; bảng "mọi lúc" vẫn lọc kỷ lục như cũ.
CREATE OR REPLACE FUNCTION app_private.leaderboard_scores(p_game text, p_from date, p_to date)
 RETURNS TABLE("playerId" uuid, score bigint, "sortKey" numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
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
           AND NOT EXISTS (
                SELECT 1 FROM lim
                 WHERE CASE WHEN cfg.ord = 'ASC' THEN d."bestScore" < lim."limitScore" ELSE d."bestScore" > lim."limitScore" END)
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
$function$;

REVOKE ALL ON FUNCTION app_private.leaderboard_scores(text, date, date) FROM PUBLIC;
