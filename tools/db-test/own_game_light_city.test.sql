-- Chip Thắp Sáng Thành Phố: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-light-city';
    IF NOT FOUND THEN RAISE EXCEPTION 'light city: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'MATH' THEN
        RAISE EXCEPTION 'light city: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 2400, 1850) <> 2400 THEN
        RAISE EXCEPTION 'light city: 2400 should beat 1850';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-light-city';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-light-city', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-light-city') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the light city insert overwrote an admin edit';
    END IF;
END $$;
