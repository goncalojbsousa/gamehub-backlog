-- Chip Thả Ghim Trái Đất: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-earth-pin';
    IF NOT FOUND THEN RAISE EXCEPTION 'earth pin: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'MEMORY' OR r."secondarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'earth pin: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 4200, 3100) <> 4200 THEN
        RAISE EXCEPTION 'earth pin: 4200 should beat 3100';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-earth-pin';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-earth-pin', 'SHELF', 'ALL', 'MEMORY', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-earth-pin') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the earth pin insert overwrote an admin edit';
    END IF;
END $$;
