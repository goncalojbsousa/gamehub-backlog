-- Chip Chia Phần và Chip Đoán Con Gì: mỗi game đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE n INT;
BEGIN
    SELECT count(*) INTO n FROM "GameCuration"
    WHERE ("gameSlug", "primarySkill"::text, "secondarySkill"::text) IN (('g9k-fair-slice', 'MATH', 'REFLEX'), ('g9k-animal-guess', 'LOGIC', 'MEMORY'))
      AND "shelf"::text = 'SHELF' AND "ageRating"::text = 'ALL' AND "scoreOrder"::text = 'DESC' AND "hasResultSdk";
    IF n <> 2 THEN RAISE EXCEPTION 'edu batch 1: % correct curation rows, expected 2', n; END IF;
    IF app_private.best_score('DESC', 900, 860) <> 900 THEN RAISE EXCEPTION 'edu batch 1: 900 should beat 860'; END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-fair-slice';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-fair-slice', 'SHELF', 'ALL', 'MATH', 'REFLEX', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf"::text FROM "GameCuration" WHERE "gameSlug" = 'g9k-fair-slice') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the edu batch 1 insert overwrote an admin edit';
    END IF;
END $$;
