-- C5 Giáng Sinh 2026 and Tết 2027 on selected games only.
--
-- Since the selected catalogue (docs/nghiep-vu/09-tuyen-chon-game.md) /play/{id}
-- opens only the 307 selected games, so 13 of the 14 Christmas days and all
-- 14 Tết days pointed at games a player could not open. Every game below is in
-- src/data/selection.json and rated for all ages; the skill follows the game's
-- category (CATEGORY_SKILLS). A day is changed only while it still holds the
-- game scheduled before, so a day an admin set by hand is kept.
UPDATE "DailyChallenge" AS d
   SET "gameSlug" = v.new_slug, "goal" = v.goal, "target" = v.target, "skill" = v.skill
  FROM (VALUES
    -- Giáng Sinh: Christmas and winter games first, then cosy classics.
    (DATE '2026-12-18', 'christmas-matching-game',  'jewel-christmas-mania',        'ROUNDS',       3, 'LOGIC'),
    (DATE '2026-12-19', 'santa-run',                'mr-santa-run-2',               'PLAY_MINUTES', 10, 'REFLEX'),
    (DATE '2026-12-20', 'christmas-match-3',        'bff-christmas-cookie-challeng','PLAY_MINUTES', 10, 'CREATIVITY'),
    (DATE '2026-12-21', 'christmas-mysteries',      'block-ice-puzzle',             'ROUNDS',       3, 'LOGIC'),
    (DATE '2026-12-22', 'rotate-puzzle-winter-fun', 'ski-king-2022',                'ROUNDS',       3, 'REFLEX'),
    (DATE '2026-12-23', 'santa-gift-breaker',       'treasure-chests',              'ROUNDS',       3, 'MEMORY'),
    (DATE '2026-12-24', 'christmas-buster',         'cut-the-rope',                 'ROUNDS',       3, 'LOGIC'),
    (DATE '2026-12-25', 'christmasbra',             'super-candy-jewels',           'ROUNDS',       3, 'LOGIC'),
    (DATE '2026-12-26', 'winter-blast',             'hockey-hero',                  'ROUNDS',       3, 'REFLEX'),
    (DATE '2026-12-27', 'downhill-christmas-dash',  'poly-art',                     'PLAY_MINUTES', 10, 'LOGIC'),
    (DATE '2026-12-28', 'christmas-merge',          'tangrams',                     'ROUNDS',       3, 'LOGIC'),
    (DATE '2026-12-29', 'jewel-christmas-story',    'pair-zoobies',                 'ROUNDS',       3, 'MEMORY'),
    (DATE '2026-12-30', 'christmas-fishing',        'daily-word-search',            'PLAY_MINUTES', 10, 'LANGUAGE'),
    (DATE '2026-12-31', 'jewel-christmas-mania',    '2048',                         'ROUNDS',       3, 'LOGIC'),
    -- Tết: cá chép hoá rồng, nấu cỗ, mâm ngũ quả, quất, chợ hoa, dưa hấu, then
    -- the board games families play on the first days (cờ cá ngựa, cờ caro,
    -- rắn leo thang, cờ đam).
    (DATE '2027-01-30', 'ohfwxrvdv',                'cute-little-dragon-creator',   'PLAY_MINUTES', 10, 'LOGIC'),
    (DATE '2027-01-31', 'cookinggames',             'cake-shop-cafe-pastries-waffles-cooking-game', 'PLAY_MINUTES', 10, 'CREATIVITY'),
    (DATE '2027-02-01', 'fruit-chef',               'fruit-flip',                   'ROUNDS',       3, 'MEMORY'),
    (DATE '2027-02-02', 'flower-collection',        'orange-ranch',                 'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-03', 'flower-match-3',           'water-me-please',              'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-04', 'cake-maker-kids-cooking',  'diamond-painting-by-number',   'PLAY_MINUTES', 10, 'CREATIVITY'),
    (DATE '2027-02-05', 'fruits-master',            'super-watermelon',             'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-06', 'pin-puzzle-save-the-sheep','ludo-legend',                  'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-07', 'triple-coins',             'gobang',                       'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-08', 'gold-mine',                'snakes-and-ladders',           'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-09', 'good-flower-master',       'treasures-of-montezuma-3',     'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-10', 'sheep-and-wolves',         'mining-rush',                  'PLAY_MINUTES', 10, 'REFLEX'),
    (DATE '2027-02-11', 'happy-fruit-link',         'checkers-legend',              'ROUNDS',       3, 'LOGIC'),
    (DATE '2027-02-12', 'lziuxx4gp',                'jigsaw-jam-world',             'PLAY_MINUTES', 10, 'LOGIC')
  ) AS v(day, old_slug, new_slug, goal, target, skill)
 WHERE d."day" = v.day AND d."gameSlug" = v.old_slug;
