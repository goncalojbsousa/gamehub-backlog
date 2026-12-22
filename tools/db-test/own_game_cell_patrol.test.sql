-- Chip Tuần Tra Tế Bào: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-cell-patrol';
    IF NOT FOUND THEN RAISE EXCEPTION 'cell patrol: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'cell patrol: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 21400, 12300) <> 21400 THEN
        RAISE EXCEPTION 'cell patrol: 21400 should beat 12300';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-cell-patrol';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-cell-patrol', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-cell-patrol') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the cell patrol insert overwrote an admin edit';
    END IF;
END $$;
