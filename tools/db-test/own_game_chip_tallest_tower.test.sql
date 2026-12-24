-- Chip chinh phục tháp cao nhất Thế Giới: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-tallest-tower';
    IF NOT FOUND THEN RAISE EXCEPTION 'tallest tower: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'REFLEX' THEN
        RAISE EXCEPTION 'tallest tower: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 5400, 4850) <> 5400 THEN
        RAISE EXCEPTION 'tallest tower: 5400 should beat 4850';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-chip-tallest-tower';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-tallest-tower', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-tallest-tower') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the tallest tower insert overwrote an admin edit';
    END IF;
END $$;
