-- Tìm Chip trong vườn thú: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, ít giây hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-zoo';
    IF NOT FOUND THEN RAISE EXCEPTION 'chip zoo: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'ASC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'MEMORY' THEN
        RAISE EXCEPTION 'chip zoo: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score('ASC', 84, 63) <> 63 THEN
        RAISE EXCEPTION 'chip zoo: 63 seconds should beat 84';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-chip-zoo';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-zoo', 'SHELF', 'ALL', 'REFLEX', 'MEMORY', 'ASC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-zoo') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the chip zoo insert overwrote an admin edit';
    END IF;
END $$;
