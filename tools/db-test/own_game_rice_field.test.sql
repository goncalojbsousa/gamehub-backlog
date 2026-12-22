-- Chip Chăm Ruộng Lúa: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-rice-field';
    IF NOT FOUND THEN RAISE EXCEPTION 'rice field: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'MATH' THEN
        RAISE EXCEPTION 'rice field: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 30, 23) <> 30 THEN
        RAISE EXCEPTION 'rice field: 30 stars should beat 23';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-rice-field';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-rice-field', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-rice-field') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the rice field insert overwrote an admin edit';
    END IF;
END $$;
