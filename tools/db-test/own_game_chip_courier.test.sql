-- Chip Giao Hàng có đúng một dòng tuyển chọn: lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-courier';
    IF NOT FOUND THEN RAISE EXCEPTION 'chip courier: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'REFLEX' OR r."secondarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'chip courier: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score(r."scoreOrder", 2450, 1800) <> 2450 THEN
        RAISE EXCEPTION 'chip courier: 2450 should beat 1800';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-chip-courier';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-courier', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-chip-courier') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the chip courier insert overwrote an admin edit';
    END IF;
END $$;
