-- Chip Tô Rừng và Chip Tranh Ô Số: mỗi game đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-forest-reveal';
    IF NOT FOUND THEN RAISE EXCEPTION 'forest reveal: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'CREATIVITY' OR r."secondarySkill" <> 'REFLEX' THEN
        RAISE EXCEPTION 'forest reveal: wrong curation %', row_to_json(r);
    END IF;
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-grid-reveal';
    IF NOT FOUND THEN RAISE EXCEPTION 'grid reveal: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' OR r."secondarySkill" IS NOT NULL THEN
        RAISE EXCEPTION 'grid reveal: wrong curation %', row_to_json(r);
    END IF;
    -- Một tranh lớn giải nhanh (650) thắng một tranh nhỏ (60).
    IF app_private.best_score('DESC', 650, 60) <> 650 THEN
        RAISE EXCEPTION 'reveal games: 650 should beat 60';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-grid-reveal';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES
    ('g9k-forest-reveal', 'SHELF', 'ALL', 'CREATIVITY', 'REFLEX', 'DESC', true),
    ('g9k-grid-reveal', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-grid-reveal') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the reveal games insert overwrote an admin edit';
    END IF;
END $$;
