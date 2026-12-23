-- Chip Rung Chuông Đêm Đông: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-winter-bells';
    IF NOT FOUND THEN RAISE EXCEPTION 'winter bells: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'CREATIVITY' THEN
        RAISE EXCEPTION 'winter bells: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 18800, 12000) <> 18800 THEN
        RAISE EXCEPTION 'winter bells: 18800 should beat 12000';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-winter-bells';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-winter-bells', 'SHELF', 'ALL', 'REFLEX', 'CREATIVITY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-winter-bells') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the winter bells insert overwrote an admin edit';
    END IF;
END $$;
