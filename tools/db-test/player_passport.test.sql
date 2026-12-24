-- Hộ chiếu Game9K (20270215090000_player_passport): chỉ thành viên đăng được, mỗi năm một lần,
-- rời nhóm thì mất, ShareLink PASSPORT giữ đúng năm, các loại link cũ còn nguyên, RLS bật.
DO $$
DECLARE
    a uuid := gen_random_uuid();
    b uuid := gen_random_uuid();
    g uuid;
    p uuid;
    ok boolean;
    i int;
BEGIN
    FOREACH p IN ARRAY ARRAY[a, b] LOOP
        INSERT INTO "User" ("id") VALUES (p);
        INSERT INTO "Player" ("id", "status", "userId") VALUES (p, 'LINKED', p);
    END LOOP;
    INSERT INTO "FriendGroup" ("name", "kind", "ownerPlayerId") VALUES ('Nhà mình', 'FAMILY', a) RETURNING "id" INTO g;
    INSERT INTO "FriendGroupMember" ("groupId", "playerId", "role", "nickname") VALUES (g, a, 'OWNER', 'An');

    INSERT INTO "GroupPassport" ("groupId", "playerId", "year") VALUES (g, a, 2026);
    FOR i IN 1..3 LOOP
        ok := false;
        BEGIN
            CASE i
            WHEN 1 THEN INSERT INTO "GroupPassport" ("groupId", "playerId", "year") VALUES (g, a, 2026);  -- hai lần
            WHEN 2 THEN INSERT INTO "GroupPassport" ("groupId", "playerId", "year") VALUES (g, b, 2026);  -- người ngoài
            WHEN 3 THEN INSERT INTO "GroupPassport" ("groupId", "playerId", "year") VALUES (g, a, 2025);  -- năm sai
            END CASE;
        EXCEPTION WHEN unique_violation OR foreign_key_violation OR check_violation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'passport: bad row % was accepted', i; END IF;
    END LOOP;

    DELETE FROM "FriendGroupMember" WHERE "groupId" = g AND "playerId" = a;
    IF EXISTS (SELECT 1 FROM "GroupPassport" WHERE "groupId" = g) THEN RAISE EXCEPTION 'passport: stays after leaving the group'; END IF;

    INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel", "score") VALUES ('pspTest0001', 'PASSPORT', a, 'copy', 2026);
    FOR i IN 1..3 LOOP
        ok := false;
        BEGIN
            CASE i
            WHEN 1 THEN INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel") VALUES ('pspTest0002', 'PASSPORT', a, 'copy');
            WHEN 2 THEN INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel", "score") VALUES ('pspTest0003', 'PASSPORT', a, 'copy', 12);
            WHEN 3 THEN INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel", "score", "gameSlug") VALUES ('pspTest0004', 'PASSPORT', a, 'copy', 2026, 'x');
            END CASE;
        EXCEPTION WHEN check_violation THEN ok := true;
        END;
        IF NOT ok THEN RAISE EXCEPTION 'passport: bad link % was accepted', i; END IF;
    END LOOP;
    -- Các loại đã có không bị rơi khỏi danh sách.
    INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel") VALUES ('pspTest0005', 'GAME', a, 'copy');
    INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel", "score") VALUES ('pspTest0006', 'RECAP', a, 'copy', 2026), ('pspTest0007', 'IDEA', a, 'copy', 1);

    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public."GroupPassport"'::regclass) THEN RAISE EXCEPTION 'passport: RLS is off'; END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'GroupPassport') THEN RAISE EXCEPTION 'passport: unexpected policy'; END IF;
END $$;
