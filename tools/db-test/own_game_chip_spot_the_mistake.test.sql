-- Chip soi chỗ sai: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-spot-the-mistake';
    IF NOT FOUND THEN RAISE EXCEPTION 'spot the mistake: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" <> 'MEMORY' THEN
        RAISE EXCEPTION 'spot the mistake: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('DESC', 950, 900) <> 950 THEN
        RAISE EXCEPTION 'spot the mistake: 950 should beat 900';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-chip-spot-the-mistake';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-spot-the-mistake', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-spot-the-mistake') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the spot the mistake insert overwrote an admin edit';
    END IF;
END $$;
