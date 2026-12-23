-- V-16 (luật A2, docs/quy-tac/02): game gieo xúc xắc không đặt ở trang chủ, mà trang chủ hiện thử thách
-- của ngày. Hai ngày Tết 2027 đang xếp Ludo và Rắn và thang: đổi sang game tự làm, giữ mục tiêu 3 lượt.
-- 06/02 (mùng 1 Tết): Ô ăn quan, trò chơi dân gian. 08/02: Chip Taxi xếp xe, màn ngắn, cả nhà chơi được.
-- Chỉ đổi khi ngày đó còn đúng game cũ (admin đã đổi thì giữ) và chưa tới.
UPDATE "DailyChallenge" d
   SET "gameSlug" = v.new_slug, "goal" = 'ROUNDS', "target" = 3, "skill" = 'LOGIC'
  FROM (VALUES
    (DATE '2027-02-06', 'ludo-legend',        'g9k-o-an-quan'),
    (DATE '2027-02-08', 'snakes-and-ladders', 'g9k-chip-taxi-puzzle')
  ) AS v(day, old_slug, new_slug)
 WHERE d."day" = v.day AND d."gameSlug" = v.old_slug
   AND d."day" > (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
