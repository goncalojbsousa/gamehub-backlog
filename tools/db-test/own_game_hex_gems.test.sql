-- Ngọc Lục Giác: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-hex-gems';
    IF NOT FOUND THEN RAISE EXCEPTION 'hex gems: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" IS NOT NULL THEN
        RAISE EXCEPTION 'hex gems: wrong curation %', row_to_json(r);
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-hex-gems';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-hex-gems', 'SHELF', 'ALL', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-hex-gems') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the hex gems insert overwrote an admin edit';
    END IF;
END $$;
