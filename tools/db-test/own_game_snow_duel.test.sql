-- Đấu pháo tuyết có đúng một dòng tuyển chọn, lên kệ, mọi tuổi, điểm cao hơn là tốt hơn.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'g9k-dau-phao-tuyet';
    IF NOT FOUND THEN RAISE EXCEPTION 'snow duel: no curation row'; END IF;
    IF r."shelf"::text <> 'SHELF' OR r."ageRating"::text <> 'ALL' OR r."scoreOrder"::text <> 'DESC' OR NOT r."hasResultSdk" THEN
        RAISE EXCEPTION 'snow duel: wrong curation %', row_to_json(r);
    END IF;
END $$;
