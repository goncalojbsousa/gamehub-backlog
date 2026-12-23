-- Chip Chở Đò Qua Sông: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-river-crossing';
    IF NOT FOUND THEN RAISE EXCEPTION 'river crossing: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'MATH' THEN
        RAISE EXCEPTION 'river crossing: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 900, 860) <> 900 THEN
        RAISE EXCEPTION 'river crossing: 900 should beat 860';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-river-crossing';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-river-crossing', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-river-crossing') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the river crossing insert overwrote an admin edit';
    END IF;
END $$;
