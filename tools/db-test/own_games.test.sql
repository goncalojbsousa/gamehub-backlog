-- Game9K's own games: on the shelf for every age, with the score SDK on.
DO $$
DECLARE n int;
BEGIN
    SELECT count(*) INTO n FROM "GameCuration"
     WHERE "gameSlug" IN ('g9k-lat-the', 'g9k-tinh-nham', 'g9k-2048', 'g9k-cham-nhanh')
       AND "shelf" = 'SHELF' AND "ageRating" = 'ALL' AND "hasResultSdk" AND "scoreOrder" = 'DESC' AND "primarySkill" IS NOT NULL;
    IF n <> 4 THEN RAISE EXCEPTION 'expected 4 own games on the shelf, got %', n; END IF;
END $$;
