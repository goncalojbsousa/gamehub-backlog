-- Bản nháp Bưu thiếp của Chip: kiểm các CHECK của ShareLink.
DO $$
DECLARE
    p uuid := gen_random_uuid();
    k text;
    ok boolean;
BEGIN
    INSERT INTO "Player"(id, "secretHash") VALUES (p, repeat('a', 64));
    INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","score") VALUES ('PCARD23456','POSTCARD',p,'zalo',1);

    -- Thiếu số, số 0, số quá lớn: bị chặn.
    FOREACH k IN ARRAY ARRAY['NULL','0','1000'] LOOP
        ok := false;
        BEGIN
            EXECUTE format('INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","score") VALUES (''PCARD23457'',''POSTCARD'',%L,''zalo'',%s)', p, k);
        EXCEPTION WHEN check_violation THEN ok := true; END;
        IF NOT ok THEN RAISE EXCEPTION 'POSTCARD với score % phải bị chặn', k; END IF;
    END LOOP;

    -- Kèm game: bị chặn.
    ok := false;
    BEGIN
        INSERT INTO "ShareLink" ("code","kind","creatorPlayerId","channel","score","gameSlug") VALUES ('PCARD23458','POSTCARD',p,'zalo',1,'snake');
    EXCEPTION WHEN check_violation THEN ok := true; END;
    IF NOT ok THEN RAISE EXCEPTION 'POSTCARD không được mang game'; END IF;

    -- Mọi loại cũ còn trong danh sách.
    FOREACH k IN ARRAY ARRAY['GAME','RESULT','CHALLENGE','RECAP','PLAN','JOURNEY','ASTRO','ORBIT','SEASON','IDEA'] LOOP
        IF position(quote_literal(k) IN (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'ShareLink_kind_check')) = 0 THEN
            RAISE EXCEPTION 'mất loại %', k;
        END IF;
    END LOOP;
END $$;
