-- Cờ vua Thang Đấu có đúng một dòng tuyển chọn: lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-co-vua-thang-dau';
    IF NOT FOUND THEN RAISE EXCEPTION 'co vua thang dau: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC'
       OR NOT r."hasResultSdk" OR r."primarySkill" <> 'LOGIC' THEN
        RAISE EXCEPTION 'co vua thang dau: wrong curation %', row_to_json(r);
    END IF;
    IF app_private.best_score(r."scoreOrder", 4290, 1000) <> 4290 THEN
        RAISE EXCEPTION 'co vua thang dau: 4290 should beat 1000';
    END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-co-vua-thang-dau';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-co-vua-thang-dau', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf" FROM "GameCuration" WHERE "gameSlug" = 'g9k-co-vua-thang-dau') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the co vua thang dau insert overwrote an admin edit';
    END IF;
END $$;
