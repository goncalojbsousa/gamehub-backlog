-- Mê cung Giáng Sinh có đúng một dòng tuyển chọn: lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-me-cung-giang-sinh';
    IF NOT FOUND THEN RAISE EXCEPTION 'me cung giang sinh: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'me cung giang sinh: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score(r."scoreOrder", 4200, 1500) <> 4200 THEN
        RAISE EXCEPTION 'me cung giang sinh: 4200 should beat 1500';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-me-cung-giang-sinh';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-me-cung-giang-sinh', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-me-cung-giang-sinh') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the me cung giang sinh insert overwrote an admin edit';
    END IF;
END $$;
