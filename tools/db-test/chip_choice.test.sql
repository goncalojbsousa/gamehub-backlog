-- Điện thoại của Chip (20270113090000_chip_phone): một câu trả lời mỗi người mỗi ngày, không sửa
-- được, database đặt giờ, chặn ngày và lựa chọn sai, xoá người chơi thì xoá câu trả lời.
DO $$
DECLARE
    p uuid := gen_random_uuid();
    q uuid := gen_random_uuid();
    r RECORD;
    n int;
    ok boolean;
BEGIN
    INSERT INTO "Player"(id, "secretHash") VALUES (p, repeat('a', 64)), (q, repeat('b', 64));

    INSERT INTO "ChipChoice" ("playerId", "day", "choice", "createdAt") VALUES (p, 1, 'a', now() - interval '3 days') RETURNING * INTO r;
    IF r."createdAt" <> now() THEN RAISE EXCEPTION 'chip: createdAt not set by the database'; END IF;

    -- Trả lời lại cùng ngày: máy chủ dùng ON CONFLICT DO NOTHING, câu cũ giữ nguyên.
    INSERT INTO "ChipChoice" ("playerId", "day", "choice") VALUES (p, 1, 'b') ON CONFLICT DO NOTHING;
    IF (SELECT "choice" FROM "ChipChoice" WHERE "playerId" = p AND "day" = 1) <> 'a' THEN
        RAISE EXCEPTION 'chip: a second answer replaced the first';
    END IF;

    -- Sửa bị chặn.
    ok := false;
    BEGIN
        UPDATE "ChipChoice" SET "choice" = 'b' WHERE "playerId" = p AND "day" = 1;
    EXCEPTION WHEN raise_exception THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'chip: an answer was changed'; END IF;

    -- Ngày và lựa chọn sai bị chặn.
    FOR n IN 1..3 LOOP
        ok := false;
        BEGIN
            CASE n
            WHEN 1 THEN INSERT INTO "ChipChoice" ("playerId", "day", "choice") VALUES (q, 0, 'a');
            WHEN 2 THEN INSERT INTO "ChipChoice" ("playerId", "day", "choice") VALUES (q, 100, 'a');
            WHEN 3 THEN INSERT INTO "ChipChoice" ("playerId", "day", "choice") VALUES (q, 2, 'c');
            END CASE;
        EXCEPTION WHEN check_violation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'chip: bad row % was accepted', n; END IF;
    END LOOP;

    -- Người chơi không tồn tại bị chặn.
    ok := false;
    BEGIN
        INSERT INTO "ChipChoice" ("playerId", "day", "choice") VALUES (gen_random_uuid(), 1, 'a');
    EXCEPTION WHEN foreign_key_violation THEN ok := true;
    END;
    IF NOT ok THEN RAISE EXCEPTION 'chip: answer for an unknown player was accepted'; END IF;

    -- Đếm theo ngày.
    INSERT INTO "ChipChoice" ("playerId", "day", "choice") VALUES (q, 1, 'b'), (q, 2, 'a');
    IF (SELECT count(*) FROM "ChipChoice" WHERE "day" = 1) <> 2 THEN RAISE EXCEPTION 'chip: count for day 1 wrong'; END IF;

    -- Xoá người chơi thì xoá câu trả lời.
    DELETE FROM "Player" WHERE id = q;
    IF EXISTS (SELECT 1 FROM "ChipChoice" WHERE "playerId" = q) THEN RAISE EXCEPTION 'chip: answers kept after the player was deleted'; END IF;

    DELETE FROM "Player" WHERE id = p;
END $$;
