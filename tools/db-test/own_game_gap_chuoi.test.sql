-- Gấp chuỗi có đúng một dòng tuyển chọn: lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-gap-chuoi';
    IF NOT FOUND THEN RAISE EXCEPTION 'gap chuoi: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'gap chuoi: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score(r."scoreOrder", 2400, 900) <> 2400 THEN
        RAISE EXCEPTION 'gap chuoi: 2400 should beat 900';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-gap-chuoi';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-gap-chuoi', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-gap-chuoi') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the gap chuoi insert overwrote an admin edit';
    END IF;
END $$;
