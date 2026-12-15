-- C5 Giáng Sinh 2026: one Christmas or winter challenge per day, 18–31/12/2026.
-- Every game is on the shelf, rated ALL. Days an admin already scheduled are kept.
INSERT INTO "DailyChallenge" ("day", "gameSlug", "goal", "target", "skill")
VALUES
  ('2026-12-18', 'christmas-connect', 'ROUNDS', 3, 'MEMORY'),
  ('2026-12-19', 'santa-run', 'PLAY_MINUTES', 10, 'REFLEX'),
  ('2026-12-20', 'christmas-match-3', 'ROUNDS', 3, 'LOGIC'),
  ('2026-12-21', 'christmas-mysteries', 'PLAY_MINUTES', 10, 'LANGUAGE'),
  ('2026-12-22', 'kids-and-snowman-dress-up', 'PLAY_MINUTES', 10, 'CREATIVITY'),
  ('2026-12-23', 'santa-gift-breaker', 'ROUNDS', 3, 'REFLEX'),
  ('2026-12-24', 'christmassno', 'PLAY_MINUTES', 10, 'LOGIC'),
  ('2026-12-25', 'christmasbra', 'ROUNDS', 3, 'LANGUAGE'),
  ('2026-12-26', 'winter-mahjong', 'ROUNDS', 3, 'MEMORY'),
  ('2026-12-27', 'downhill-christmas-dash', 'ROUNDS', 3, 'REFLEX'),
  ('2026-12-28', 'christmas-merge', 'PLAY_MINUTES', 10, 'LOGIC'),
  ('2026-12-29', 'hex-link-christmas', 'ROUNDS', 3, 'MEMORY'),
  ('2026-12-30', 'christmas-fishing', 'PLAY_MINUTES', 10, 'REFLEX'),
  ('2026-12-31', 'jewel-christmas-mania', 'ROUNDS', 3, 'LOGIC')
ON CONFLICT ("day") DO NOTHING;
