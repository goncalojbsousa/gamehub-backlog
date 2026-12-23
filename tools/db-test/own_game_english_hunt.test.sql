-- Chip Tìm Đồ Bằng Tiếng Anh: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-english-hunt';
    IF NOT FOUND THEN RAISE EXCEPTION 'english hunt: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LANGUAGE' OR r."secondarySkill" <> 'MEMORY' THEN
        RAISE EXCEPTION 'english hunt: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 900, 860) <> 900 THEN
        RAISE EXCEPTION 'english hunt: 900 should beat 860';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-english-hunt';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-english-hunt', 'SHELF', 'ALL', 'LANGUAGE', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-english-hunt') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the english hunt insert overwrote an admin edit';
    END IF;
END $$;
