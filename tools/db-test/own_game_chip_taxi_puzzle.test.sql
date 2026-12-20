-- Chip Taxi Xếp Xe có đúng một dòng tuyển chọn: lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-taxi-puzzle';
    IF NOT FOUND THEN RAISE EXCEPTION 'chip taxi: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" IS NOT NULL THEN
        RAISE EXCEPTION 'chip taxi: wrong curation %', row_to_json(r);
    END IF;
    -- Màn 40 giải tối ưu (4.000) thắng màn 1 giải tối ưu (100).
    IF app_private.best_score(r."scoreOrder", 4000, 100) <> 4000 THEN
        RAISE EXCEPTION 'chip taxi: 4000 should beat 100';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-chip-taxi-puzzle';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-taxi-puzzle', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-taxi-puzzle') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the chip taxi insert overwrote an admin edit';
    END IF;
END $$;
