-- Chip Hoà Nhạc: đúng một dòng tuyển chọn, lên kệ, mọi tuổi, có SDK điểm, điểm cao hơn là tốt hơn.
DO $$
DECLARE n INT;
BEGIN
    SELECT count(*) INTO n FROM "GameCuration"
    WHERE "gameSlug" = 'g9k-music-hall' AND "primarySkill"::text = 'REFLEX' AND "secondarySkill"::text = 'MEMORY'
      AND "shelf"::text = 'SHELF' AND "ageRating"::text = 'ALL' AND "scoreOrder"::text = 'DESC' AND "hasResultSdk";
    IF n <> 1 THEN RAISE EXCEPTION 'music hall: % correct curation rows, expected 1', n; END IF;
    IF app_private.best_score('DESC', 780, 610) <> 780 THEN RAISE EXCEPTION 'music hall: 780 should beat 610'; END IF;
END $$;

-- Chạy lại migration không đè chỉnh sửa của admin.
UPDATE "GameCuration" SET "shelf" = 'FEATURED' WHERE "gameSlug" = 'g9k-music-hall';
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-music-hall', 'SHELF', 'ALL', 'REFLEX', 'MEMORY', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
DO $$
BEGIN
    IF (SELECT "shelf"::text FROM "GameCuration" WHERE "gameSlug" = 'g9k-music-hall') <> 'FEATURED' THEN
        RAISE EXCEPTION 're-running the music hall insert overwrote an admin edit';
    END IF;
END $$;
