-- Chip Và Đội Bạch Cầu: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-immune-team';
    IF NOT FOUND THEN RAISE EXCEPTION 'immune team: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'immune team: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 9400, 7200) <> 9400 THEN
        RAISE EXCEPTION 'immune team: 9400 should beat 7200';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-immune-team';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-immune-team', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-immune-team') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the immune team insert overwrote an admin edit';
    END IF;
END $$;
