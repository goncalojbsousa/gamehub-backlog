-- Giọt Nước Ao: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-pond-drop';
    IF NOT FOUND THEN RAISE EXCEPTION 'pond drop: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'MATH' THEN
        RAISE EXCEPTION 'pond drop: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 1911, 1350) <> 1911 THEN
        RAISE EXCEPTION 'pond drop: 1911 should beat 1350';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-pond-drop';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-pond-drop', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-pond-drop') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the pond drop insert overwrote an admin edit';
    END IF;
END $$;
