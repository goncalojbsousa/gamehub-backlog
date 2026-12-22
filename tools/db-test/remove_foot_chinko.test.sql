-- Foot Chinko: đã gỡ hẳn, cùng lý do với Foot Chinko World Cup.
DO $$
DECLARE r RECORD;
BEGIN
    SELECT * INTO r FROM "GameCuration" WHERE "gameSlug" = 'hqmgx0v7q';
    IF NOT FOUND THEN RAISE EXCEPTION 'foot chinko: no curation row'; END IF;
    IF r."shelf" <> 'REMOVED' OR r."hiddenReason" IS DISTINCT FROM 'Gỡ hẳn: game bài hoặc cá cược' THEN
        RAISE EXCEPTION 'foot chinko: still on a shelf %', row_to_json(r);
    END IF;
END $$;
