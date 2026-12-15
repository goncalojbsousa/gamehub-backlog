-- C5 Tết Đinh Mùi 2027: one festive challenge per day, 23 tháng Chạp → mùng 7
-- (30/01–12/02/2027). Every game is visible (SHELF or TRIAL) and rated ALL;
-- the skill is the game's primary skill. Days an admin already scheduled are kept.
INSERT INTO "DailyChallenge" ("day", "gameSlug", "goal", "target", "skill")
VALUES
  ('2027-01-30', 'chinesedrago', 'ROUNDS', 3, 'MEMORY'),                -- 23 Chạp: Ông Táo cưỡi cá chép hoá rồng
  ('2027-01-31', 'cookinggames', 'PLAY_MINUTES', 10, 'CREATIVITY'),     -- nấu cỗ
  ('2027-02-01', 'fruit-chef', 'ROUNDS', 3, 'REFLEX'),
  ('2027-02-02', 'mahjong-seasons', 'ROUNDS', 3, 'MEMORY'),             -- bốn mùa
  ('2027-02-03', 'flower-match-3', 'PLAY_MINUTES', 10, 'LOGIC'),        -- chợ hoa
  ('2027-02-04', 'cake-maker-kids-cooking', 'PLAY_MINUTES', 10, 'CREATIVITY'),
  ('2027-02-05', 'mahjong-fruit-3d', 'ROUNDS', 3, 'MEMORY'),            -- 29 Chạp: mâm ngũ quả
  ('2027-02-06', 'pin-puzzle-save-the-sheep', 'ROUNDS', 3, 'LANGUAGE'), -- mùng 1: năm Mùi
  ('2027-02-07', 'triple-coins', 'ROUNDS', 3, 'LOGIC'),
  ('2027-02-08', 'gold-mine', 'PLAY_MINUTES', 10, 'REFLEX'),
  ('2027-02-09', 'flower-mahjong-connect', 'ROUNDS', 3, 'MEMORY'),
  ('2027-02-10', 'sheep-and-wolves', 'ROUNDS', 3, 'LOGIC'),
  ('2027-02-11', 'happy-fruit-link', 'PLAY_MINUTES', 10, 'REFLEX'),
  ('2027-02-12', 'lziuxx4gp', 'PLAY_MINUTES', 10, 'LOGIC')              -- mùng 7
ON CONFLICT ("day") DO NOTHING;
