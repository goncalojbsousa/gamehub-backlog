-- S10: chín game nhà làm đợt 2 trên kệ mọi tuổi, có SDK điểm, đúng hướng điểm.
DO $$
DECLARE n int; asc_games text;
BEGIN
    SELECT count(*) INTO n FROM "GameCuration"
     WHERE "gameSlug" IN ('g9k-xay-thap', 'g9k-ban-sao', 'g9k-sudoku', 'g9k-o-an-quan', 'g9k-co-caro',
                          'g9k-xep-bi', 'g9k-ran-san-moi', 'g9k-do-min', 'g9k-noi-so')
       AND "shelf" = 'SHELF' AND "ageRating" = 'ALL' AND "hasResultSdk" AND "primarySkill" IS NOT NULL;
    IF n <> 9 THEN RAISE EXCEPTION 'expected 9 batch-2 own games on the shelf, got %', n; END IF;
    SELECT string_agg("gameSlug", ',' ORDER BY "gameSlug") INTO asc_games FROM "GameCuration"
     WHERE "gameSlug" LIKE 'g9k-%' AND "scoreOrder" = 'ASC';
    IF asc_games IS DISTINCT FROM 'g9k-chip-zoo,g9k-do-min,g9k-noi-so,g9k-sudoku' THEN
        RAISE EXCEPTION 'lower-is-better own games are %', asc_games;
    END IF;
    IF EXISTS (SELECT 1 FROM "GameCuration" WHERE "gameSlug" = 'g9k-dap-bong-bong') THEN
        RAISE EXCEPTION 'the SDK example is not a shelf game';
    END IF;
END $$;

-- Thời gian: một kỷ lục thấp hơn là tốt hơn (hàm so điểm dùng scoreOrder).
DO $$
BEGIN
    IF app_private.best_score((SELECT "scoreOrder" FROM "GameCuration" WHERE "gameSlug" = 'g9k-sudoku'), 30, 45) <> 30 THEN
        RAISE EXCEPTION 'sudoku: 30 s should beat 45 s';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-co-caro';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-co-caro', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-co-caro') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the S10 insert overwrote an admin edit';
    END IF;
END $$;
