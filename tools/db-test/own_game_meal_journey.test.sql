-- Chip Du Lịch Trong Bụng: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-meal-journey';
    IF NOT FOUND THEN RAISE EXCEPTION 'meal journey: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'REFLEX' THEN
        RAISE EXCEPTION 'meal journey: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 30, 23) <> 30 THEN
        RAISE EXCEPTION 'meal journey: 30 stars should beat 23';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-meal-journey';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-meal-journey', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-meal-journey') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the meal journey insert overwrote an admin edit';
    END IF;
END $$;
