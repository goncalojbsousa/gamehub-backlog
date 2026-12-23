-- Chip Và Xe Tăng Tí Hon: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-organ-tank';
    IF NOT FOUND THEN RAISE EXCEPTION 'organ tank: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'organ tank: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 6400, 5200) <> 6400 THEN
        RAISE EXCEPTION 'organ tank: 6400 should beat 5200';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-organ-tank';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-organ-tank', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-organ-tank') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the organ tank insert overwrote an admin edit';
    END IF;
END $$;
