-- C2: four games made by Game9K (src/data/own-games.ts). They send the score
-- of every round, which no publisher embed does, so "Thách bạn" and the
-- "Chơi cùng bạn" shelf (at least 4 games) have something to show.
-- An admin's later edits are never overwritten.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-lat-the',    'SHELF', 'ALL', 'MEMORY', NULL,   'DESC', true),
    ('g9k-tinh-nham',  'SHELF', 'ALL', 'MATH',   NULL,   'DESC', true),
    ('g9k-2048',       'SHELF', 'ALL', 'LOGIC',  'MATH', 'DESC', true),
    ('g9k-cham-nhanh', 'SHELF', 'ALL', 'REFLEX', NULL,   'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
